# tests/utils/kiosk_helpers.py
from pathlib import Path
from selenium import webdriver
from selenium.common.exceptions import StaleElementReferenceException, ElementClickInterceptedException
from selenium.webdriver.common.by import By
from selenium.webdriver.edge.service import Service
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"
DEFAULT_STUDENT_ID = "7230490"
ADMIN_PIN = "2026"
DRIVER_PATH = Path(__file__).resolve().parent / "msedgedriver.exe"

def create_driver():
    options = webdriver.EdgeOptions()
    options.add_argument("--window-size=1080,1920")
    if DRIVER_PATH.exists():
        return webdriver.Edge(service=Service(str(DRIVER_PATH)), options=options)
    return webdriver.Edge(options=options)

def wait_for(driver, by, selector, timeout=12):
    return WebDriverWait(driver, timeout).until(EC.visibility_of_element_located((by, selector)))

def wait_clickable(driver, by, selector, timeout=12):
    return WebDriverWait(driver, timeout).until(EC.element_to_be_clickable((by, selector)))

def safe_click(driver, by, selector, timeout=12, retries=5):
    """Retries clicking elements that re-render via router.go() to avoid stale/intercepted errors."""
    for _ in range(retries):
        try:
            el = WebDriverWait(driver, timeout).until(EC.element_to_be_clickable((by, selector)))
            driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", el)
            el.click()
            return
        except (StaleElementReferenceException, ElementClickInterceptedException):
            continue
    el = WebDriverWait(driver, timeout).until(EC.element_to_be_clickable((by, selector)))
    driver.execute_script("arguments[0].click();", el)

def go_to_auth(driver):
    driver.get(BASE_URL)
    safe_click(driver, By.ID, "welcome-start-btn")
    wait_for(driver, By.ID, "pin-display")

def login_with_keypad(driver, student_id: str = DEFAULT_STUDENT_ID):
    go_to_auth(driver)
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="clear"]')
    for digit in str(student_id):
        safe_click(driver, By.CSS_SELECTOR, f'.keypad-btn[data-val="{digit}"]')
    safe_click(driver, By.CSS_SELECTOR, '.keypad-btn[data-val="go"]')
    wait_for(driver, By.ID, "search-input")

def login_as_guest(driver):
    go_to_auth(driver)
    safe_click(driver, By.ID, "guest-browse-btn")
    wait_for(driver, By.ID, "search-input")

def open_admin_portal(driver, taps: int = 5, pin: str = ADMIN_PIN):
    driver.get(BASE_URL)
    for _ in range(max(5, taps)):
        safe_click(driver, By.ID, "header-logo-trigger")
    pin_input = wait_for(driver, By.ID, "admin-pin-input")
    pin_input.clear()
    pin_input.send_keys(pin)
    safe_click(driver, By.ID, "submit-admin-pin")
    wait_for(driver, By.ID, "close-admin")

def get_toast_text(driver, timeout=8):
    """Waits until a toast appears and has non-empty text (avoids reading mid-animation empty text)."""
    def _has_toast_text(drv):
        els = drv.find_elements(By.CSS_SELECTOR, "#kiosk-toast-container > div")
        for el in reversed(els):
            if el.is_displayed():
                txt = el.text.strip()
                if txt:
                    return txt
        return False

    return WebDriverWait(driver, timeout).until(_has_toast_text)
