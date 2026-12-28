@echo off
rem GUARDIAN : montre l'etat de la protection, sans rien changer.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0guardian-windows.ps1" -Action Verifier
