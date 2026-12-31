from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as pw:
        import os
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
        for width, height in [(1440, 1000), (390, 844)]:
            page = browser.new_page(viewport={"width":width,"height":height})
            errors, outbound = [], []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("request", lambda request: outbound.append(request.url) if not request.url.startswith(origin) else None)
            page.goto(origin)
            page.locator("article").first.wait_for()
            assert page.locator("article").count() == 8
            assert page.locator(".metric[data-tier=urgent] b").inner_text() == "2"
            assert page.locator(".metric[data-tier=routine] b").inner_text() == "2"
            page.locator("#credit").check()
            assert page.locator(".metric[data-tier=routine] b").inner_text() == "3"
            page.locator("#filter").select_option("verify")
            assert page.locator("article").count() == 1 and "Moss staging" in page.locator("article").inner_text()
            page.locator("#filter").select_option("gaps")
            assert page.locator("article").count() == 1 and "Haven identity" in page.locator("article").inner_text()
            page.locator("#reset").click()
            assert page.locator("article").count() == 8 and not page.locator("#credit").is_checked()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not outbound and not errors, (outbound, errors)
            if width == 1440: page.screenshot(path=str(root / "desktop.png"), full_page=True)
            page.close()
            print(f"{width}x{height}: passed")
        browser.close()
finally:
    server.shutdown()
