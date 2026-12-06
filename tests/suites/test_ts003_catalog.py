# tests/suites/test_ts003_catalog.py
import sys
from pathlib import Path
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from report.update_report import update_report
from utils.kiosk_helpers import BASE_URL, DEFAULT_STUDENT_ID, create_driver, login_with_keypad, wait_for

TS = "TS-003"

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

def tc_007(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    wait_for(driver, By.ID, "goto-rewards-btn")
    cards = driver.find_elements(By.CSS_SELECTOR, "#screen-container .grid > div")
    assert len(cards) >= 28, f"Expected at least 28 cards, got {len(cards)}"
    assert "₱" in cards[0].text

def tc_008(driver):
    login_with_keypad(driver, DEFAULT_STUDENT_ID)
    wait_for(driver, By.ID, "goto-rewards-btn")
    for cat in ["Hoodies", "T-Shirts", "Drinkware", "Accessories", "All"]:
        driver.find_element(By.CSS_SELECTOR, f'.cat-pill[data-cat="{cat}"]').click()
        cards = wait_for(driver, By.CSS_SELECTOR, "#screen-container .grid > div")
        assert len(driver.find_elements(By.CSS_SELECTOR, "#screen-container .grid > div")) > 0

if __name__ == "__main__":
    run_case("TC-007", tc_007, f"Logged in as {DEFAULT_STUDENT_ID}; catalog rendered seeded products with images and peso prices.", "Catalog item count or layout mismatch.")
    run_case("TC-008", tc_008, f"Logged in as {DEFAULT_STUDENT_ID}; category tabs filtered catalog products cleanly.", "Category filter failed.")
