# Local-network-only fallback when Python is not installed.
$ErrorActionPreference = 'Stop'
$port = 8080
$path = Join-Path $PSScriptRoot 'Operation_Strawberry_V1.1.html'
if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
  $path = Join-Path $PSScriptRoot 'Operation_Strawberry_V1.0_Definitive.html'
}
if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
  $path = Join-Path $PSScriptRoot 'Operation_Strawberry_V1.0.html'
}
if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
  $path = Join-Path $PSScriptRoot 'index.html'
}
if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
  throw 'Put Operation_Strawberry_V1.1.html or index.html beside this launcher.'
}
$bytes = [IO.File]::ReadAllBytes($path)
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Any,$port)
try {
  $listener.Start()
  Write-Host "`nJAKE THE DOG: OPERATION STRAWBERRY`nOpen one of these URLs in Safari on your iPhone (same Wi-Fi):" -ForegroundColor Green
  Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object {$_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254.*'} | ForEach-Object {Write-Host ("http://{0}:{1}" -f $_.IPAddress,$port)}
  Write-Host "Keep this window open. If Windows asks, allow private networks only. Ctrl+C stops the server."
  Start-Process "http://127.0.0.1:$port"
  while($true){
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout=2000;$client.SendTimeout=4000
      $stream=$client.GetStream()
      $reader=[IO.StreamReader]::new($stream,[Text.Encoding]::ASCII,$false,1024,$true)
      $line=$reader.ReadLine()
      for($i=0;$i -lt 60;$i++){if([string]::IsNullOrEmpty($reader.ReadLine())){break}}
      if($line -match '^GET /(?:index\.html)?(?:\?[^ ]*)? HTTP/1\.[01]$') {
        $header=[Text.Encoding]::ASCII.GetBytes("HTTP/1.1 200 OK`r`nContent-Type: text/html; charset=utf-8`r`nContent-Length: $($bytes.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n")
        $stream.Write($header,0,$header.Length);$stream.Write($bytes,0,$bytes.Length)
      } else {$header=[Text.Encoding]::ASCII.GetBytes("HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n");$stream.Write($header,0,$header.Length)}
    }catch{}finally{$client.Close()}
  }
}finally{$listener.Stop()}
