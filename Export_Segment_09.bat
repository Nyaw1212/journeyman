@echo off
cd /d "%~dp0"
python --version >nul 2>&1
if errorlevel 1 (
 echo Python is required. Install Python and enable Add Python to PATH.
 pause
 exit /b 1
)
python -m pip install playwright imageio-ffmpeg
if errorlevel 1 goto fail
python -m playwright install chromium
if errorlevel 1 goto fail
python export_segment_09.py
if errorlevel 1 goto fail
pause
exit /b 0
:fail
echo Export failed. See the error above.
pause
exit /b 1
