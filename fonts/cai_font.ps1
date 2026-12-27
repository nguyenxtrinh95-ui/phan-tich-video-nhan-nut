# Cai cac font trong thu muc nay cho tai khoan Windows hien tai (khong can quyen Admin).
# Chay: chuot phai > Run with PowerShell, hoac:  powershell -ExecutionPolicy Bypass -File cai_font.ps1
# Sau khi cai, KHOI DONG LAI After Effects de AE nhan font.
$src = Split-Path -Parent $MyInvocation.MyCommand.Path
$dst = Join-Path $env:LOCALAPPDATA "Microsoft\Windows\Fonts"
$reg = "HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts"
New-Item -ItemType Directory -Force -Path $dst | Out-Null
if (-not (Test-Path $reg)) { New-Item -Path $reg -Force | Out-Null }
Add-Type -AssemblyName System.Drawing
foreach ($f in Get-ChildItem -Path $src -Include *.ttf, *.otf -Recurse) {
    $target = Join-Path $dst $f.Name
    Copy-Item -LiteralPath $f.FullName -Destination $target -Force
    $pfc = New-Object System.Drawing.Text.PrivateFontCollection
    $pfc.AddFontFile($target)
    $name = $f.BaseName
    if ($pfc.Families.Count -gt 0) {
        $fam = $pfc.Families[0].Name; $sty = $f.BaseName -replace '^.*-', ''
        # GDI co the tra ve ho "Chakra Petch Medium": khong lap lai kieu ("Medium Medium")
        if ($fam -match ("\s" + [regex]::Escape($sty) + "$")) { $name = $fam } else { $name = "$fam $sty" }
    }
    $pfc.Dispose()
    Set-ItemProperty -Path $reg -Name "$name (TrueType)" -Value $target
    Write-Host "Da cai: $name"
}
Write-Host "Xong. Hay khoi dong lai After Effects."
