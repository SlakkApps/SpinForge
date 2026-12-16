param(
  [switch]$Index
)

$ErrorActionPreference = 'Stop'

# 1. Verify every el('...') ID in js/ui.js exists in index.html
$html = Get-Content -Raw 'index.html'
$ui = Get-Content -Raw 'js\ui.js'
$ids = [regex]::Matches($ui, "el\('([^']+)'\)") | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
$missingIds = @()
foreach ($id in $ids) {
  if ($html -notmatch "id=`"$([regex]::Escape($id))`"") { $missingIds += $id }
}
if ($missingIds.Count -gt 0) {
  throw "Missing DOM IDs in index.html: $($missingIds -join ', ')"
}
Write-Host "DOM IDs OK: $($ids.Count) checked, 0 missing."

# 2. Verify style.css balanced braces (ignoring comments)
$css = Get-Content -Raw 'style.css'
$cssClean = [regex]::Replace($css, '/\*[\s\S]*?\*/', '')
$openB = ([regex]::Matches($cssClean, '\{')).Count
$closeB = ([regex]::Matches($cssClean, '\}')).Count
if ($openB -ne $closeB) {
  throw "style.css brace mismatch: $openB open vs $closeB close"
}
Write-Host "style.css braces OK: $openB pairs."

# 3. Verify ctx.save/ctx.restore balance in Hazard.draw and BattleTop.draw
$entities = Get-Content -Raw 'js\entities.js'
$hazardIdx = $entities.IndexOf('class Hazard')
$hDrawIdx = $entities.IndexOf('    draw(ctx) {', $hazardIdx)
$battleTopIdx = $entities.IndexOf('class BattleTop')
$hDrawBody = $entities.Substring($hDrawIdx, $battleTopIdx - $hDrawIdx)
$hSaves = ([regex]::Matches($hDrawBody, '\bctx\.save\(\)')).Count
$hRestores = ([regex]::Matches($hDrawBody, '\bctx\.restore\(\)')).Count
if ($hSaves -ne $hRestores) {
  throw "Hazard.draw save/restore mismatch: $hSaves vs $hRestores"
}

$bDrawIdx = $entities.IndexOf('    draw(ctx) {', $battleTopIdx)
$bLabelIdx = $entities.IndexOf('    drawOverlayLabel(ctx)', $bDrawIdx)
$bDrawBody = $entities.Substring($bDrawIdx, $bLabelIdx - $bDrawIdx)
$bSaves = ([regex]::Matches($bDrawBody, '\bctx\.save\(\)')).Count
$bRestores = ([regex]::Matches($bDrawBody, '\bctx\.restore\(\)')).Count
if ($bSaves -ne $bRestores) {
  throw "BattleTop.draw save/restore mismatch: $bSaves vs $bRestores"
}
Write-Host "Canvas save/restore OK: Hazard.draw ($hSaves), BattleTop.draw ($bSaves)."

# 4. Verify pixelScale = 2 invariant
$engine = Get-Content -Raw 'js\engine.js'
if ($engine -notmatch 'this\.pixelScale\s*=\s*2;') {
  throw 'pixelScale = 2 invariant missing in js/engine.js'
}
Write-Host "Invariants OK: pixelScale = 2."

# 5. Optional line landmark dump for refreshing INDEX.md
if ($Index) {
  Write-Host "`n=== FILE LINE COUNTS ==="
  foreach ($f in @('index.html','style.css','js\audio.js','js\upgrades.js','js\entities.js','js\engine.js','js\ui.js')) {
    $cnt = (Get-Content $f).Count
    Write-Host "$f : $cnt lines"
  }
  Write-Host "`n=== KEY SYMBOLS ==="
  Select-String -Path "js\audio.js","js\upgrades.js","js\entities.js","js\engine.js","js\ui.js" -Pattern "^(  (class |function |const [A-Z_]+ =|window\.)|    (constructor|[a-z][A-Za-z0-9_]*)\([^)]*\)\s*\{)" |
    ForEach-Object { "$($_.Filename):$($_.LineNumber): $($_.Line.Trim())" }
}
