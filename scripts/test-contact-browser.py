"""Local browser checks for the independently enabled contact form.
Run against an updated production build by default, or pass --dev (isolated local Next dev).
No real SMTP or external browser requests are made.
"""
from pathlib import Path
import os
import socket
import subprocess
import sys
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
ENDPOINT="https://store.lovybee.com/wp-json/lovybee/v1/contact"
with socket.socket() as sock:
    sock.bind(("127.0.0.1",0))
    port=sock.getsockname()[1]
base=f"http://127.0.0.1:{port}"
process=subprocess.Popen(["node","node_modules/next/dist/bin/next",
    "dev" if "--dev" in sys.argv else "start","--hostname","127.0.0.1","--port",str(port)],
    cwd=ROOT,env={**os.environ,"PORT":str(port),"LB_CONTACT_ENABLED":"yes","NEXT_TELEMETRY_DISABLED":"1"})
try:
    for _ in range(120):
        if process.poll() is not None:
            raise RuntimeError("Next stopped")
        try:
            with urlopen(base+"/api/contact-status/",timeout=2) as result:
                assert '"enabled":true' in result.read().decode()
                assert "no-store" in result.headers["Cache-Control"]
                break
        except OSError:
            time.sleep(.5)
    else:
        raise RuntimeError("Next did not load")
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for width in (390,768,1440):
            page=browser.new_page(viewport={"width":width,"height":900})
            messages=[]
            state={"fail":False,"ready":False}
            def intercept(route):
                req=route.request
                if req.url.startswith(base+"/"):
                    route.continue_()
                elif req.url==ENDPOINT:
                    headers={"Access-Control-Allow-Origin":base,"Access-Control-Allow-Methods":"GET, POST, OPTIONS",
                             "Access-Control-Allow-Headers":"Content-Type"}
                    if req.method=="OPTIONS":
                        route.fulfill(status=204,headers=headers)
                        return
                    if req.method=="GET":
                        assert not req.headers.get("cookie")
                        route.fulfill(status=200,json={"enabled":state["ready"]},headers=headers)
                        return
                    assert req.method=="POST" and not req.headers.get("cookie")
                    payload=req.post_data_json
                    assert payload["email"]=="visitor@example.test"
                    assert not {"recipient","from","password"}&payload.keys()
                    messages.append(payload)
                    route.fulfill(status=503 if state["fail"] else 202,json={"accepted":not state["fail"]},headers=headers)
                else:
                    route.abort()
            page.route("**/*",intercept)
            with page.expect_response(lambda res: res.url==ENDPOINT and res.request.method=="GET"):
                page.goto(base+"/contact/?type=custom",wait_until="domcontentloaded")
            expect(page.get_by_role("button",name="Prepare message")).to_be_visible()
            assert not messages
            state["ready"]=True
            page.reload(wait_until="domcontentloaded")
            send=page.get_by_role("button",name="Send message")
            expect(send).to_be_visible(timeout=45000)
            for address in ("support@lovybee.com","hello@lovybee.com","orders@lovybee.com"):
                expect(page.locator(f'main a[href="mailto:{address}"]').first).to_be_visible()
            send.click()
            expect(page.locator("#fullName")).to_have_attribute("aria-invalid","true")
            assert not messages
            page.locator("#fullName").fill("Synthetic Visitor")
            page.locator("#email").fill("visitor@example.test")
            page.locator("#message").fill("Please create a desk lamp.")
            page.get_by_label("Quantity",exact=True).fill("2")
            page.get_by_label("Approximate dimensions").fill("100 x 100")
            page.get_by_label("Reference details").fill("Reference test")
            state["fail"]=True
            send.click()
            expect(page.locator("main")).to_contain_text("Delivery could not be confirmed")
            expect(page.get_by_role("link",name="Open email")).to_have_attribute("href", __import__("re").compile(r"^mailto:support@lovybee\.com\?"))
            assert messages[-1]["enquiryType"]=="Custom 3D Creation"
            assert "Dimensions \u2014 100 x 100 mm" in messages[-1]["message"], repr(messages[-1]["message"])
            assert "Quantity \u2014 2" in messages[-1]["message"] and "Reference \u2014 Reference test" in messages[-1]["message"]
            state["fail"]=False
            send.click()
            expect(page.locator("main")).to_contain_text("Your enquiry was received.")
            assert len(messages)==2
            expect(page.get_by_role("link",name="Open email")).to_have_count(0)
            for kind in ("Product Question","Wholesale / Gifting","Collaboration","General"):
                page.locator("#enquiryType").select_option(kind)
                page.locator("#fullName").fill("Synthetic Visitor")
                page.locator("#email").fill("visitor@example.test")
                page.locator("#message").fill("A synthetic request for testing.")
                before=len(messages)
                if kind=="General":
                    # Two submit events in the same turn must produce one request.
                    page.locator("#enquiryType").evaluate("e=>{e.form.requestSubmit();e.form.requestSubmit()}")
                else:
                    send.click()
                expect(page.locator("main")).to_contain_text("Your enquiry was received.")
                assert messages[-1]["enquiryType"]==kind and len(messages)==before+1
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            print(f"PASS {width}px: all 5 form types, backend readiness, public mailbox links, validation, rejection, fallback, retry, success and overflow.",flush=True)
            page.close()
        browser.close()
finally:
    process.terminate()
    try:
        process.wait(timeout=15)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()
