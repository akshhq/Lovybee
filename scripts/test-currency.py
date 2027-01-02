"""Check local disconnected storefront using a synthetic Frankfurter response only."""
import importlib.util
from datetime import date, timezone, datetime
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

spec = importlib.util.spec_from_file_location("storefront", Path(__file__).with_name("test-storefront.py"))
storefront = importlib.util.module_from_spec(spec)
spec.loader.exec_module(storefront)

def main():
    with storefront.server_url() as base, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        for width in [320, 1366]:
            page = browser.new_page(viewport={"width":width,"height":900})
            requests = []
            fail = False
            def network(route):
                if route.request.url.startswith(base + "/"):
                    return route.continue_()
                if route.request.url.startswith("https://api.frankfurter.dev/v2/rates?"):
                    requests.append(route.request.url)
                    if fail:
                        return route.fulfill(status=503)
                    today = datetime.now(timezone.utc).date().isoformat()
                    return route.fulfill(json=[{"base":"INR","quote":"USD","rate":0.012,"date":today}])
                return route.abort()
            page.route("**/*", network)
            page.goto(base + "/shop/")
            choice=page.get_by_role("combobox",name="Display currency")
            expect(choice).to_have_value("INR")
            assert not requests
            choice.select_option("USD")
            expect(page.get_by_text("Approximate only",exact=False)).to_be_visible()
            assert len(requests)==1
            assert page.locator("main article").filter(has_text="USD").count()>0
            assert page.locator("main article").filter(has_text="₹").count()>0
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
            href=page.locator("main article").filter(has_text="USD").first.locator("h3 a")
            href.click()
            expect(page.get_by_role("combobox",name="Display currency")).to_have_value("USD")
            expect(page.locator("main").get_by_text("USD",exact=False).first).to_be_visible()
            page.get_by_role("combobox",name="Display currency").select_option("INR")
            expect(page.get_by_text("Prices and checkout in INR.")).to_be_visible()
            fail=True
            page.get_by_role("combobox",name="Display currency").select_option("EUR")
            expect(page.get_by_text("Rate unavailable; INR price retained.",exact=False)).to_be_visible()
            assert page.locator("main").get_by_text("₹",exact=False).count()>0
            page.close()
        browser.close()
    print("Mobile and desktop reference currency selection, navigation, INR retention and outage handling passed")

if __name__=="__main__":
    main()
