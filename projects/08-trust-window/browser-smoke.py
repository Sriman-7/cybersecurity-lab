"""Optional Chromium smoke test: install Playwright and its Chromium."""
import os,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
  for w,h in [(1440,1000),(390,844)]:
   page=b.new_page(viewport={'width':w,'height':h})
   errors=[];outbound=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('request',lambda r:outbound.append(r.url) if not r.url.startswith(url) else None)
   page.goto(url);assert page.locator('#expired').inner_text()=='2'
   assert page.locator('#due').inner_text()=='2'
   assert page.locator('#unknown').inner_text()=='1'
   assert page.locator('.record').count()==8
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
   if w==1440:page.screenshot(path=str(root/'desktop.png'),full_page=True)
   page.select_option('#window','30');assert page.locator('#due').inner_text()=='3'
   page.select_option('#filter','due');assert page.locator('.record').count()==3
   page.select_option('#filter','unassigned');assert page.locator('.record').count()==1
   assert 'Juniper archive' in page.locator('.record').inner_text()
   page.fill('#reference','2027-01-14');page.locator('#reference').dispatch_event('change')
   assert page.locator('#expired').inner_text()=='4'
   page.fill('#reference','');page.locator('#reference').dispatch_event('change')
   assert page.locator('.record').count()==0 and 'valid reference' in page.locator('#status').inner_text()
   page.click('#reset');assert page.locator('.record').count()==8
   assert page.locator('#due').inner_text()=='2'
   assert not errors and not outbound,(errors,outbound)
   print(f'PASS {w}x{h}: horizon, date boundary, filters, invalid input, reset, no overflow/errors/external requests')
   page.close()
  b.close()
finally:srv.shutdown()
