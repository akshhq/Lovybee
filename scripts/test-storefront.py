"""Exercise the production Next server on loopback. Block or intercept external requests."""
from contextlib import contextmanager
from pathlib import Path
import os
import re
import socket
import subprocess
import sys
import time
from urllib.parse import urlsplit, parse_qs
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

OUT = Path(".next/lovybee-http").resolve()
REPORT = Path("private/redesign/browser-checks")
REPORT.mkdir(exist_ok=True, parents=True)
STAGE = "https://staging.example.test"


@contextmanager
def server_url():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = str(sock.getsockname()[1])
    base = "http://127.0.0.1:" + port
    process = subprocess.Popen(
        ["node", "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1"],
        env={**os.environ, "PORT": port, "NEXT_TELEMETRY_DISABLED": "1"})
    try:
        for _ in range(100):
            if process.poll() is not None:
                raise RuntimeError("Next.js stopped before readiness")
            try:
                with urlopen(base + "/api/health/", timeout=1) as response:
                    if response.status == 200:
                        break
            except OSError:
                time.sleep(.2)
        else:
            raise RuntimeError("Next.js readiness timed out")
        yield base
    finally:
        process.terminate()
        try:
            process.wait(timeout=15)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def fixture():
    lamp = dict(id=201, parent=0, sku="", slug="spiral-lamp", type="variable", name="Spiral lamp",
                is_password_protected=False, is_purchasable=True, is_in_stock=True,
                low_stock_remaining=5, prices=dict(price="49900", currency_code="INR", currency_minor_unit=2),
                images=[dict(src=STAGE+"/wp-content/uploads/lamp-blue-01.webp")],
                categories=[dict(slug="lifestyle"), dict(slug="lamps-lighting")],
                short_description="Spiral table lamp", variations=[
                    dict(id=n, attributes=[dict(name="Colour", value=c)]) for n,c in [(202,"Blue"),(203,"White")]])
    options = [dict(lamp, parent=201, id=n, type="variation", sku="TEST-"+c, name=c,
                    images=[dict(src=STAGE+"/wp-content/uploads/lamp-"+c.lower()+"-01.webp")])
               for n,c in [(202,"Blue"),(203,"White")]]
    lamp.update(average_rating="4.50",review_count=7)
    options[0].update(on_sale=True,prices=dict(lamp["prices"],regular_price="79900",sale_price="49900"))
    return lamp, options


