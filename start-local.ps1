param(
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$rootPath = [System.IO.Path]::GetFullPath($PSScriptRoot)
$rootPrefix = $rootPath + [System.IO.Path]::DirectorySeparatorChar
$serverUrl = "http://127.0.0.1:8765/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($serverUrl)

try {
  $listener.Start()
} catch {
  Write-Error "Impossible de démarrer le serveur local sur $serverUrl. Vérifie que le port 8765 est libre. $($_.Exception.Message)"
  exit 1
}

Write-Host "Khmer Real est accessible sur $serverUrl"
Write-Host "Laisse cette fenêtre ouverte pendant que tu utilises le site. Appuie sur Ctrl+C pour arrêter le serveur."
if (-not $NoBrowser) {
  Start-Process $serverUrl
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $response = $context.Response

    try {
      $method = $context.Request.HttpMethod
      if ($method -notin @("GET", "HEAD")) {
        $response.StatusCode = 405
        $response.ContentType = "text/plain; charset=utf-8"
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("Method Not Allowed")
      } else {
        $relativePath = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart("/"))
        if ([string]::IsNullOrWhiteSpace($relativePath)) {
          $relativePath = "index.html"
        }

        $filePath = [System.IO.Path]::GetFullPath((Join-Path $rootPath $relativePath))
        if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
          $response.StatusCode = 403
          $response.ContentType = "text/plain; charset=utf-8"
          $bytes = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
        } elseif (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
          $response.StatusCode = 404
          $response.ContentType = "text/plain; charset=utf-8"
          $bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        } else {
          $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
          switch ($extension) {
            ".html" { $response.ContentType = "text/html; charset=utf-8" }
            ".css" { $response.ContentType = "text/css; charset=utf-8" }
            ".js" { $response.ContentType = "text/javascript; charset=utf-8" }
            ".wav" { $response.ContentType = "audio/wav" }
            ".svg" { $response.ContentType = "image/svg+xml" }
            ".png" { $response.ContentType = "image/png" }
            ".jpg" { $response.ContentType = "image/jpeg" }
            ".jpeg" { $response.ContentType = "image/jpeg" }
            ".webp" { $response.ContentType = "image/webp" }
            default { $response.ContentType = "application/octet-stream" }
          }
          $response.StatusCode = 200
          $bytes = [System.IO.File]::ReadAllBytes($filePath)
        }
      }

      $response.Headers["Cache-Control"] = "no-cache"
      $response.ContentLength64 = $bytes.LongLength
      if ($method -ne "HEAD") {
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
      }
    } catch {
      Write-Host "Erreur de requête : $($_.Exception.Message)"
      $response.StatusCode = 500
    } finally {
      $response.Close()
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
