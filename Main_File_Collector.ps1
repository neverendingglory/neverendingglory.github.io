$files = Get-ChildItem -Recurse -File | Where-Object {
    $_.Extension -in '.html', '.css', '.js', '.mjs', '.md' -and
    $_.FullName -notmatch '[\\/](node_modules|\.git|qa|tests|test-results|playwright-report)[\\/]'
}

$root = (Get-Location).Path
$temp = Join-Path $env:TEMP "Haku_Source_$(Get-Date -Format yyyyMMddHHmmss)"

foreach ($file in $files) {
    $relative = $file.FullName.Substring($root.Length).TrimStart('\')
    $dest = Join-Path $temp $relative
    New-Item -ItemType Directory -Path (Split-Path $dest) -Force | Out-Null
    Copy-Item $file.FullName $dest
}

$zip = Join-Path ([Environment]::GetFolderPath('Desktop')) "Haku_Source.zip"
Compress-Archive -Path "$temp\*" -DestinationPath $zip -Force
Remove-Item $temp -Recurse -Force

Write-Host "Created: $zip"