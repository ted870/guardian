@echo off
rem GUARDIAN : remet les reglages d'avant (sauvegardes par Proteger-cet-ordinateur).
rem Windows demande l'accord d'un administrateur.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0guardian-windows.ps1" -Action Annuler
