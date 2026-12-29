"""Run with Python Playwright and Chromium installed (CHROMIUM_PATH optional)."""
import json, os, threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        opts={"headless":True}
        if os.environ.get("CHROMIUM_PATH"): opts["executable_path"]=os.environ["CHROMIUM_PATH"]
        browser=p.chromium.launch(**opts)
        for width,height in [(1440,1000),(390,844)]:
            page=browser.new_page(viewport={"width":width,"height":height},accept_downloads=True)
            errors=[]; external=[]
            page.on("pageerror",lambda error: errors.append(str(error)))
            page.on("request",lambda request: external.append(request.url) if not request.url.startswith(url+"/") else None)
            page.goto(url)
            page.wait_for_selector(".field")
            assert page.locator("#input").inner_text()=="48"
            assert page.locator("#removed").inner_text()=="24"
            assert len(json.loads(page.locator("#json").inner_text()))==6
            assert page.locator(".keep").count()==4
            if width==1440: page.screenshot(path=str(root/"desktop.png"),full_page=True)
            page.get_by_role("button",name="Usage overview").click()
            assert page.locator("#removed").inner_text()=="36"
            assert page.locator("#rows").inner_text()=="4"
            rows=json.loads(page.locator("#json").inner_text())
            assert sum(row["count"] for row in rows)==6
            assert page.locator(".keep").count()==2
            with page.expect_download() as info:
                page.get_by_role("button",name="Download demo JSON").click()
            assert json.loads(Path(info.value.path()).read_text())==rows
            page.get_by_role("button",name="Reliability review").click()
            assert page.locator("#rows").inner_text()=="6"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not errors, errors
            assert not external, external
            page.close()
            print(f"PASS: {width}x{height}, both purposes, JSON export, no errors/overflow/external requests")
        browser.close()
finally:
    server.shutdown()
