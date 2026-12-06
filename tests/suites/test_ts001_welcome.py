# tests/suites/test_ts001_welcome.py
import sys
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, go_to_auth, login_as_guest, login_with_keypad, wait_for

TS = "TS-001"

def run_case(tc, fn, pass_msg, fail_msg):
    driver = create_driver()
    try:
        fn(driver)
        status, actual = "Pass", pass_msg
    except Exception as e:
        status, actual = "Fail", f"{fail_msg} ({e})"
    finally:
        driver.quit()
    update_report(TS, tc, actual, status, BASE_URL)
    print(f"{TS}/{tc} {status.upper()}: {actual}")

def tc_001(driver):
    driver.get(BASE_URL)
    wait_for(driver, By.ID, "welcome-start-btn")
    assert driver.find_element(By.ID, "lang-btn").is_displayed()
    go_to_auth(driver)
    assert driver.find_element(By.ID, "guest-browse-btn").is_displayed()
    assert driver.find_element(By.ID, "rfid-tap-btn").is_displayed()
    assert driver.find_element(By.ID, "qr-sync-container").is_displayed()

def tc_002(driver):
    # Verify guest browsing without login, then confirm student login (7230499) shows rewards pill
    login_as_guest(driver)
    assert driver.find_element(By.ID, "login-prompt-btn").is_displayed()
    assert len(driver.find_elements(By.ID, "goto-rewards-btn")) == 0
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    assert wait_for(driver, By.ID, "goto-rewards-btn").is_displayed()

if __name__ == "__main__":
    run_case("TC-001", tc_001, "Welcome and Auth screens displayed Student Login, RFID, QR sync, Guest, and EN | TL toggle.", "Welcome/Auth options missing.")
    run_case("TC-002", tc_002, f"Guest browsed without login while student {DEFAULT_STUDENT_ID} accessed rewards session.", "Guest/student session check failed.")
