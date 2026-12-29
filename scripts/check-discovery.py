"""Check static HTML with scripting off and sample local Chrome page metrics."""
import json
import runpy
import threading
from functools import partial
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

support = runpy.run_path(str(Path(__file__).with_name("test-storefront.py")))
Server, Handler, OUT = (support[key] for key in ("Server", "Handler", "OUT"))
measurements = []
with Server(("127.0.0.1", 0), partial(Handler, directory=str(OUT))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:" + str(server.server_port)
    browser = pw.chromium.launch(channel="chrome")
    def restrict(page):
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base+"/") else r.abort())

    page = browser.new_page(java_script_enabled=False)
    restrict(page)
    for route, count in [("",4), ("shop/",19), ("lifestyle/",4), ("skin-care-beauty/",4),
                         ("lifestyle/collection/",12), ("skin-care-beauty/collection/",7)]:
        page.goto(base+"/"+route)
        expect(page.locator("main article:visible")).to_have_count(count)
    products = list((OUT/"products").glob("*/index.html"))
    assert len(products)==19
    for product in products:
        page.goto(base+"/products/"+product.parent.name+"/")
        expect(page.locator("main h1")).to_be_visible()
        expect(page.locator('main img').first).to_be_visible()
    print("No-JavaScript discovery passed for home, shop, four collection routes and 19 products")
    page.close()

    for width in [390,1440]:
        page = browser.new_page(viewport={"width":width,"height":900})
        restrict(page)
        page.add_init_script("""window.lab={cls:0,lcp:null};
          new PerformanceObserver(list=>{for(const e of list.getEntries())
            if(!e.hadRecentInput)lab.cls+=e.value}).observe({type:'layout-shift',buffered:true});
          new PerformanceObserver(list=>{lab.lcp=list.getEntries().at(-1).startTime})
            .observe({type:'largest-contentful-paint',buffered:true});""")
        for route in ["","shop/","products/spiral-vase-3d-lamp-blue/"]:
            page.goto(base+"/"+route,wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            sample = page.evaluate("""()=>({...lab, transferred:performance.getEntriesByType('resource')
                .reduce((sum,e)=>sum+e.transferSize,0)})""")
            measurements.append(dict(route="/"+route,width=width,**sample))
        page.close()
    browser.close()
    server.shutdown()
print(json.dumps(measurements,indent=2))
