$htmlPath = "C:\Users\arige\.gemini\antigravity\scratch\mediverse_ai\public\index.html"
$cssPath = "C:\Users\arige\.gemini\antigravity\scratch\mediverse_ai\public\styles.css"
$jsPath = "C:\Users\arige\.gemini\antigravity\scratch\mediverse_ai\public\app.js"
$outputPath = "C:\Users\arige\.gemini\antigravity\scratch\mediverse_ai\public\bundle.html"

# Read contents
$html = Get-Content -Path $htmlPath -Raw
$css = Get-Content -Path $cssPath -Raw
$js = Get-Content -Path $jsPath -Raw

# Replace CSS link with inline style block (supporting spaces and variations)
$html = $html -replace '\s*<link rel="stylesheet" href="styles\.css"\s*/?>', "<style>`n$css`n</style>"

# Replace JS link with inline script block (supporting spaces and variations)
$html = $html -replace '\s*<script src="app\.js"></script>', "<script>`n$js`n</script>"

# Write the bundled HTML
[System.IO.File]::WriteAllText($outputPath, $html)

Write-Output "Bundled HTML created at $outputPath"

# Upload to Catbox using multipart/form-data in PowerShell
Write-Output "Uploading to Catbox..."

$LF = "`r`n"
$boundary = [System.Guid]::NewGuid().ToString()
$contentType = "multipart/form-data; boundary=$boundary"

$bodyFields = @{
    reqtype = "fileupload"
}

$fileBytes = [System.IO.File]::ReadAllBytes($outputPath)
$fileName = "mediverse_ai.html"

$bodyStream = New-Object System.IO.MemoryStream
$writer = New-Object System.IO.StreamWriter($bodyStream)

# Write form fields
foreach ($key in $bodyFields.Keys) {
    $writer.Write("--$boundary$LF")
    $writer.Write("Content-Disposition: form-data; name=`"$key`"$LF$LF")
    $writer.Write("$($bodyFields[$key])$LF")
}

# Write file field header
$writer.Write("--$boundary$LF")
$writer.Write("Content-Disposition: form-data; name=`"fileToUpload`"; filename=`"$fileName`"$LF")
$writer.Write("Content-Type: text/html$LF$LF")
$writer.Flush()

# Write file bytes
$bodyStream.Write($fileBytes, 0, $fileBytes.Length)

# Write footer
$writer.Write("$LF--$boundary--$LF")
$writer.Flush()

# Seek stream to beginning
$bodyStream.Position = 0

$response = Invoke-RestMethod -Uri "https://catbox.moe/user/api.php" -Method Post -ContentType $contentType -Body $bodyStream.ToArray()
Write-Output "Public URL: $response"
