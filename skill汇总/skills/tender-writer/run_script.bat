@echo off
setlocal

cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo [error] Missing .venv\Scripts\python.exe
    echo Run: python -m venv .venv
    echo Then: .venv\Scripts\python.exe -m pip install -r requirements.txt
    exit /b 1
)

if "%~1"=="" (
    echo [error] Missing script name.
    echo Usage: run_script.bat ^<script.py^> [args...]
    echo Example: run_script.bat parse_tender.py "D:\path\??????.pdf"
    echo.
    echo Common scripts:
    echo   parse_tender.py
    echo   build_scoring_matrix.py
    echo   generate_outline.py
    echo   append_chapter.py
    echo   compliance_check.py
    echo   ingest_assets.py
    echo   triage_unsorted.py
    echo   add_company.py
    exit /b 1
)

set "SCRIPT_NAME=%~1"
if not exist "scripts\%SCRIPT_NAME%" (
    echo [error] Script not found: scripts\%SCRIPT_NAME%
    exit /b 1
)

shift
set "ARGS="
:collect_args
if "%~1"=="" goto run
set "ARGS=%ARGS% "%~1""
shift
goto collect_args

:run
".venv\Scripts\python.exe" "scripts\%SCRIPT_NAME%" %ARGS%
exit /b %errorlevel%
