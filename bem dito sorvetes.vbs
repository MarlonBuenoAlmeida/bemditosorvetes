Dim WshShell
Set WshShell = CreateObject("WScript.Shell")

WScript.Sleep 5000

' Comando 2: Executa bemdito.bat
WshShell.Run "cmd /k ""cd /d C:\Projetos\bemdito && bemdito.bat""", 1, False


Set WshShell = Nothing