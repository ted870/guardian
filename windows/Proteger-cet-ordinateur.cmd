@echo off
rem GUARDIAN : protege tout l'ordinateur (DNS familial, regles des navigateurs).
rem Windows demande l'accord d'un administrateur.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0guardian-windows.ps1" -Action Proteger
