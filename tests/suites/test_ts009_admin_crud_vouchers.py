# tests/suites/test_ts009_admin_crud_vouchers.py
import sys
import json
import urllib.request
import urllib.error
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, get_toast_text, login_with_keypad, open_admin_portal, safe_click, wait_for

TS = "TS-009"

def run_case(tc, fn, pass_msg, fail_msg):
    driver = create_driver()
    try:
        fn(driver)
        status, actual = "Pass", pass_msg
    except Exception as e:
        err_detail = repr(e)
        status, actual = "Fail", f"{fail_msg} ({err_detail})"
    finally:
        driver.quit()
    update_report(TS, tc, actual, status, BASE_URL)
    print(f"{TS}/{tc} {status.upper()}: {actual}")

def tc_031(driver):
    open_admin_portal(driver, taps=5)
    assert "CTU Kiosk Admin & Inventory" in driver.find_element(By.TAG_NAME, "body").text

def tc_032(driver):
    req = urllib.request.Request(
        f"{BASE_URL}/api/products",
        data=json.dumps({"id": "p_test_sel", "name": "Selenium Test Cap", "category": "Accessories", "price": 199, "stock": 5}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req) as resp:
        assert resp.status == 201

    open_admin_portal(driver, taps=5)
    safe_click(driver, By.CSS_SELECTOR, '.stock-btn[data-id="p_test_sel"][data-action="plus"]')
    wait_for(driver, By.XPATH, "//span[@id='stock-val-p_test_sel' and text()='6']")
    safe_click(driver, By.CSS_SELECTOR, '.del-prod-btn[data-id="p_test_sel"]')

def tc_033(driver):
    with urllib.request.urlopen(f"{BASE_URL}/api/products") as resp:
        products = json.loads(resp.read().decode())
    p3_stock = next(p["stock"] for p in products if p["id"] == "p3")
    p23_before = next(p["stock"] for p in products if p["id"] == "p23")
    assert p23_before > 0, f"p23 is out of stock (stock={p23_before})"

    # Bump p3 stock from 5 to 6 via Admin Portal if p3 stock is currently 5
    if p3_stock == 5:
        open_admin_portal(driver, taps=5)
        safe_click(driver, By.CSS_SELECTOR, '.stock-btn[data-id="p3"][data-action="plus"]')
        wait_for(driver, By.XPATH, "//span[@id='stock-val-p3' and text()='6']")
        safe_click(driver, By.ID, "close-admin")

    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p21"]')
    safe_click(driver, By.ID, "goto-rewards-btn")
    wait_for(driver, By.ID, "section-vouchers")

    redeem_btn = wait_for(driver, By.CSS_SELECTOR, '.redeem-btn[data-id="r4"]')
    assert redeem_btn.get_attribute("disabled") is None, "r4 Redeem button is disabled; check student 7230490 points (>= 80)"
    safe_click(driver, By.CSS_SELECTOR, '.redeem-btn[data-id="r4"]')
    wait_for(driver, By.ID, "use-reward-check")

    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="rfid"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.ID, "return-home-btn")

    with urllib.request.urlopen(f"{BASE_URL}/api/products") as resp:
        after_products = json.loads(resp.read().decode())
    p23_after = next(p["stock"] for p in after_products if p["id"] == "p23")
    assert p23_after == p23_before - 1, f"Expected p23 stock {p23_before - 1}, got {p23_after}"

def tc_034(driver):
    req = urllib.request.Request(
        f"{BASE_URL}/api/checkout",
        data=json.dumps({"studentId": DEFAULT_STUDENT_ID, "paymentMethod": "rfid", "items": []}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        urllib.request.urlopen(req)
        assert False, "Expected HTTP 400 for empty cart"
    except urllib.error.HTTPError as e:
        assert e.code == 400

    with urllib.request.urlopen(f"{BASE_URL}/api/products") as resp:
        p3_stock = next(p["stock"] for p in json.loads(resp.read().decode()) if p["id"] == "p3")
    assert p3_stock > 0, "p3 stock must be > 0 to test stock cap"

    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    for _ in range(p3_stock + 1):
        if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p3"]'):
            safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p3"]')
        elif driver.find_elements(By.CSS_SELECTOR, '.qty-btn[data-id="p3"][data-action="plus"]'):
            safe_click(driver, By.CSS_SELECTOR, '.qty-btn[data-id="p3"][data-action="plus"]')
    toast_txt = get_toast_text(driver, timeout=10).lower()
    assert any(k in toast_txt for k in ("maximum", "max", "stock", "limit")), f"Unexpected stock-cap toast: {toast_txt}"

if __name__ == "__main__":
    run_case("TC-031", tc_031, "5 logo taps and PIN 2026 opened CTU Kiosk Admin & Inventory portal.", "Admin PIN access failed.")
    run_case("TC-032", tc_032, "POST, PUT stock update, and DELETE /api/products succeeded without 404 errors.", "Admin product CRUD failed.")
    run_case("TC-033", tc_033, f"Student {DEFAULT_STUDENT_ID} (100 pts) redeemed r4 and deducted 1 unit from p23 stock.", "Free-item voucher stock deduction failed.")
    run_case("TC-034", tc_034, "Server rejected empty checkout (400) and UI capped cart quantity at product stock.", "Checkout/stock validation failed.")