def stage_test(page, base, width):
    lamp, options = fixture()
    handoffs = []
    state = {"fail": False,"empty":False,"cart":[],"coupon":"","paid":False,"prepared":False}
    token="synthetic.cart.token.123456789"
    def cart_body():
        subtotal=sum(int(next(v["prices"]["price"] for v in options if v["id"]==item["id"]))*item["quantity"] for item in state["cart"])
        return {"items":state["cart"],"needs_shipping":True,
                "totals":{"currency_code":"INR","currency_minor_unit":2,"total_price":str(subtotal+5000),
                          "total_shipping":"5000","total_tax":"0","total_discount":"0"},
                "shipping_rates":[{"package_id":0,"shipping_rates":[{"rate_id":"flat_rate:1","name":"Standard delivery","price":"5000","currency_code":"INR","currency_minor_unit":2,"selected":True}]}]}


    def intercept(route):
        url = urlsplit(route.request.url)
        if route.request.url.startswith(base+"/"):
            return route.continue_()
        if url.netloc=="checkout.razorpay.com" and url.path=="/v1/checkout.js":
            return route.fulfill(status=200,content_type="application/javascript",body="""window.Razorpay=class {constructor(o){this.o=o}on(){}open(){let d=document.createElement('dialog');d.innerHTML='<h2>Isolated payment popup</h2><button>Simulate unconfirmed payment</button>';document.body.append(d);d.showModal();d.querySelector('button').onclick=()=>{d.close();d.remove();this.o.handler({razorpay_payment_id:'pay_Synthetic123',razorpay_order_id:'order_Synthetic123',razorpay_signature:'a'.repeat(64)})}}};""")
        assert route.request.url.startswith(STAGE+"/")
        method=route.request.method
        if url.path.startswith("/wp-json/wc/store/v1/cart") or url.path=="/wp-json/wc/store/v1/checkout" or url.path.startswith("/wp-json/lovybee/v1/payment"):
            headers={"Access-Control-Allow-Origin":base,"Access-Control-Allow-Headers":"content-type,cart-token","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Expose-Headers":"Cart-Token","Cart-Token":token}
            if method=="OPTIONS":
                return route.fulfill(status=204,headers=headers)
            assert not route.request.headers.get("cookie")
            body=route.request.post_data_json if method=="POST" else {}
            if url.path=="/wp-json/lovybee/v1/payment-status":
                return route.fulfill(json={"available":True},headers=headers)
            if url.path.startswith("/wp-json/wc/store/v1/cart"):
                if url.path.endswith("/cart") and not route.request.headers.get("cart-token"):
                    state["cart"]=[]
                elif url.path.endswith("/add-item"):
                    assert body["id"] in [202,203] and body["quantity"]>0
                    state["cart"].append(body)
                elif url.path.endswith("/update-customer"):
                    assert body["shipping_address"]["postcode"]=="110001"
                elif url.path.endswith("/apply-coupon"):
                    state["coupon"]=body["code"]
                return route.fulfill(json=cart_body(),headers=headers)
            if url.path.endswith("/checkout"):
                assert body["expected_total"]==cart_body()["totals"]["total_price"]
                assert body["payment_method"]=="razorpay" and body["create_account"] is False
                handoffs.append(body["expected_total"])
                return route.fulfill(json={"order_id":14,"order_key":"wc_order_Synthetic123","customer_id":0,"payment_method":"razorpay","status":"pending"},headers=headers)
            assert body["order_id"]==14 and body["order_key"]=="wc_order_Synthetic123"
            if body["action"]=="prepare":
                state["prepared"]=True
                return route.fulfill(json={"key":"rzp_"+"test_"+"synthetic12345","provider_order":"order_Synthetic123","amount":int(handoffs[-1]),"currency":"INR"},headers=headers)
            if body["action"]=="verify":
                assert body["provider_order"]=="order_Synthetic123"
                return route.fulfill(json={"status":"pending"},headers=headers)
            return route.fulfill(json={"status":"captured" if state["paid"] else "pending","amount":int(handoffs[-1]),"currency":"INR"},headers=headers)

        if url.path=="/wp-json/lovybee/v1/contact":
            headers={"Access-Control-Allow-Origin":base,"Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST"}
            if route.request.method=="OPTIONS":
                return route.fulfill(status=204,headers=headers)
            assert route.request.method=="POST" and route.request.post_data_json["email"]=="visitor@example.test"
            assert not route.request.headers.get("cookie")
            return route.fulfill(status=503 if state["fail"] else 202,json={"accepted":not state["fail"]},headers=headers)
        assert route.request.method == "GET"
        if url.path.startswith("/wp-content/uploads/"):
            return route.fulfill(path=Path("public/images/catalogue")/Path(url.path).name)
        params = parse_qs(url.query)
        if url.path == "/checkout-link/":
            handoffs.append(params)
            return route.fulfill(status=204)
        if url.path=="/wp-json/lovybee/v1/shelves":
            return route.fulfill(json={"arrivals":[201],"best":[]},headers={"Access-Control-Allow-Origin":base})
        assert url.path.startswith("/wp-json/wc/store/v1/products")
        headers={"Access-Control-Allow-Origin":base}
        if state["fail"]:
            return route.fulfill(status=503,headers=headers)
        data = lamp if url.path.endswith("/201") else [lamp]
        if params.get("type")==["variation"]:
            data = [v for v in options if str(v["id"]) in params.get("include",["202","203"])]
        return route.fulfill(json=[] if state["empty"] else data,headers=headers)

    page.route(re.compile(r"^https?://(?!127\.0\.0\.1:"+str(urlsplit(base).port)+r"/)"),intercept)
    go = lambda path: page.goto(base+path,wait_until="domcontentloaded")
    button = lambda name: page.get_by_role("button",name=name,exact=True)
    state["empty"]=True
    go("/shop/")
    expect(button("Retry")).to_be_visible()
    expect(page.locator("main article")).to_have_count(19)
    expect(button("Buy now")).to_have_count(0)
    state["empty"]=False
    go("/")
    page.get_by_role("link",name="View All Arrivals").click()
    expect(page.locator("article")).to_have_count(1)
    go("/shop/")
    expect(button("Wishlist")).to_be_enabled()
    button("Price").click()
    page.get_by_label("Maximum ₹").fill("200")
    expect(page.locator("main article")).to_have_count(0)
    button("Done").click()
    button("Reset filters").click()
    button("Availability").click()
    page.get_by_label("In stock",exact=True).check()
    page.keyboard.press("Escape")
    expect(page.locator("main article")).to_have_count(1)
    expect(page.get_by_role("img",name="4.5 out of 5 from 7 reviews")).to_be_visible()
    expect(page.locator("article del")).to_contain_text("799.00")
    expect(page.locator("article")).to_contain_text("-37%")
    page.locator('article select').first.select_option("203")
    expect(page.locator("article del")).to_have_count(0)
    expect(page.locator("article")).not_to_contain_text("-37%")
    page.get_by_role("link",name="Choose options").click()
    expect(button("White")).to_have_attribute("aria-pressed","true")
    expect(page.locator('button[aria-label="Open the photo full screen"] img')).to_have_attribute("src",re.compile("white"))
    button("Save to wishlist").click()
    page.reload()
    expect(button("Remove from wishlist")).to_be_visible()
    button("Increase quantity").click()
    button("Add to cart").click()
    panel = page.locator("dialog[open]")
    expect(panel).to_contain_text("White")
    expect(panel).to_contain_text("998.00")
    page.screenshot(path=REPORT/f"{width}-cart-panel.jpg",quality=80)
    panel.get_by_role("button",name="Close",exact=True).click()
    button("Blue").click()
    button("Buy now").click()
    expect(page).to_have_url(base+"/checkout/?buy=1")
    expect(page.locator("main")).to_contain_text("Blue")
    assert not handoffs
    go("/cart/")
    expect(page.locator("main output")).to_have_text("2")
    expect(page.locator("main")).to_contain_text("White")
    expect(page.get_by_role("link",name="Proceed to checkout")).to_be_visible()
    button("Increase quantity").click()
    expect(page.locator("main")).to_contain_text("1,497.00")
    page.screenshot(path=REPORT/f"{width}-cart-filled.jpg",quality=80)
    button("Decrease quantity").click()
    page.get_by_role("link",name="Proceed to checkout").click()
    expect(button("Calculate delivery and total")).to_be_enabled()
    expect(page.locator("main")).to_contain_text("White")
    page.screenshot(path=REPORT/f"{width}-review.jpg",quality=80)
    for name,value in [("First name","Synthetic"),("Last name","Visitor"),("Email address","visitor@example.test"),("Mobile number","9876543210"),("Address","12 Fixture Street"),("City","New Delhi"),("PIN code","110001")]:
        page.get_by_label(name,exact=True).fill(value)
    page.get_by_label("State / Union Territory").select_option("DL")
    # Price mismatch must prevent the server checkout and refresh the reviewed price.
    options[1]["prices"]=dict(lamp["prices"],price="50000")
    button("Calculate delivery and total").click()
    expect(page.locator("main")).to_contain_text("1,000.00")
    assert not handoffs
    options[1]["is_in_stock"]=False
    button("Calculate delivery and total").click()
    expect(button("Retry cart")).to_be_visible()
    assert not handoffs
    options[1]["is_in_stock"]=True
    button("Retry cart").click()
    page.get_by_label("Coupon code (optional)").fill("TEST-10")
    button("Calculate delivery and total").click()
    expect(page.get_by_text("Total to pay (INR)")).to_be_visible()
    expect(page.locator("main")).to_contain_text("1,050.00")
    page.get_by_role("checkbox",name=re.compile("I agree")).check()
    page.get_by_role("button",name=re.compile("Pay .* with Razorpay")).click()
    expect(page.locator("dialog[open]")).to_contain_text("Isolated payment popup")
    expect(page).to_have_url(base+"/checkout/")
    assert state["prepared"] and state["coupon"]=="TEST-10" and handoffs==["105000"],handoffs
    button("Simulate unconfirmed payment").click()
    expect(page.locator("main")).to_contain_text("Payment is not yet confirmed")
    assert not page.get_by_role("heading",name="Payment confirmed").count()
    state["paid"]=True
    button("Check payment status").click()
    expect(page.get_by_role("heading",name="Payment confirmed")).to_be_visible()
    expect(page).to_have_url(base+"/checkout/")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    go("/cart/")
    expect(page.locator("main")).to_contain_text("cart is empty")
    go("/wishlist/")
    expect(page.locator("main")).to_contain_text("White")
    page.screenshot(path=REPORT/f"{width}-wishlist-filled.jpg",quality=80)
    button("Clear wishlist").click()
    button("Confirm clear wishlist").click()
    expect(page.locator("main")).to_contain_text("wishlist is empty")
    go("/product/?id=201&variant=999")
    expect(page.locator("main h1")).to_have_text("Option unavailable")
    go("/account/")
    expect(page.locator("main a[href$='/my-account/']")).to_have_attribute("href",STAGE+"/my-account/")
    state["fail"]=True
    go("/shop/")
    expect(button("Retry")).to_be_visible()
    state["fail"]=False
    button("Retry").click()
    expect(page.locator("article h3").first).to_contain_text("Spiral lamp")
    page.context.set_offline(True)
    expect(button("Retry")).to_be_visible()
    expect(page.locator("main article")).to_have_count(1)
    expect(page.locator("main article")).not_to_contain_text("499.00")
    expect(button("Buy now")).to_have_count(0)
    page.context.set_offline(False)
    expect(button("Retry")).not_to_be_visible()
    expect(page.locator("main article")).to_have_count(1)
    go("/contact/")
    expect(page.locator("#fullName")).to_be_visible()
    if page.get_by_text("Send message",exact=True).count():
        page.locator("#fullName").fill("Synthetic Visitor")
        page.locator("#email").fill("visitor@example.test")
        page.locator("#message").fill("A question about this lamp.")
        state["fail"]=True
        button("Send message").click()
        expect(page.locator("main")).to_contain_text("Delivery could not be confirmed")
        state["fail"]=False
        button("Send message").click()
        expect(page.locator("main")).to_contain_text("Your enquiry was received.")
    print(width,"intercepted checkout, price/stock changes, persisted cart and wishlist, account, retry passed",flush=True)



