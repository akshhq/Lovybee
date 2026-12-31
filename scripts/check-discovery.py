"""Check static HTML with scripting off and sample local Chrome page metrics."""
import json
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

support = runpy.run_path(str(Path(__file__).with_name("test-storefront.py")))
OUT = support["OUT"]
measurements = []
with support["server_url"]() as base, sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    def restrict(page):
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base+"/") else r.abort())

    page = browser.new_page(java_script_enabled=False)
    restrict(page)
    for route, count in [("",4), ("shop/",19), ("lifestyle/",4), ("skin-care-beauty/",4),
                         ("lifestyle/collection/",12), ("skin-care-beauty/collection/",7)]:
        page.goto(base+"/"+route)
        expect(page.locator("main article:visible")).to_have_count(count)
    categories = list((OUT/"category").glob("*/index.html"))
    assert len(categories)==6
    for category in categories:
        page.goto(base+"/category/"+category.parent.name+"/")
        expect(page.locator("main article").first).to_be_visible()
        expect(page.locator("main h1")).to_be_visible()
        assert page.locator("main article h3 a").count()
    for route in ["about", "contact"]:
        page.goto(base+"/"+route+"/")
        expect(page.locator("main h1")).to_be_visible()
        expect(page.locator("main summary").first).to_be_visible()
    products = list((OUT/"products").glob("*/index.html"))
    assert len(products)==19
    for product in products:
        page.goto(base+"/products/"+product.parent.name+"/")
        expect(page.locator("main h1")).to_be_visible()
        expect(page.locator('main img').first).to_be_visible()
    print("No-JavaScript discovery passed for home, shop, about, contact, four collection routes, six guides and 19 products")
    page.close()

    for width in [390,1440]:
        page = browser.new_page(viewport={"width":width,"height":900})
        restrict(page)
        page.add_init_script("""window.lab={cls:0,lcp:null,interactionMs:null};
          new PerformanceObserver(list=>{for(const e of list.getEntries())
            if(e.interactionId)lab.interactionMs=Math.max(lab.interactionMs||0,e.duration)})
            .observe({type:'event',durationThreshold:16,buffered:true});
          new PerformanceObserver(list=>{for(const e of list.getEntries())
            if(!e.hadRecentInput)lab.cls+=e.value}).observe({type:'layout-shift',buffered:true});
          new PerformanceObserver(list=>{lab.lcp=list.getEntries().at(-1).startTime})
            .observe({type:'largest-contentful-paint',buffered:true});""")
        for route in ["","shop/","category/acne-patches/","products/spiral-vase-3d-lamp-blue/"]:
            page.goto(base+"/"+route,wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            # Lab Event Timing sample, not a field INP percentile. Sub-16ms events can be absent.
            if not route:
                page.locator('button[aria-label="Next slide"]').click()
            elif route.startswith("products"):
                page.get_by_text("How do I choose?", exact=True).click()
            else:
                page.locator("main article button").first.click()
            page.wait_for_timeout(600)
            sample = page.evaluate("""()=>({...lab, transferred:performance.getEntriesByType('resource')
                .reduce((sum,e)=>sum+e.transferSize,0)})""")
            measurements.append(dict(route="/"+route,width=width,**sample))
        page.close()
    browser.close()
print(json.dumps(measurements,indent=2))
