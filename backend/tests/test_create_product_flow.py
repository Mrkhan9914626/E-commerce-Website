"""Playwright script to test product creation in admin panel."""
from playwright.sync_api import sync_playwright
import os, tempfile

BASE_URL = "http://localhost:5173"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()

    # Capture console errors
    page.on("console", lambda msg: print(f"[BROWSER] [{msg.type}] {msg.text}"))
    page.on("pageerror", lambda err: print(f"[PAGE ERROR] {err}"))

    # 1. Go to admin login
    print(">>> Navigating to /admin/login...")
    page.goto(f"{BASE_URL}/admin/login", wait_until="networkidle")
    page.wait_for_timeout(1000)

    # 2. Fill login form
    print(">>> Logging in...")
    page.fill('input[type="text"]', "admin")
    page.fill('input[type="password"]', "alnoor-admin-2026")
    page.click('button[type="submit"]')
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(2000)
    print(f">>> After login URL: {page.url}")

    # 3. Navigate to Product Management
    print(">>> Looking for Product Management...")
    product_mgmt = page.locator('a[href*="product"], a:has-text("Product")').first
    if (await product_mgmt.count()) == 0:
        # try finding in sidebar
        sidebar_links = page.locator("nav a, aside a, .admin-sidebar a, .sidebar a").all()
        print(f">>> Sidebar links ({len(sidebar_links)}):")
        for link in sidebar_links:
            print(f"    '{link.text_content()}' -> href='{link.get_attribute('href')}'")

    page.screenshot(path="/tmp/admin_dashboard.png", full_page=True)
    print(">>> Dashboard screenshot saved")

    if await page.locator('a[href*="product"]').count() > 0:
        print(">>> Clicking product management link...")
        await page.locator('a[href*="product"]').first.click()
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(2000)
        print(f">>> URL after click: {page.url}")

    # 4. Click Add Product button
    print(">>> Looking for Add Product button...")
    add_btn = page.locator('button:has-text("Add"), a:has-text("Add")')
    if (await add_btn.count()) == 0:
        print(">>> 'Add' not found, trying '+'")
        add_btn = page.locator('button:has-text("+")')

    print(f">>> Add buttons: {add_btn.count()}")
    if await add_btn.count() > 0:
        await add_btn.first.click()
        page.wait_for_timeout(1000)
        page.screenshot(path="/tmp/add_product_form.png", full_page=True)
        print(">>> Form screenshot saved")

    # 5. Fill the form
    print(">>> Filling product form...")
    inputs = page.locator('input:not([type="file"]):not([type="number"])')
    print(f">>> Text inputs: {await inputs.count()}")
    for i in range(await inputs.count()):
        inp = inputs.nth(i)
        print(f"    Input {i}: placeholder='{await inp.get_attribute('placeholder') or ''}'")

    # Fill name (first text input)
    name_input = page.locator('input:not([type="file"])').first
    await name_input.fill("Test Perfume Oud")

    # Fill description
    desc = page.locator("textarea")
    if (await desc.count()) > 0:
        await desc.fill("A premium Arabic oud perfume")

    # Fill stock
    stock_input = page.locator('input[type="number"]').first
    if (await stock_input.count()) > 0:
        await stock_input.fill("100")

    # Set variant price
    price_input = page.locator('input[placeholder*="Price"]').first
    if (await price_input.count()) > 0:
        await price_input.fill("2500")

    # Submit form
    print(">>> Submitting form...")
    submit_btn = page.locator('button[type="submit"], button:has-text("Create")')
    print(f">>> Submit buttons: {await submit_btn.count()}")
    if await submit_btn.count() > 0:
        await submit_btn.first.click()
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(3000)
        page.screenshot(path="/tmp/after_create.png", full_page=True)
        print(">>> After create screenshot saved")

        # Check result
        body_text = page.locator("body").text_content()
        if "Test Perfume Oud" in (await body_text):
            print("✅ SUCCESS: Product 'Test Perfume Oud' appeared in the list!")
        else:
            print("❌ Product may not have been created. Checking page content...")
            print(f">>> Body text preview: {(await body_text)[:500]}")

            # Check for error messages
            errors = page.locator('[class*="error"], [class*="alert"], [role="alert"]')
            if await errors.count() > 0:
                for err in await errors.all():
                    print(f">>> Error: '{await err.text_content()}'")

            # Check the network response
            print(">>> Also checking API directly...")
    else:
        print(">>> No submit button found")

    # Also test API directly
    print("\n>>> Testing API directly with form data...")
    import requests
    # Login first
    sess = requests.Session()
    login_resp = sess.post("http://localhost:8000/api/admin/login", json={
        "username": "admin", "password": "alnoor-admin-2026"
    })
    print(f">>> Login status: {login_resp.status_code}")

    # Create product without image
    form_data = {
        "name": "API Test Perfume",
        "description": "Created via direct API test",
        "stock_quantity": "50",
        "variants": json.dumps([{"size_ml": 50, "price_pkr": 3500}]),
    }
    create_resp = sess.post("http://localhost:8000/api/admin/products", data=form_data)
    print(f">>> Create via API status: {create_resp.status_code}")
    print(f">>> Response: {create_resp.text[:500]}")

    browser.close()
    print("\n>>> Done")
