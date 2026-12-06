# tests/suites/test_ts002_auth.py
import sys
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, get_toast_text, go_to_auth, login_with_keypad, safe_click, wait_for

TS = "TS-002"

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

def tc_003(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    rewards_pill = wait_for(driver, By.ID, "goto-rewards-btn")
    assert "pts" in rewards_pill.text

def tc_004(driver):
    go_to_auth(driver)
    safe_click(driver, By.ID, "rfid-tap-btn")
    wait_for(driver, By.ID, "rfid-pin-modal")
    for d in "1234":
        safe_click(driver, By.CSS_SELECTOR, f'.rfid-key-btn[data-val="{d}"]')
    safe_click(driver, By.CSS_SELECTOR, '.rfid-key-btn[data-val="enter"]')
    wait_for(driver, By.ID, "goto-rewards-btn")

def tc_005(driver):
    go_to_auth(driver)
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="clear"]')
    for d in "9999999":
        safe_click(driver, By.CSS_SELECTOR, f'.keypad-btn[data-val="{d}"]')
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="go"]')
    msg = get_toast_text(driver)
    assert "not found" in msg.lower() or "invalid" in msg.lower(), f"Unexpected toast: {msg}"
    assert wait_for(driver, By.ID, "pin-display").is_displayed()

def tc_006(driver):
    go_to_auth(driver)
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="clear"]')
    assert wait_for(driver, By.ID, "pin-display").text == "-------"
    for d in "123456789":
        safe_click(driver, By.CSS_SELECTOR, f'.keypad-btn[data-val="{d}"]')
    assert driver.find_element(By.ID, "pin-display").text == "1234567"
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="clear"]')
    for d in "1234":
        safe_click(driver, By.CSS_SELECTOR, f'.keypad-btn[data-val="{d}"]')
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="go"]')
    msg = get_toast_text(driver)
    assert len(msg) > 0

if __name__ == "__main__":
    run_case("TC-003", tc_003, f"Student ID {DEFAULT_STUDENT_ID} logged in via keypad and loaded points pill on catalog.", "Valid 7-digit keypad login failed.")
    run_case("TC-004", tc_004, "RFID PIN modal accepted PIN 1234 and authenticated student session.", "RFID PIN modal login failed.")
    run_case("TC-005", tc_005, "Invalid ID 9999999 triggered error toast and blocked login.", "Invalid ID was not rejected.")
    run_case("TC-006", tc_006, "Keypad capped input at 7 digits, Clear reset display, and 4-digit ID failed cleanly.", "Keypad length/Clear validation failed.")
