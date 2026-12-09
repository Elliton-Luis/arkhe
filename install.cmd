@echo off
rem Arkhe - installer shortcut for Windows (PowerShell or CMD).
rem Uses the sh.exe bundled with Git for Windows to run the SAME install.sh.
rem Usage (from the project root):  arkhe\install.cmd [--ai claude] [--yes] [--help]
setlocal

set "GIT_EXEC="
for /f "delims=" %%G in ('git --exec-path 2^>nul') do set "GIT_EXEC=%%G"
if not defined GIT_EXEC (
  echo Erro: Git nao encontrado no PATH. Instale o Git for Windows: https://git-scm.com/download/win 1>&2
  exit /b 1
)

rem git --exec-path = <Git>\mingw64\libexec\git-core (or clangarm64/mingw32)
set "SH=%GIT_EXEC%\..\..\..\bin\sh.exe"
if not exist "%SH%" set "SH=%GIT_EXEC%\..\..\..\usr\bin\sh.exe"
if not exist "%SH%" (
  echo Erro: sh.exe do Git nao encontrado perto de "%GIT_EXEC%". Rode "sh install.sh" pelo Git Bash ou WSL. 1>&2
  exit /b 1
)

set "SELF=%~dp0"
set "SELF=%SELF:\=/%"
"%SH%" "%SELF%install.sh" %*
exit /b %ERRORLEVEL%
