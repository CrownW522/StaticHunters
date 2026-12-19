$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot/.."
$base=$PWD.Path
$dir="$base/build/droid"
$jdk=(Get-ChildItem $dir -Directory -Filter 'jdk-17*'|Select-Object -First 1).FullName
$env:JAVA_HOME=$jdk
$env:PATH="$jdk/bin;$dir/android-15;$env:PATH"
$platform="$dir/android-35/android.jar"
function Invoke-BuildStep($cmd){ & $cmd @args; if($LASTEXITCODE){throw "$cmd failed"} }
$work="$dir/stage"
New-Item -ItemType Directory -Force "$work/assets","$work/classes"|Out-Null
$html=Get-Content index.html -Raw -Encoding UTF8
$html=$html.Replace('<title>', '<script src="mobile.js"></script><title>').Replace('<main>', '<link rel="stylesheet" href="mobile.css"><main>')
[IO.File]::WriteAllText("$work/assets/index.html",$html)
foreach($m in [regex]::Matches($html,'(?:src|href)="([\w.-]+\.(?:css|js))"')){
 $file=$m.Groups[1].Value
 $source=if($file.StartsWith('mobile.')){"android/$file"}else{$file}
 $body=Get-Content $source -Raw -Encoding UTF8
 if($file.EndsWith('.js')){
  $body=$body.Replace(' Esc</button>', ' 菜单</button>').Replace('　D''','''').Replace('右键','长按').Replace('空格暂停或继续，按 A 切换手动','点暂停或继续，点自动切换手动').Replace('空格暂停，按 A 切换手动','点暂停，点自动切换手动').Replace('空格暂停，A 切换自动或手动','点暂停，点自动或手动切换模式').Replace('空格继续 · A 接管','点击继续').Replace(' · 空格暂停','').Replace('按空格结束回合','点击结束回合').Replace('空格结束回合','点击结束回合').Replace('按 Q 使用','点击技能使用').Replace('Q 使用','点击技能使用').Replace('或按数字 1–5','').Replace('或按 1–5 依次','').Replace('D 查看牌组　 Esc 返回　 F11 全屏','返回键打开菜单或返回').Replace('D　牌组　　 Esc　菜单或返回　　 F11　全屏','返回键打开菜单或返回').Replace('Esc 菜单，F11 全屏','返回键打开菜单').Replace('菜单　Esc','菜单').Replace('返回　D','返回').Replace('D 查看本局牌组','点击牌组查看本局牌组').Replace('1 – 5　出牌　　 /　　 SPACE　结束回合　　 /　　 F11　全屏','轻触出牌　·　长按留牌')
 }
 [IO.File]::WriteAllText("$work/assets/$file",$body)
}
Copy-Item pixel "$work/assets" -Recurse -Force
Invoke-BuildStep aapt2.exe compile --dir android/res -o "$work/res.zip"
Invoke-BuildStep aapt2.exe link -I $platform --manifest android/AndroidManifest.xml -A "$work/assets" -o "$work/base.apk" "$work/res.zip"
Invoke-BuildStep javac.exe -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform;$dir/android-15/core-lambda-stubs.jar" -d "$work/classes" android/Game.java
$classes=(Get-ChildItem "$work/classes" -Filter *.class -Recurse).FullName
Invoke-BuildStep d8.bat --min-api 26 --lib $platform --output $work @classes
Push-Location $work
try{Invoke-BuildStep aapt.exe add base.apk classes.dex}finally{Pop-Location}
# Windows aapt2 can emit backslashes for nested assets. Android requires slash paths.
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::Open("$work/base.apk",'Update')
try{
 foreach($entry in @($zip.Entries)){
  if($entry.FullName.Contains('\')){
   $name=$entry.FullName.Replace('\','/')
   $entry.Delete()
   [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$work/$name",$name,[IO.Compression.CompressionLevel]::NoCompression)|Out-Null
  }
 }
}finally{$zip.Dispose()}
Invoke-BuildStep zipalign.exe -f 4 "$work/base.apk" "$work/aligned.apk"
$key="$dir/test.jks"
if(!(Test-Path $key)){Invoke-BuildStep keytool.exe -genkeypair -keystore $key -storepass android -keypass android -alias androiddebugkey -keyalg RSA -validity 10000 -dname "CN=Android Debug,O=Android,C=US"}
$out="$base/StaticHunters-Android-test.apk"
Invoke-BuildStep apksigner.bat sign --ks $key --ks-pass pass:android --out $out "$work/aligned.apk"
Invoke-BuildStep apksigner.bat verify --verbose $out




Invoke-BuildStep zipalign.exe '-c' 4 $out
$zip=[IO.Compression.ZipFile]::OpenRead($out)
try{
 foreach($file in Get-ChildItem "$work/assets" -Recurse -File){
  $path=$file.FullName.Substring($work.Length+1).Replace('\','/')
  $entry=$zip.GetEntry($path)
  if(!$entry){throw "Missing $path"}
  $stream=$entry.Open()
  try{if((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash $file.FullName).Hash){throw "Mismatch $path"}}finally{$stream.Dispose()}
 }
 Write-Output 'All packaged assets verified'
}finally{$zip.Dispose()}
