$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force -Path build,dist | Out-Null
if (!(Test-Path build/sdk/lib/net462)){
 $v='1.0.3650.58'
 Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$v/microsoft.web.webview2.$v.nupkg" -OutFile build/sdk.zip
 Expand-Archive build/sdk.zip build/sdk -Force
}
Copy-Item build/sdk/lib/net462/Microsoft.Web.WebView2.Core.dll,build/sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll,build/sdk/runtimes/win-x64/native/WebView2Loader.dll,build/sdk/LICENSE.txt,build/sdk/NOTICE.txt,index.html,art.js,battle.js,run.js,run.css,rainport.css,effects.css,effects.js,sequence.css,sequence.js,motion.js,map.js,map.css,menu.js,menu.css,heroes.js,heroes.css dist
Copy-Item -LiteralPath pixel -Destination dist -Recurse -Force
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /platform:x64 /win32icon:pixel/game.ico /out:dist/Godsend.exe /reference:dist/Microsoft.Web.WebView2.Core.dll /reference:dist/Microsoft.Web.WebView2.WinForms.dll Rain.cs
if($LASTEXITCODE){throw 'Build failed'}
Compress-Archive -Path dist/* -DestinationPath Godsend-Win64.zip -Force
