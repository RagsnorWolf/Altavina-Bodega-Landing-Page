@echo off
rem ALTAVIÑA — envoltorio de Blender para evitar problemas de comillas en cmd.
setlocal
cd /d "%~dp0\..\.."
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --factory-startup --python tools\blender\scene.py -- %*