def local_test(page,base,width):
    page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else r.abort())
    button=lambda name:page.get_by_role("button",name=name,exact=True)
    page.goto(base+"/products/spiral-vase-3d-lamp-blue/")
    button("Increase quantity").click()
    button("Review order").click()
    expect(page.locator("main")).to_contain_text("Payment temporarily unavailable")
    expect(page.locator("main")).to_contain_text("998.00")
    assert not page.locator("main input").count()
    page.goto(base+"/account/")
    expect(page.locator("main")).to_contain_text("Sign-in is unavailable")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print(width,"isolated cart and account gate passed",flush=True)


def swipe(page,locator):
    locator.scroll_into_view_if_needed()
    box=locator.bounding_box()
    x,y=box["x"]+box["width"]*.68,box["y"]+box["height"]*.5
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x-box["width"]*.36,y,steps=8)
    page.mouse.up()


def check_home_design(page, width):
    # Compare rendered styles on the resting homepage, after fonts and images load.
    metrics = page.evaluate("""() => {
        const rect = el => el.getBoundingClientRect();
        const visible = [...document.body.querySelectorAll('*')].filter(el =>
            !el.closest('svg') && rect(el).width > 1 && el.checkVisibility({checkOpacity:true}));
        const text = visible.filter(el => [...el.childNodes].some(n =>
            n.nodeType === Node.TEXT_NODE && n.textContent.trim()));
        const buttons = visible.filter(el => el.tagName === 'BUTTON');
        const distinct = (items, ...props) => new Set(items.map(el =>
            props.map(prop => getComputedStyle(el)[prop]).join('|'))).size;
        const hero = document.querySelector('section[aria-label="LovyBee collections"] a[href="/shop/"]');
        const actions = [...document.querySelectorAll('section[aria-labelledby="featured"] article .btn')];
        const cards = [...document.querySelectorAll('section[aria-labelledby="collections"] a')];
        const wordmark = document.querySelector('footer p[aria-hidden="true"]');
        return {
            buttons: distinct(buttons, 'backgroundColor','color','fontSize','fontWeight','borderRadius','borderWidth'),
            sizes: distinct(text.filter(el => el !== wordmark), 'fontSize'),
            colors: distinct(text, 'color'), radii: distinct(visible, 'borderRadius'),
            hero: rect(hero).width, height: rect(hero).height,
            cards: actions.map(el => rect(el).width),
            fills: distinct([hero, ...actions], 'backgroundColor'),
            headings: cards.map(el => rect(el.querySelector('h3')).top),
            links: cards.map(el => rect(el.querySelector('span')).top),
            wordmark: rect(wordmark).width ? parseFloat(getComputedStyle(wordmark).fontSize) : 0
        };
    }""")
    for key, limit in [('buttons', 5), ('sizes', 10), ('colors', 12), ('radii', 6)]:
        assert metrics[key] <= limit, (width, key, metrics)
    assert metrics['height'] >= 44 and metrics['fills'] == 1 and metrics['cards'], metrics
    if width > 880:
        assert metrics['hero'] > max(metrics['cards']), metrics
        for positions in (metrics['headings'], metrics['links']):
            assert len(positions) == 2 and abs(positions[0] - positions[1]) < 1, metrics
    if width >= 768:
        assert abs(metrics['wordmark'] - min(width * 0.12, 160)) < 1, metrics


