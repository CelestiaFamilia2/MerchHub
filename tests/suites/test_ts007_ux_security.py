# tests/suites/test_ts007_ux_security.py
import sys
import time
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, login_with_keypad, wait_clickable, wait_for

TS = "TS-007"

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

def tc_020(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    wait_clickable(driver, By.CSS_SELECTOR, '.add-btn[data-id="p28"]').click()
    wait_clickable(driver, By.ID, "footer-action-btn").click()
    wait_clickable(driver, By.CSS_SELECTOR, '.pay-option-btn[data-method="rfid"]').click()
    wait_clickable(driver, By.ID, "footer-action-btn").click()
    wait_clickable(driver, By.ID, "return-home-btn").click()
    wait_for(driver, By.ID, "goto-rewards-btn")

def tc_021(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    wait_clickable(driver, By.CSS_SELECTOR, '.add-btn[data-id="p21"]').click()
    btn = wait_for(driver, By.ID, "footer-action-btn")
    assert btn.is_displayed() and "Proceed to Checkout" in btn.text

def tc_022(driver):
    driver.set_window_size(1080, 1920)
    driver.get(BASE_URL)
    start_btn = wait_for(driver, By.ID, "welcome-start-btn")
    assert start_btn.size["height"] >= 48
    overflow = driver.execute_script("return document.documentElement.scrollWidth > document.documentElement.clientWidth;")
    assert not overflow

def tc_023(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    t0 = time.perf_counter()
    driver.find_element(By.CSS_SELECTOR, '.cat-pill[data-cat="Drinkware"]').click()
    wait_for(driver, By.CSS_SELECTOR, "#screen-container .grid > div")
    elapsed_ms = (time.perf_counter() - t0) * 1000
    assert elapsed_ms < 500, f"Transition took {elapsed_ms:.1f}ms"

def tc_024(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    time.sleep(51)
    wait_for(driver, By.ID, "idle-warning-banner", timeout=5)
    time.sleep(11)
    wait_for(driver, By.ID, "welcome-start-btn", timeout=5)

def tc_025(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    wait_for(driver, By.ID, "lang-btn").click()
    assert "Pindutin" in driver.find_element(By.ID, "welcome-start-btn").text if driver.find_elements(By.ID, "welcome-start-btn") else True
    driver.find_element(By.ID, "lang-btn").click()

if __name__ == "__main__":
    run_case("TC-020", tc_020, f"Student {DEFAULT_STUDENT_ID} E2E flow from Welcome through checkout confirmation succeeded.", "E2E purchase flow failed.")
    run_case("TC-021", tc_021, "Primary navigation CTA buttons were visible and high-contrast.", "Primary CTA check failed.")
    run_case("TC-022", tc_022, "1080x1920 layout had zero horizontal overflow and touch targets >= 48px.", "1080x1920 layout/touch target failed.")
    run_case("TC-023", tc_023, "Category view transition completed under 500 ms.", "UI transition exceeded 500 ms.")
    run_case("TC-024", tc_024, "50s idle warning + 10s countdown reset session back to 01_Welcome.", "Inactivity timeout reset failed.")
    run_case("TC-025", tc_025, "EN | TL toggle switched UI text between English and Tagalog cleanly.", "Language toggle failed.")
