# tests/suites/test_ts005_rewards.py
import sys
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, login_as_guest, login_with_keypad, safe_click, wait_for

TS = "TS-005"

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

def tc_012(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    safe_click(driver, By.ID, "goto-rewards-btn")
    body = wait_for(driver, By.ID, "section-vouchers").text
    assert "₱50 Off Store Voucher" in body
    assert "RFID ACCOUNT BALANCE" in wait_for(driver, By.ID, "screen-container").text.upper()

def tc_013(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    pid = "p7" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p7"]') else "p2"
    safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
    safe_click(driver, By.ID, "goto-rewards-btn")
    wait_for(driver, By.ID, "section-vouchers")
    # Student 7230490 has 100 points; r1 costs 100 points for ₱50 off
    safe_click(driver, By.CSS_SELECTOR, '.redeem-btn[data-id="r1"]')
    wait_for(driver, By.ID, "use-reward-check")
    screen_txt = driver.find_element(By.ID, "screen-container").text
    assert "₱50 Off Store Voucher" in screen_txt
    assert "-₱50.00" in screen_txt

def tc_014(driver):
    login_as_guest(driver)
    pid = "p7" if driver.find_elements(By.CSS_SELECTOR, '.add-btn[data-id="p7"]') else "p2"
    safe_click(driver, By.CSS_SELECTOR, f'.add-btn[data-id="{pid}"]')
    safe_click(driver, By.ID, "footer-action-btn")
    rfid_btn = wait_for(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="rfid"]')
    assert rfid_btn.get_attribute("disabled") is not None
    assert len(driver.find_elements(By.ID, "open-rewards-modal-btn")) == 0

if __name__ == "__main__":
    run_case("TC-012", tc_012, f"Student {DEFAULT_STUDENT_ID} rewards portal displayed RFID balance, points, and vouchers.", "Rewards portal load failed.")
    run_case("TC-013", tc_013, f"Student {DEFAULT_STUDENT_ID} redeemed r1 (₱50 Off, 100 pts) and applied -₱50.00 discount at checkout.", "Discount voucher redemption failed.")
    run_case("TC-014", tc_014, "Guest checkout disabled Student RFID option and hid voucher controls.", "Guest restriction failed.")