def release_test(page,base,width):
    issues=[]
    links=set()
    external=set()
    broken=set()
    def intercept(route):
        if route.request.url.startswith(base+"/"):
            return route.continue_()
        broken.add("unexpected external request "+urlsplit(route.request.url).netloc)
        return route.abort()
    page.route(re.compile(r"^https?://(?!127\.0\.0\.1:"+str(urlsplit(base).port)+r"/)"),intercept)
    page.on("response",lambda r:broken.add(urlsplit(r.url).path) if r.status>=400 else None)
    button=lambda name: page.get_by_role("button",name=name,exact=True)
    def go(path):
        response=page.goto(base+path,wait_until="domcontentloaded")
        assert response.ok,path
        expect(page.get_by_title("Wishlist",exact=True)).to_be_enabled()
    def check_view(path):
        page.evaluate("""async () => {await document.fonts.ready; await Promise.all([...document.images].map(async i=>{
          i.loading='eager';await i.decode();
        }))}""")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),("overflow",path,width)
        for url in page.locator("a[href]").evaluate_all("els=>els.map(e=>e.href)"):
            u=urlsplit(url)
            if url.startswith(base+"/"):
                links.add(u.path)
                file=OUT/u.path.lstrip("/")
                assert (file/"index.html").exists() or file.is_file() or (Path("public")/u.path.lstrip("/")).is_file(),(path,u.path)
                if u.fragment:
                    assert page.locator('[id="'+u.fragment+'"]').count(),(path,u.fragment)
            else:
                external.add(url)
                assert (u.scheme=="mailto" and u.path in ["support@lovybee.com","orders@lovybee.com","hello@lovybee.com"]) or (u.scheme=="https" and (u.hostname=="www.instagram.com" or url in ["https://aksh.is-a.dev/akshhq.html","https://www.amazon.in/","https://www.flipkart.com/"])),url
        content=page.locator("body").inner_text()
        assert not re.search(r"\b(demo|preview|LBHS1|LBGNSH|Sample Customer|Test store)\b",content,re.I),path
        assert "enquiry bag" not in content.lower()
        assert not page.get_by_role("button",name=re.compile("Pay .* with Razorpay")).count()
    routes=sorted("/"+f.parent.relative_to(OUT).as_posix().strip(".")+"/" for f in OUT.rglob("index.html"))
    routes=[("/" if p=="//" else p) for p in routes if not p.startswith("/_not-found/")]
    assert len([p for p in routes if p.startswith("/products/")])==19
    scanned=0
    for path in routes:
        go(path)
        check_view(path)
        if path == "/":
            check_home_design(page, width)
        if path == "/shop/":
            expect(page.get_by_role("group", name="Marketplace websites")).to_have_count(0)
            fills = page.locator("main article .btn").evaluate_all("els=>els.map(e=>getComputedStyle(e).backgroundColor)")
            assert len(fills)==19 and len(set(fills))==1, (path,width,fills)
            assert page.locator("main article h3 a").evaluate_all("els=>els.every(e=>e.offsetHeight>=44)")
        if path.startswith("/category/"):
            expect(page.locator("main article h3 a").first).to_be_visible()
            expect(page.locator('main > div > a[href*="subcategory="]')).to_have_attribute("href",re.compile("subcategory="+path.split("/")[2]+"$"))
        if path in ["/about/", "/contact/"]:
            summaries=page.locator("main summary")
            assert summaries.count() and summaries.evaluate_all("els=>els.every(e=>e.offsetHeight>=44)")
            summaries.first.click()
            assert summaries.first.evaluate("s=>s.parentElement.open")
            summaries.first.click()
        if path == "/account/":
            assert page.locator('main a[href="/wishlist/"], main a[href="/cart/"]').evaluate_all(
                "els=>els.length===2 && els.every(e=>e.offsetHeight>=44)")
        if path in ["/terms/", "/privacy-policy/", "/shipping-returns/"]:
            expect(page.locator('nav[aria-label="Related policies and support"] a')).to_have_count(3)
        if path.startswith("/products/"):
            group=page.get_by_role("group", name="Marketplace websites")
            expect(group).to_have_count(1)
            a=group.get_by_role("link",name="Amazon (opens in a new tab)",exact=True)
            f=group.get_by_role("link",name="Flipkart (opens in a new tab)",exact=True)
            expect(a).to_have_attribute("href","https://www.amazon.in/")
            expect(f).to_have_attribute("href","https://www.flipkart.com/")
            for link in [a,f]:
                expect(link).to_have_attribute("target","_blank")
                expect(link).to_have_attribute("rel","noopener noreferrer")
                assert link.locator("img").evaluate("img=>img.complete && img.naturalWidth>0")
            dims=[link.bounding_box() for link in [a,f]]
            assert abs(dims[0]["width"]-dims[1]["width"])<1.1 and dims[0]["height"]==dims[1]["height"] and dims[0]["y"]==dims[1]["y"],(path,width,dims)
            direct=page.get_by_role("button",name="Review order",exact=True)
            if direct.count():
                assert dims[0]["y"]+dims[0]["height"]<=direct.bounding_box()["y"],(path,width)
            assert page.locator('main nav[aria-label="Breadcrumb"] a').evaluate_all(
                "els=>els.length && els.every(e=>e.offsetHeight>=44)")
            expect(page.locator('button[aria-label="Open the photo full screen"] img')).to_have_attribute("src",re.compile("-01.webp"))
            assert not page.get_by_text("View 360°",exact=True).count()
        if path in ["/","/shop/","/lifestyle/","/skin-care-beauty/collection/","/category/acne-patches/","/products/spiral-vase-3d-lamp-blue/"]:
            page.screenshot(path=REPORT/(str(width)+"-"+(path.strip("/").replace("/","-") or "home")+".jpg"),quality=78)
        if not path.startswith("/products/") or path in ["/products/spiral-vase-3d-lamp-blue/","/products/korean-nails-butterfly/"]:
            page.evaluate("async()=>{await Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished.catch(()=>{}))) }")
            page.add_script_tag(path="node_modules/axe-core/axe.min.js")
            result=page.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target[0]).slice(0,2)])""")
            scanned+=1
            if result: issues.append([path,result])
    go("/")
    print_card=page.locator('section[aria-labelledby="custom"]')
    expect(print_card.locator("img")).to_have_attribute("src","/images/catalogue/lamp-white-02.webp")
    expect(print_card.locator("a")).to_have_attribute("href","/contact/?type=custom")
    if width<768:
        footer=page.locator("footer")
        for summary in footer.locator("summary").all():
            summary.focus()
            if not summary.evaluate("s=>s.parentElement.open"):
                page.keyboard.press("Enter")
            assert summary.evaluate("s=>s.parentElement.open")
        expect(footer.get_by_role("link",name="Terms of Use",exact=True).first).to_be_visible()
        button("Back to top").click()
        expect(page.locator("#storefront-home")).to_be_focused()
        page.wait_for_function("window.scrollY<2")
    button("Next slide").click()
    expect(page.locator('button[aria-current=true][aria-label^="Show slide"]')).to_have_attribute("aria-label",re.compile("slide 2"))
    page.keyboard.press("ArrowLeft")
    expect(page.locator('button[aria-current=true][aria-label^="Show slide"]')).to_have_attribute("aria-label",re.compile("slide 1"))
    if width<1000:
        touch=page.context.new_cdp_session(page)
        hero=page.locator('section[aria-label="LovyBee collections"]').bounding_box()
        def drag(dx,dy):
            for step in range(9):
                point={"x":width*.76+dx*step/8,"y":hero["y"]+hero["height"]*.7+dy*step/8}
                touch.send("Input.dispatchTouchEvent",{"type":"touchMove" if step else "touchStart","touchPoints":[point]})
                page.wait_for_timeout(20)
            touch.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        drag(-width*.45,0)
        expect(page.locator('button[aria-current=true][aria-label^="Show slide"]')).to_have_attribute("aria-label",re.compile("slide 2"))
        drag(0,-110)
        page.wait_for_function("window.scrollY > 20")
        touch.detach()
        page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
        button("Open menu").click()
        expect(page.locator("#mobile-menu")).to_be_visible()
        assert page.locator("#mobile-menu a[href*='keychains']").count()==0
        page.keyboard.press("Escape")
        expect(page.locator("#mobile-menu")).not_to_be_visible()
    else:
        nav=page.locator("nav[aria-label=Main]")
        expect(nav.locator("button")).to_have_count(0)
        for name,count,path in [("Lifestyle",4,"/lifestyle/"),("Skin Care & Beauty",2,"/skin-care-beauty/")]:
            trigger=nav.get_by_role("link",name=name,exact=True)
            trigger.hover()
            menu_links=nav.locator("ul:visible a")
            expect(menu_links).to_have_count(count)
            menu_links.first.hover()
            expect(trigger).to_have_attribute("aria-expanded","true")
            page.mouse.move(0,0)
            expect(menu_links).to_have_count(0)
            trigger.focus()
            expect(menu_links).to_have_count(count)
            page.keyboard.press("ArrowDown")
            expect(menu_links.first).to_be_focused()
            page.keyboard.press("Escape")
            expect(trigger).to_be_focused()
            expect(menu_links).to_have_count(0)
            trigger.locator("svg").click()
            expect(page).to_have_url(base+path)
            go("/")
    expect(page.locator("#featured")).to_have_text("Curated Picks")
    expect(page.locator("#featured + a")).to_have_text("All Products")
    go("/")  # Start after the swipe and menu checks on a fresh page.
    layout = "() => [document.querySelector('header').offsetHeight, document.querySelector('main').offsetTop, scrollY]"
    initial = page.evaluate(layout)
    button("Open search").click()
    expect(page.locator("#nav-search-input")).to_be_focused()
    assert page.evaluate(layout) == initial, (initial,page.evaluate(layout))
    page.keyboard.press("Escape")
    expect(page.locator("#site-search")).not_to_be_visible()
    expect(button("Open search")).to_be_focused()
    assert page.evaluate(layout) == initial, (initial,page.evaluate(layout))
    go("/shop/")
    button("Open search").click()
    page.locator("#nav-search-input").fill("lamp")
    button("Find products").click()
    expect(page.locator("#catalog-search")).to_have_value("lamp")
    expect(page.locator("#collection-results article")).to_have_count(3)
    go("/")
    expect(page.locator("#types")).to_have_text("Shop by Category")
    expect(page.locator("section[aria-labelledby=types] nav")).to_have_count(1)
    expect(page.locator("section[aria-labelledby=types] h3")).to_have_count(0)
    expect(page.locator("main a[data-type] svg")).to_have_count(6)
    expect(page.get_by_text("Love your skin. Be your best",exact=True).first).to_be_visible()
    shortcuts=page.locator('main a[href*="subcategory="]').evaluate_all("els=>els.map(e=>e.getAttribute('href'))")
    assert len(shortcuts)==6,shortcuts
    for url in shortcuts:
        go(url)
        target=parse_qs(urlsplit(url).query)["subcategory"][0]
        count={"home-decor":2,"idols":4,"lamps-lighting":3,"gaming-accessories":3,"acne-patches":2,"korean-nails":5}[target]
        expect(page.locator("#collection-results article")).to_have_count(count)
        button("Category").click()
        button("All").click()
        expect(page.locator("#collection-results article")).to_have_count(12 if "lifestyle" in url else 7)
    go("/lifestyle/collection/?subcategory=home-decor&group=idols")
    expect(page.locator("#collection-results article")).to_have_count(4)
    go("/lifestyle/collection/")
    button("Colour").click()
    button("Blue").click()
    expect(page.locator("main article")).to_have_count(1)
    button("Reset filters").click()
    search_toggle = page.locator('button[aria-controls="catalog-search"]')
    before = search_toggle.bounding_box()
    search_toggle.click()
    expect(page.locator("#catalog-search")).to_be_focused()
    search_toggle.evaluate("el => Promise.all(el.closest('[role=search]').getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})))")
    after = search_toggle.bounding_box()
    assert all(abs(before[k]-after[k])<1 for k in ("x","y","width","height")), (before,after)
    page.locator('main input[type=search]').fill("Play Station 5")
    expect(page.locator("#collection-results article")).to_have_count(1)
    page.locator("main input[type=search]").fill("")
    page.keyboard.press("Escape")
    expect(button("Search this collection")).to_be_focused()
    expect(page.locator("#catalog-search")).not_to_be_visible()
    page.locator("#catalog-sort").select_option("name-desc")
    page.reload()
    expect(page.locator("#catalog-sort")).to_have_value("name-desc")
    expect(page.locator("#collection-results article")).to_have_count(12)
    expect(page.locator("#collection-results article h3").first).to_contain_text("Spiral")
    go("/shop/")
    button("Search this collection").click()
    for term,n in [("ps",3),("ps5",1),("nothing-here",0),("nails",5)]:
        page.get_by_role("searchbox",name="Search products",exact=True).fill(term)
        expect(page.locator("main article")).to_have_count(n)
    page.reload()
    expect(page.locator("#catalog-search")).to_have_value("nails")
    button("Clear and close search").click()
    expect(page.locator("main article")).to_have_count(19)
    button("Price").click()
    page.get_by_label("Minimum ₹").fill("400")
    page.get_by_label("Maximum ₹").fill("500")
    page.keyboard.press("Escape")
    expect(page.locator("main article")).not_to_have_count(0)
    expect(page.locator("main")).not_to_contain_text("Price on enquiry")
    button("Reset filters").click()
    page.locator("#catalog-sort").select_option("price-desc")
    expect(page.locator("main article").last).to_contain_text("Price on enquiry")
    for category in ["lifestyle","skin-care-beauty"]:
        go("/"+category+"/")
        expect(page.locator("main [role=search], #catalog-search, #catalog-sort")).to_have_count(0)
        expect(button("Category")).to_have_count(0)
        expect(page.locator("main article[data-category='"+category+"']")).to_have_count(4)
        expect(page.locator("#"+category+"-picks")).to_have_text("Curated Picks")
        name=page.locator("main h2").first.inner_text()
        button("Next product").click()
        expect(page.locator("main h2").first).not_to_have_text(name)
        page.keyboard.press("ArrowLeft")
        expect(page.locator("main h2").first).to_have_text(name)
        swipe(page,page.locator("main [data-dragging]"))
        expect(page.locator("main h2").first).not_to_have_text(name)
        page.get_by_role("link",name="View Full Collection").click()
        expect(page).to_have_url(base+"/"+category+"/collection/")
        expect(page.locator("main article")).to_have_count(12 if category=="lifestyle" else 7)
        expect(button("Category")).to_be_visible()
        expect(page.locator("#catalog-sort")).to_be_visible()
        button("Search this collection").click()
        term,n=("ps5",1) if category=="lifestyle" else ("nails",5)
        page.get_by_role("searchbox",name="Search products",exact=True).fill(term)
        expect(page.locator("main [role=search]")).to_contain_text(str(n)+" product")
        expect(page.locator("main article")).to_have_count(n)
        expect(page.locator("#catalog-search")).to_have_value(term)
    go("/products/spiral-vase-3d-lamp-blue/")
    button("Next photo").click()
    expect(button("Photo 2")).to_have_attribute("aria-current","true")
    button("Previous photo").click()
    expect(button("Photo 1")).to_have_attribute("aria-current","true")
    swipe(page,button("Open the photo full screen"))
    expect(button("Photo 2")).to_have_attribute("aria-current","true")
    button("Photo 1").click()
    button("Photo 2").click()
    expect(button("Photo 2")).to_have_attribute("aria-current","true")
    page.keyboard.press("ArrowLeft")
    expect(button("Photo 1")).to_have_attribute("aria-current","true")
    button("Open the photo full screen").click()
    expect(page.locator("dialog[open]")).to_be_visible()
    page.keyboard.press("Escape")
    page.locator("main").get_by_role("link",name="White",exact=True).click()
    expect(page.locator("h1")).to_contain_text("White")
    expect(page.locator("main")).to_contain_text("Price on enquiry")
    button("Save to wishlist").click()
    page.reload()
    expect(button("Remove from wishlist")).to_be_visible()
    go("/wishlist/")
    expect(page.locator("main")).to_contain_text("White")
    other=page.context.new_page()
    other.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else r.abort())
    other.goto(base+"/wishlist/")
    expect(other.locator("main")).to_contain_text("White")
    expect(button("Add to cart")).to_have_count(0)
    button("Remove").click()
    expect(other.locator("main")).to_contain_text("wishlist is empty")
    other.close()
    go("/products/spiral-vase-3d-lamp-blue/")
    button("Save to wishlist").click()
    go("/wishlist/")
    move=button("Move to cart")
    expect(move).to_be_visible()
    assert move.evaluate("e=>e.offsetHeight>=44 && e.offsetWidth>=110")
    if width<=390:
        assert page.locator("main article").first.bounding_box()["width"]>=width*0.7
    move.click()
    expect(page.locator("dialog[open]")).to_contain_text("499.00")
    page.keyboard.press("Escape")
    expect(page.locator("main")).to_contain_text("wishlist is empty")
    go("/cart/")
    button("Remove").click()
    expect(page.locator("main")).to_contain_text("cart is empty")
    go("/products/spiral-vase-3d-lamp-blue/")
    button("Add to cart").click()
    panel=page.locator("dialog[open]")
    expect(panel).to_contain_text("499.00")
    expect(panel).to_contain_text("Payment is currently unavailable")
    assert panel.locator("button").evaluate_all("els=>els.every(e=>e.offsetHeight>=44)")
    page.keyboard.press("Escape")
    go("/cart/")
    button("Increase quantity").click()
    expect(page.locator("main output")).to_have_text("2")
    expect(page.locator("main")).to_contain_text("998.00")
    page.get_by_role("link",name="Review order").click()
    expect(page.locator("main")).to_contain_text("Payment temporarily unavailable")
    expect(page.locator("main")).to_contain_text("998.00")
    expect(page.locator("main input")).to_have_count(0)
    go("/products/spiral-vase-3d-lamp-blue/")
    button("Review order").click()
    expect(page.locator("main")).to_contain_text("Qty 1")
    go("/cart/")
    expect(page.locator("main output")).to_have_text("2")
    button("Clear cart").click()
    button("Confirm clear cart").click()
    expect(page.locator("main")).to_contain_text("cart is empty")
    go("/contact/?type=custom")
    expect(page.locator("#enquiryType")).to_have_value("Custom 3D Creation")
    button("Prepare message").click()
    expect(page.locator("#fullName")).to_have_attribute("aria-invalid","true")
    expect(page.locator("#fullName")).to_be_focused()
    page.locator("#fullName").fill("Synthetic Visitor")
    page.locator("#message").fill("Desk lamp design request")
    page.get_by_label("Quantity",exact=True).fill("2")
    phone = page.get_by_label("Phone number (WhatsApp)", exact=True)
    button("Prepare message").click()
    expect(page.locator("#email-error")).to_have_text("Email is required.")
    expect(page.locator("#email")).to_be_focused()
    expect(phone).to_have_attribute("aria-invalid", "false")
    phone.fill("123")
    button("Prepare message").click()
    expect(page.locator("#phone-error")).to_be_visible()
    phone.fill("+1 202 555 0142")
    button("Prepare message").click()
    expect(page.locator("#email-error")).to_have_text("Email is required.")
    expect(page.locator("textarea[readonly]")).to_have_count(0)
    page.locator("#email").fill("visitor@example.test")
    quantity=page.get_by_label("Quantity",exact=True)
    quantity.fill("0")
    button("Prepare message").click()
    expect(quantity).to_be_focused()
    expect(quantity).to_have_attribute("aria-invalid","true")
    quantity.fill("2")
    button("Prepare message").click()
    expect(page.locator("textarea[readonly]")).to_be_focused()
    expect(page.locator("textarea[readonly]")).to_have_value(re.compile("202 555 0142"))
    phone.fill("")
    button("Prepare message").click()
    expect(page.locator("textarea[readonly]")).to_have_value(re.compile("Quantity.*2"))
    assert not broken,broken
    print(width,len(routes),"routes,",len(links),"unique internal paths,",external,scanned,"axe scans, issues:",issues,flush=True)
    assert not issues,issues


def main():
    expect.set_options(timeout=20000)
    mode=sys.argv[1]
    assert mode in ("release","staging","local")
    with server_url() as base, sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome",headless=True)
        widths=[320,390,430,768,1024,1366,1440]
        if len(sys.argv)>2:
            requested=[int(n) for n in sys.argv[2:]]
            assert requested and set(requested).issubset(widths)
            widths=requested
        for width in widths:
            context=browser.new_context(viewport={"width":width,"height":900},has_touch=width<1000,
                                  reduced_motion="reduce" if width==768 else "no-preference")
            page=context.new_page()
            page.set_default_timeout(25000)
            errors=[]
            if mode=="release":
                page.on("console",lambda msg:errors.append(msg.text[:180]) if msg.type=="error" else None)
            page.on("requestfailed",lambda r:print(r.failure,r.url) if r.resource_type=="script" and r.failure!="net::ERR_ABORTED" else None)
            page.on("pageerror",lambda e:errors.append(str(e)))
            try:
                {"staging":stage_test,"local":local_test,"release":release_test}[mode](page,base,width)
                assert not errors,errors
            except Exception:
                page.screenshot(path=REPORT/f"{mode}-{width}-issue.png")
                print(page.url,page.locator("main").inner_text()[:500],errors)
                raise
            finally:
                context.close()
        browser.close()


if __name__ == "__main__":
    main()
