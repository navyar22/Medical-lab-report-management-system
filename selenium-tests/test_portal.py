import os
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select, WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


APP_URL = os.getenv("APP_URL", "http://lab-portal")
SELENIUM_URL = os.getenv("SELENIUM_URL", "http://selenium-chrome:4444/wd/hub")


def create_driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    return webdriver.Remote(command_executor=SELENIUM_URL, options=options)


def run_tests():
    # Wait briefly for services to accept connections
    time.sleep(3)
    driver = create_driver()
    wait = WebDriverWait(driver, 10)

    try:
        # Test 1: Load portal and verify title & initial rows
        driver.get(APP_URL)
        assert "Medical Lab Report Portal" in driver.title, f"Unexpected title: {driver.title}"
        rows = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "#reportsTbody tr")))
        assert len(rows) >= 8, f"Expected at least 8 initial rows, got {len(rows)}"
        print("[PASS] TC-01: Portal loaded and initial lab report table rendered.")

        # Test 2: Filter by CBC category
        cat_select = Select(driver.find_element(By.ID, "filterCategory"))
        cat_select.select_by_visible_text("CBC")
        time.sleep(0.5)
        filtered_rows = driver.find_elements(By.CSS_SELECTOR, "#reportsTbody tr")
        assert len(filtered_rows) > 0, "Expected CBC rows after filtering"
        for row in filtered_rows:
            assert "CBC" in row.text, f"Non-CBC row found: {row.text}"
        cat_select.select_by_value("ALL")
        print("[PASS] TC-02: Category filter verified for CBC.")

        # Test 3: Add a new lab report entry via UI form
        driver.find_element(By.ID, "sampleId").send_keys("LAB-999")
        driver.find_element(By.ID, "patientName").send_keys("Selenium Test Patient")
        Select(driver.find_element(By.ID, "testCategory")).select_by_visible_text("Blood Sugar")
        turnaround_input = driver.find_element(By.ID, "turnaroundHrs")
        turnaround_input.clear()
        turnaround_input.send_keys("3")
        Select(driver.find_element(By.ID, "reportStatus")).select_by_visible_text("Verified")
        driver.find_element(By.ID, "addReportBtn").click()
        time.sleep(0.5)

        updated_rows = driver.find_elements(By.CSS_SELECTOR, "#reportsTbody tr")
        assert "LAB-999" in updated_rows[0].text, "Newly added report LAB-999 not found at top of table"
        print("[PASS] TC-03: New lab report submission verified.")

        # Test 4: Verify Chart.js canvases are rendered
        cat_canvas = driver.find_element(By.ID, "categoryChart")
        status_canvas = driver.find_element(By.ID, "statusChart")
        assert cat_canvas.is_displayed() and status_canvas.is_displayed(), "Charts not visible"
        print("[PASS] TC-04: Category and Status charts rendered properly.")

        print("\nALL SELENIUM UI TESTS PASSED SUCCESSFULLY!")
    finally:
        driver.quit()


if __name__ == "__main__":
    run_tests()
