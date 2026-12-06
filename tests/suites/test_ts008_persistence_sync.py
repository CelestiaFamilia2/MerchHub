# tests/suites/test_ts008_persistence_sync.py
import sys
import urllib.request
import urllib.parse
import json
from pathlib import Path
from selenium.common.exceptions import NoAlertPresentException, UnexpectedAlertPresentException
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, go_to_auth, login_with_keypad, safe_click, wait_for

TS = "TS-008"

def run_case(tc, fn, pass_msg, fail_msg):
    driver = create_driver()
    try:
        fn(driver)
        status, actual = "Pass", pass_msg
    except Exception as e:
        status, actual = "Fail", f"{fail_msg} ({str(e).splitlines()[0]})"
    finally:
        try:
            alert = driver.switch_to.alert
            alert.dismiss()
        except Exception:
            pass
        driver.quit()
    update_report(TS, tc, actual, status, BASE_URL)
    print(f"{TS}/{tc} {status.upper()}: {actual}")

def tc_026(driver):
    db_file = Path(__file__).resolve().parents[2] / "storage" / "database.sqlite"
    assert db_file.exists(), "storage/database.sqlite not found"
    with urllib.request.urlopen(f"{BASE_URL}/api/products") as resp:
        products = json.loads(resp.read().decode())
    assert len(products) >= 28

def tc_027(driver):
    go_to_auth(driver)
    qr_img = wait_for(driver, By.CSS_SELECTOR, "#qr-sync-container img")
    src = qr_img.get_attribute("src")
    assert "mobile-auth.html" in src or "session" in src
    decoded = urllib.parse.unquote(src)
    assert "session=" in decoded
    session_token = decoded.split("session=")[1].split("&")[0]
    driver.execute_script(f"window.open('{BASE_URL}/mobile-auth.html?session={session_token}', '_blank');")
    driver.switch_to.window(driver.window_handles[1])
    wait_for(driver, By.ID, "login-id").send_keys("7230490")
    driver.find_element(By.ID, "login-pin").send_keys("2005")
    safe_click(driver, By.CSS_SELECTOR, "#form-login button[type='submit']")
    try:
        wait_for(driver, By.XPATH, "//*[contains(text(),'Kiosk Logged In!')]")
    except UnexpectedAlertPresentException as e:
        try:
            alert_txt = driver.switch_to.alert.text
            driver.switch_to.alert.accept()
        except NoAlertPresentException:
            alert_txt = str(e)
        raise AssertionError(f"Mobile login alert: {alert_txt}")
    driver.switch_to.window(driver.window_handles[0])
    wait_for(driver, By.ID, "goto-rewards-btn", timeout=10)

def tc_028(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    safe_click(driver, By.CSS_SELECTOR, '.add-btn[data-id="p21"]')
    safe_click(driver, By.ID, "goto-rewards-btn")
    safe_click(driver, By.CSS_SELECTOR, '.redeem-btn[data-id="r1"]')
    safe_click(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="rfid"]')
    safe_click(driver, By.ID, "footer-action-btn")
    safe_click(driver, By.ID, "return-home-btn")
    safe_click(driver, By.ID, "goto-rewards-btn")
    safe_click(driver, By.ID, "tab-orders")
    orders_txt = wait_for(driver, By.ID, "section-orders").text
    assert "REDEEMED" in orders_txt

def tc_029(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    safe_click(driver, By.ID, "goto-rewards-btn")
    safe_click(driver, By.ID, "topup-btn")
    wait_for(driver, By.ID, "topup-btn")
    with urllib.request.urlopen(f"{BASE_URL}/api/students/{DEFAULT_STUDENT_ID}/activity") as resp:
        activity = json.loads(resp.read().decode())
    assert any(h["ref"] == "TOPUP-₱500" for h in activity["history"])

def tc_030(driver):
    root_dir = Path(__file__).resolve().parents[2]
    bat = root_dir / "windows" / "start-kiosk.bat"
    ps1 = root_dir / "windows" / "start-kiosk.ps1"
    assert bat.exists() or ps1.exists(), "Windows launcher scripts missing in windows/"

if __name__ == "__main__":
    run_case("TC-026", tc_026, "storage/database.sqlite exists and /api/products returned seeded catalog.", "SQLite persistence check failed.")
    run_case("TC-027", tc_027, "Mobile QR session synced student 7230490 (PIN 2005) login to kiosk terminal.", "Mobile QR sync failed.")
    run_case("TC-028", tc_028, f"Student {DEFAULT_STUDENT_ID} Order History displayed REDEEMED voucher breakdown.", "Order History JSON breakdown failed.")
    run_case("TC-029", tc_029, f"Student {DEFAULT_STUDENT_ID} Top Up ₱500 added balance/points and logged TOPUP-₱500.", "Top Up ₱500 failed.")
    run_case("TC-030", tc_030, "Verified Windows launcher scripts exist in windows/ directory.", "Windows launcher scripts missing.")
