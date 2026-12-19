"""Serve only the playable game on a trusted local network. No upload or cloud service."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket, webbrowser, threading
P=Path(__file__).with_name('Operation_Strawberry_V1.3.html')
if not P.is_file():
 P=Path(__file__).with_name('Operation_Strawberry_V1.0_Definitive.html')
if not P.is_file():
 P=Path(__file__).with_name('Operation_Strawberry_V1.0.html')
if not P.is_file():
 P=Path(__file__).with_name('index.html')
if not P.is_file():
 raise SystemExit('Put Operation_Strawberry_V1.3.html or index.html beside this launcher.')
HOST='0.0.0.0';PORT=8080
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path.split('?')[0] not in ('/','/index.html'):
   self.send_error(404);return
  data=P.read_bytes();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.end_headers();self.wfile.write(data)
 def log_message(self,fmt,*args):print(fmt%args)
try:
 s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);s.connect(('192.0.2.1',80));ip=s.getsockname()[0];s.close()
except OSError:ip=socket.gethostbyname(socket.gethostname())
server=ThreadingHTTPServer((HOST,PORT),Handler)
print('\nJAKE THE DOG: OPERATION STRAWBERRY\nKeep this window open. Connect your phone to the same trusted Wi-Fi.\nOpen this address in Safari: http://%s:%s\nPC: http://127.0.0.1:%s\nIf Windows Firewall asks, permit private networks only. Stop with Ctrl+C.\n'%(ip,PORT,PORT))
threading.Timer(.3,lambda:webbrowser.open('http://127.0.0.1:'+str(PORT))).start()
try:server.serve_forever()
except KeyboardInterrupt:pass
finally:server.server_close()
