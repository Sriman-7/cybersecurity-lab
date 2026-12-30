"""Optional smoke test: pip install playwright; install Chromium or set CHROMIUM_PATH."""
import json, os, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
  for w,h in [(1440,1050),(390,844)]:
   page=browser.new_page(viewport={'width':w,'height':h},accept_downloads=True)
   errors=[];outbound=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('request',lambda r:outbound.append(r.url) if not r.url.startswith(url) and not r.url.startswith('blob:') else None)
   page.goto(url);page.locator('#pass').wait_for();assert page.locator('#pass').inner_text()=='4'
   assert page.locator('#hold').inner_text()=='6'
   assert page.locator('.row').count()==10
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
   if w==1440:page.screenshot(path=str(root/'desktop.png'),full_page=True)
   page.select_option('#filter','held');assert page.locator('.row').count()==6
   page.select_option('#filter','accepted');assert page.locator('.row').count()==4
   with page.expect_download() as d:page.click('#export')
   exported=json.loads(Path(d.value.path()).read_text())
   assert len(exported)==4 and all(set(r)=={'memberId','team','role','active'} for r in exported)
   assert len({r['memberId'] for r in exported})==4
   page.fill('#input','[broken');assert page.locator('#export').is_disabled()
   page.click('#run');assert 'Invalid JSON' in page.locator('#status').inner_text()
   page.click('#load');assert page.locator('#pass').inner_text()=='4'
   assert not errors and not outbound,(errors,outbound)
   print(f'PASS {w}×{h}: filters, accepted-only export, stale and invalid input, reset, no page errors or external requests or overflow')
   page.close()
  browser.close()
finally:server.shutdown()
