from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel="chromium")
    page = browser.new_page()
    page.set_default_timeout(120000)
    page = browser.new_page()
    
    console_errors = []
    page.on("console", lambda msg: console_errors.append(f"[{msg.type}] {msg.text}"))
    page.on("pageerror", lambda err: console_errors.append(f"[pageerror] {err}"))
    
    page.goto('http://localhost:3000/login', wait_until='networkidle', timeout=120000)
    page.wait_for_timeout(2000)
    
    print("=== CONSOLE OUTPUT ===")
    for err in console_errors:
        print(err)
    
    # Check for specific hydration errors
    hydration_errors = [e for e in console_errors if 'hydration' in e.lower() or 'mismatch' in e.lower()]
    if hydration_errors:
        print("\n=== HYDRATION ERRORS FOUND ===")
        for e in hydration_errors:
            print(e)
    else:
        print("\n=== NO HYDRATION ERRORS ===")
    
    browser.close()