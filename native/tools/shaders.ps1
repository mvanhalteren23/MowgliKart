# Compiles every shader ahead of time, with the same compiler and settings the engine would use on the console,
# so the game does not spend its first half minute doing it. Reads the list of shaders from gfx.cpp itself.
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot)
$fxc = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\10.*\x64\fxc.exe" | Sort-Object FullName | Select-Object -Last 1
if (-not $fxc) { Write-Host 'fxc not found'; exit 1 }
$src = "$root\native\assets\shaders\kart.hlsl"; $out = "$root\native\assets\shaders\bin"
New-Item -ItemType Directory -Force $out | Out-Null
$names = [regex]::Matches((Get-Content "$root\native\src\core\gfx.cpp" -Raw), '"((?:vs|ps)[A-Z]\w*)"') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
if ($names.Count -lt 20) { Write-Host "only $($names.Count) shaders found"; exit 1 }
$jobs = foreach ($n in $names) { $kind = $n.Substring(0, 2); $def = if ($kind -eq 'vs') { 'VERTEX_SHADER=1' } else { 'PIXEL_SHADER=1' }
  $p = Start-Process $fxc.FullName -ArgumentList '/nologo', '/Ges', '/T', "${kind}_5_1", '/E', $n, '/D', 'SAMPLES=4', '/D', $def, '/Fo', "`"$out\$n.cso`"", "`"$src`"" -PassThru -NoNewWindow -RedirectStandardError "$env:TEMP\$n.err" -RedirectStandardOutput "$env:TEMP\$n.out"; $null = $p.Handle; @{ n = $n; p = $p } }
$bad = 0
foreach ($j in $jobs) { $j.p.WaitForExit(); $f = "$out\$($j.n).cso"
  if ($j.p.ExitCode -or -not (Test-Path $f)) { $bad++; Write-Host "FAILED $($j.n)"; if ($bad -le 2) { "exit $($j.p.ExitCode)"; Get-Content "$env:TEMP\$($j.n).err", "$env:TEMP\$($j.n).out" | Select-Object -First 25 | ForEach-Object { Write-Host $_ } } } else { Write-Host ("{0,-16} {1,8} bytes" -f $j.n, (Get-Item $f).Length) } }
if ($bad) { exit 1 }
exit 0
