# tests/suites/test_ts006_checkout.py
import sys
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, get_toast_text, login_with_keypad, safe_click, wait_for

TS = "TS-006"

def run_case(tc, fn, pass_msg, fail_msg):
    driver = create_driver()
    try:
        fn(driver)
        status, actual = "Pass", pass_msg
    except Exception as e:
        status, actual = "Fail", f"{fail_msg} ({str(e).splitlines()[0]})"
    finally:
        driver.quit()
    update_report(TS, tc, actual, status, BASE_URL)
    print(f"{TS}/{tc} {status.upper()}: {actual}")

def tc_015(driver):
    # Student 7230490 has ₱1,000.00 balance; p7 (₱350.00) or p21 (₱180.00) succeeds with RFID
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    pid = "p21" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p21"]') else "p7"
    safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
    safe_click(driver, By.ID, "footer-action-btn")
    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="rfid"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.ID, "return-home-btn")
    conf = driver.find_element(By.ID, "screen-container").text
    assert "Order Confirmed!" in conf and "CTU-" in conf

def tc_016(driver):
    # Student 7230490 has ₱1,000.00 balance; add p3 (₱1,250.00) or p2 (₱890.00 x2 = ₱1,780.00) > ₱1,000.00
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p3"]'):
        safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p3"]')
    else:
        pid = "p2" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p2"]') else "p7"
        safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
        safe_click(driver, By.ID, "footer-action-btn")
        wait_for(driver, By.CSS_SELECTOR, ".co-qty-btn")
        for _ in range(4):
            if driver.find_elements(By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="plus"]'):
                safe_click(driver, By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="plus"]')
    if not driver.find_elements(By.CSS_SELECTOR, ".co-qty-btn"):
        safe_click(driver, By.ID, "footer-action-btn")
        wait_for(driver, By.CSS_SELECTOR, ".co-qty-btn")
    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="rfid"]')
    safe_click(driver, By.ID, "footer-action-btn")
    toast = get_toast_text(driver)
    assert "insufficient" in toast.lower(), f"Expected insufficient toast, got: {toast}"

def tc_017(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    pid = "p21" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p21"]') else "p7"
    safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
    safe_click(driver, By.ID, "footer-action-btn")
    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="ewallet"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.ID, "qr-modal")
    safe_click(driver, By.ID, "sim-scan-btn")
    wait_for(driver, By.ID, "return-home-btn")
    assert "Order Confirmed!" in driver.find_element(By.ID, "screen-container").text

def tc_018(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    pid = "p21" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p21"]') else "p7"
    safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
    safe_click(driver, By.ID, "footer-action-btn")
    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="cash"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.ID, "return-home-btn")
    assert "CTU-" in driver.find_element(By.ID, "screen-container").text

def tc_019(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    pid = "p21" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p21"]') else "p7"
    safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
    safe_click(driver, By.ID, "footer-action-btn")
    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="cash"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.ID, "return-home-btn")
    ref_txt = driver.find_element(By.ID, "screen-container").text
    assert "CTU-" in ref_txt
    safe_click(driver, By.ID, "return-home-btn")
    safe_click(driver, By.ID, "goto-rewards-btn")
    safe_click(driver, By.ID, "tab-orders")
    orders_txt = wait_for(driver, By.ID, "section-orders").text
    assert "Pending Cash Payment at Counter #1" in orders_txt

if __name__ == "__main__":
    run_case("TC-015", tc_015, f"Student {DEFAULT_STUDENT_ID} RFID payment succeeded and generated CTU-XXXXXXXX confirmation.", "RFID payment failed.")
    run_case("TC-016", tc_016, f"Student {DEFAULT_STUDENT_ID} (₱1,000.00 RFID balance) blocked over-balance checkout with toast.", "Insufficient balance was not caught.")
    run_case("TC-017", tc_017, f"Student {DEFAULT_STUDENT_ID} E-Wallet QR payment confirmed order.", "E-Wallet checkout failed.")
    run_case("TC-018", tc_018, f"Student {DEFAULT_STUDENT_ID} Campus Cash created order with CTU-XXXXXXXX reference.", "Campus Cash checkout failed.")
    run_case("TC-019", tc_019, f"Student {DEFAULT_STUDENT_ID} confirmation and Order History displayed reference and breakdown.", "Order history verification failed.")
