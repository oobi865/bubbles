# Bubbles installer for Windows
#   irm https://raw.githubusercontent.com/oobi865/bubbles/main/install.ps1 | iex
$ErrorActionPreference = 'Stop'
$Repo = 'oobi865/bubbles'
$Ver = '1.3.0'
$Dir = Join-Path $env:USERPROFILE '.bubbles\bin'
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
Write-Host "  Installing Bubbles $Ver  c:"
if ($env:BUBBLES_APP -ne '0') {
  $exe = Join-Path $env:TEMP "Bubbles-$Ver-Setup.exe"
  Invoke-WebRequest "https://github.com/$Repo/releases/download/v$Ver/Bubbles-$Ver-Setup.exe" -OutFile $exe -UseBasicParsing
  Start-Process $exe -Wait
}
Invoke-WebRequest "https://raw.githubusercontent.com/$Repo/main/cli/bubbles-code.js" -OutFile (Join-Path $Dir 'bubbles-code.js') -UseBasicParsing
$cmd = @'
@echo off
where node >nul 2>nul && (node "%~dp0bubbles-code.js" %* & exit /b)
set "APP=%LOCALAPPDATA%\Programs\Bubbles\Bubbles.exe"
if not exist "%APP%" set "APP=%ProgramFiles%\Bubbles\Bubbles.exe"
if exist "%APP%" (set ELECTRON_RUN_AS_NODE=1& "%APP%" "%~dp0bubbles-code.js" %* & exit /b)
echo Bubbles Code needs the Bubbles app or Node.js (https://nodejs.org)
'@
Set-Content -Path (Join-Path $Dir 'bubbles-code.cmd') -Value $cmd -Encoding ASCII
$p = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($p -notlike "*$Dir*") { [Environment]::SetEnvironmentVariable('Path', "$p;$Dir", 'User') }
Write-Host "  Bubbles Code installed. Open a new terminal and run: bubbles-code"
