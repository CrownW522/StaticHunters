$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force -Path build,dist | Out-Null
if (!(Test-Path build/sdk/lib/net462)){
 $v='1.0.3650.58'
 Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$v/microsoft.web.webview2.$v.nupkg" -OutFile build/sdk.zip
 Expand-Archive build/sdk.zip build/sdk -Force
}
$assets = "build/sdk/lib/net462/Microsoft.Web.WebView2.Core.dll,build/sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll,build/sdk/runtimes/win-x64/native/WebView2Loader.dll,build/sdk/LICENSE.txt,build/sdk/NOTICE.txt,index.html,dialogue.css,dialogue.js,blueprints.js,blueprints.css,autoplay.js,autoplay.css,art.js,battle.js,run.js,run.css,rainport.css,effects.css,effects.js,sequence.css,sequence.js,motion.js,depth.js,depth.css,forge.css,forge.js,archive.css,archive.js,styles.js,styles.css,workbench.js,workbench.css,onboarding.js,onboarding.css,pressure.js,pressure.css,instruments.js,instruments.css,score.js,map.js,map.css,menu.js,menu.css,heroes.js,heroes.css".Split(',')
Copy-Item -Path $assets -Destination dist
Copy-Item -LiteralPath pixel -Destination dist -Recurse -Force
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /platform:x64 /win32icon:pixel/game.ico /out:dist/StaticHunters.exe /reference:dist/Microsoft.Web.WebView2.Core.dll /reference:dist/Microsoft.Web.WebView2.WinForms.dll Rain.cs
if($LASTEXITCODE){throw 'Build failed'}
# Package only this build's files, under a single portable game directory.
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path .).Path
$zip = Join-Path $root 'StaticHunters-Win64.zip'
$temp = Join-Path $root ('build/' + [guid]::NewGuid() + '.zip')
$archive = [IO.Compression.ZipFile]::Open($temp, 'Create')
try {
 $files = @('StaticHunters.exe') + @($assets | ForEach-Object { Split-Path $_ -Leaf })
 $files += Get-ChildItem -LiteralPath pixel -Recurse -File | ForEach-Object { $_.FullName.Substring($root.Length + 1) }
 foreach ($file in $files) {
  $entry = 'StaticHunters/' + $file.Replace('\','/')
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, (Join-Path $root "dist/$file"), $entry) | Out-Null
 }
} finally { $archive.Dispose() }
Move-Item -LiteralPath $temp -Destination $zip -Force
