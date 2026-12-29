
$file = "views/index.ejs"
$html = Get-Content $file -Raw

$header = [regex]::Match($html, '(?is)<header\b[^>]*>.*?</header>')
$footer = [regex]::Match($html, '(?is)<footer\b[^>]*>.*?</footer>')

if (!$header.Success -or !$footer.Success) {
    Write-Host "Header or footer not found. Original file unchanged."
    exit
}

Set-Content "views/partials/header.ejs" $header.Value
Set-Content "views/partials/footer.ejs" $footer.Value

$html = $html.Remove($footer.Index, $footer.Length)
$html = [regex]::Replace($html, '(?is)<header\b[^>]*>.*?</header>', '<%- include("partials/header") %>')
$html = $html.Replace('</body>', '<%- include("partials/footer") %>' + "`n</body>")

Set-Content $file $html

Write-Host "Header and footer extracted successfully."
