@echo off
setlocal EnableDelayedExpansion
title Jami Al-Kutub 1.4.12 - download
color 07

set "DL=%USERPROFILE%\Downloads"
if not exist "%DL%" set "DL=%USERPROFILE%"
cd /d "%DL%"
if errorlevel 1 (
  echo Could not open your Downloads folder.
  pause
  exit /b 1
)

set "BASE=https://github.com/kimosrour/kimosrour.github.io/releases/download/v1.4.12"
set "P1=JamiAlKutub-1.4.12.part1"
set "P2=JamiAlKutub-1.4.12.part2"
set "P3=JamiAlKutub-1.4.12.part3"
set "S1=42752290"
set "S2=42752290"
set "S3=42752288"
set "EXE=JamiAlKutub-Setup-1.4.12.exe"
set "ESIZE=128256868"
set "EHASH=b21163a58a04e8a99ac12d41d8ce43048447faa8915f85c2c64befc5ab005b8a"

echo.
echo   Jami Al-Kutub 1.4.12
echo   Downloading in 3 parts. If the connection drops, it resumes.
echo.

set "ATTEMPT=0"

:again
set /a ATTEMPT+=1
if !ATTEMPT! GTR 3 goto giveup
echo Attempt !ATTEMPT! of 3
echo.
call :part "%P1%" "%S1%"
if errorlevel 1 goto again
call :part "%P2%" "%S2%"
if errorlevel 1 goto again
call :part "%P3%" "%S3%"
if errorlevel 1 goto again

echo.
echo Joining the three parts...
if exist "%EXE%" del /f /q "%EXE%"
copy /b "%P1%"+"%P2%"+"%P3%" "%EXE%" >nul
if not exist "%EXE%" goto bad

for %%A in ("%EXE%") do set "GOT=%%~zA"
if not "!GOT!"=="%ESIZE%" (
  echo Size is wrong: !GOT! bytes instead of %ESIZE%.
  goto bad
)

echo Checking the file, this takes a few seconds...
set "HASH="
for /f "delims=" %%H in ('certutil -hashfile "%EXE%" SHA256') do (
  set "L=%%H"
  set "L=!L: =!"
  if not defined HASH if not "!L:~63,1!"=="" if "!L:~64,1!"=="" set "HASH=!L!"
)
if /i not "!HASH!"=="%EHASH%" (
  echo Hash does not match.
  echo   expected: %EHASH%
  echo   got:      !HASH!
  goto bad
)

echo.
echo   OK - the file is complete and correct.
del /f /q "%P1%" "%P2%" "%P3%" 2>nul
echo   Starting the installer...
start "" "%EXE%"
echo.
echo   If Windows says "Windows protected your PC", click "More info"
echo   and then "Run anyway".
echo.
timeout /t 10 >nul 2>&1
exit /b 0

:bad
echo.
echo   This attempt did not work, starting the download over.
del /f /q "%EXE%" "%P1%" "%P2%" "%P3%" 2>nul
goto again

:giveup
echo.
echo   The download did not finish after 3 attempts.
echo   Check your connection and run this file again - it continues
echo   from where it stopped, it does not start over.
echo.
echo   Files are in: %DL%
echo.
pause
exit /b 1

:part
set "NAME=%~1"
set "WANT=%~2"
echo   - %NAME%
if exist "%NAME%" (
  for %%A in ("%NAME%") do if "%%~zA"=="%WANT%" (
    echo     already complete
    exit /b 0
  )
)
curl.exe -L --fail --retry 5 --retry-delay 3 -C - -o "%NAME%" "%BASE%/%NAME%"
if errorlevel 1 (
  echo     download failed, will try again
  exit /b 1
)
for %%A in ("%NAME%") do set "SZ=%%~zA"
if not "!SZ!"=="%WANT%" (
  echo     got !SZ! bytes instead of %WANT%, will continue
  exit /b 1
)
exit /b 0
