# Bubbles installer for Windows
#   irm https://raw.githubusercontent.com/oobi865/bubbles/main/install.ps1 | iex
$ErrorActionPreference = 'Stop'
$Repo = 'oobi865/bubbles'
$Ver = '1.3.0'
$Dir = Join-Path $env:USERPROFILE '.bubbles\bin'
Write-Host "  Installing Bubbles $Ver  c:"
if (Get-Command node -ErrorAction SilentlyContinue) {
  New-Item -ItemType Directory -Force -Path $Dir | Out-Null
  Invoke-WebRequest "https://raw.githubusercontent.com/$Repo/main/cli/bubbles-code.js" -OutFile (Join-Path $Dir 'bubbles-code.js') -UseBasicParsing
  Set-Content -Path (Join-Path $Dir 'bubbles-code.cmd') -Value '@node "%~dp0bubbles-code.js" %*' -Encoding ASCII
  $p = [Environment]::GetEnvironmentVariable('Path', 'User')
  if ($p -notlike "*$Dir*") { [Environment]::SetEnvironmentVariable('Path', "$p;$Dir", 'User') }
  Write-Host "  Bubbles Code installed. Open a new terminal and run: bubbles-code"
} else { Write-Host "  Skipped Bubbles Code: it needs Node.js 18+ (https://nodejs.org)" }
if ($env:BUBBLES_APP -ne '0') {
  $exe = Join-Path $env:TEMP "Bubbles-$Ver-Setup.exe"
  Invoke-WebRequest "https://github.com/$Repo/releases/download/v$Ver/Bubbles-$Ver-Setup.exe" -OutFile $exe -UseBasicParsing
  Start-Process $exe
  Write-Host "  If Windows warns you, click More info, then Run anyway."
}
