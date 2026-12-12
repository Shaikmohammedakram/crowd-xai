# Script to generate the Windows Desktop Shortcut with Custom Icon
$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$ShortcutPath = Join-Path $DesktopPath "Crowd Risk AI Detection.lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = Join-Path $ProjectDir "run_local.bat"
$Shortcut.WorkingDirectory = $ProjectDir
$Shortcut.Description = "Launch Context-Aware Explainable AI Crowd Risk Detection Platform on Localhost"
$Shortcut.IconLocation = (Join-Path $ProjectDir "app_icon.ico") + ",0"
$Shortcut.Save()

Write-Host "✅ Desktop shortcut created successfully at: $ShortcutPath"
