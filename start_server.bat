@echo off
title Kopargaon Civic Priority Platform Server
cd /d "%~dp0"
echo Starting Kopargaon Civic Priority Platform...
powershell -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
