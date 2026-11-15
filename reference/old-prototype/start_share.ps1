$port = 8080
$folder = "C:\Users\arige\.gemini\antigravity\scratch\mediverse_ai\public"

Write-Output "Starting Local HTTP Server on Port $port..."

# Start HTTP Listener in a background job
$job = Start-Job -ScriptBlock {
    param($port, $folder)
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://localhost:$port/")
    $listener.Start()
    
    while ($listener.IsListening) {
        try {
            $context = $listener.GetContext()
            $request = $context.Request
            $response = $context.Response
            
            $urlPath = $request.Url.LocalPath
            if ($urlPath -eq "/" -or [string]::IsNullOrEmpty($urlPath)) { $urlPath = "/index.html" }
            
            $path = Join-Path $folder $urlPath.TrimStart('/')
            
            if (Test-Path $path -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($path).ToLower()
                $contentType = "text/html"
                if ($ext -eq ".css") { $contentType = "text/css" }
                elseif ($ext -eq ".js") { $contentType = "application/javascript" }
                elseif ($ext -eq ".png") { $contentType = "image/png" }
                elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $contentType = "image/jpeg" }
                
                $response.Headers.Add("Content-Type", $contentType)
                $response.Headers.Add("Access-Control-Allow-Origin", "*")
                
                $bytes = [System.IO.File]::ReadAllBytes($path)
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            } else {
                $response.StatusCode = 404
            }
            $response.Close()
        } catch {
            # Ignore individual connection errors
        }
    }
} -ArgumentList $port, $folder

# Wait for server startup
Start-Sleep -Seconds 1

Write-Output "Server running. Initializing Pinggy SSH tunnel..."
# Establish SSH reverse tunnel to Pinggy (using SSL fallback port 443 with forced tty and line flushing)
ssh -tt -p 443 -o StrictHostKeyChecking=no -R 80:localhost:$port public@a.pinggy.io | ForEach-Object { Write-Output $_ }
