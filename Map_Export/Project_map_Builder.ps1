$root = 'D:\Google_Drive\Art\Active\Sofubi\Toy_For_me_BVT\Website\neverendingglory.github.io'
$out  = Join-Path $root 'repo_map.txt'
$skip = @('\.git($|\\)', 'node_modules($|\\)', 'fonts[\\/]b64($|\\)', '__pycache__($|\\)')

Get-ChildItem -Path $root -Recurse -File | Where-Object {
  $rel = $_.FullName.Substring($root.Length).TrimStart('\','/')
  -not ($skip | Where-Object { $rel -match $_ })
} | ForEach-Object {
  $rel = $_.FullName.Substring($root.Length).TrimStart('\','/') -replace '\\','/'
  $ext = $_.Extension.ToLowerInvariant()
  $lines = if ($ext -in @('.html','.css','.js','.py','.md','.json')) {
    (Get-Content -LiteralPath $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines
  } else { $null }
  [PSCustomObject]@{
    Path  = $rel
    Bytes = $_.Length
    Lines = $lines
  }
} | Sort-Object Path | Format-Table -AutoSize | Out-String -Width 4096 | Set-Content -LiteralPath $out -Encoding UTF8