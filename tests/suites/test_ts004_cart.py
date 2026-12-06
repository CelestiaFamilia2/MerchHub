# tests/suites/test_ts004_cart.py
import sys
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, login_with_keypad, safe_click, wait_for

TS = "TS-004"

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

def tc_009(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    # Use p2 (CTU Heavyweight Fleece Hoodie, ₱890.00) directly as requested
    safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p2"]')
    footer_txt = wait_for(driver, By.ID, "footer-cart-info").text
    assert "1 Item" in footer_txt or "1 item" in footer_txt
    assert "890.00" in footer_txt

def tc_010(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p2"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.CSS_SELECTOR, ".co-qty-btn")
    safe_click(driver, By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="plus"]')
    safe_click(driver, By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="plus"]')
    assert "2670.00" in wait_for(driver, By.ID, "screen-container").text
    safe_click(driver, By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="minus"]')
    assert "1780.00" in wait_for(driver, By.ID, "screen-container").text

def tc_011(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p2"]')
    safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p3"]')
    safe_click(driver, By.ID, "footer-action-btn")
    wait_for(driver, By.CSS_SELECTOR, ".co-qty-btn")
    safe_click(driver, By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="minus"]')
    safe_click(driver, By.CSS_SELECTOR, '.co-qty-btn[data-idx="0"][data-action="minus"]')
    assert "Your bag is empty." in wait_for(driver, By.ID, "screen-container").text
    assert driver.find_element(By.ID, "footer-action-btn").get_attribute("disabled") is not None

if __name__ == "__main__":
    run_case("TC-009", tc_009, f"Logged in as {DEFAULT_STUDENT_ID}; adding p2 updated cart count and total.", "Add to cart failed.")
    run_case("TC-010", tc_010, f"Logged in as {DEFAULT_STUDENT_ID}; +/- quantity buttons updated subtotal and total accurately.", "Cart quantity math failed.")
    run_case("TC-011", tc_011, f"Logged in as {DEFAULT_STUDENT_ID}; removing items showed empty bag and disabled Pay Now.", "Empty cart state failed.")
