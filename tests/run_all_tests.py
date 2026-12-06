# tests/run_all_tests.py
import subprocess
import sys
from pathlib import Path

SUITES_DIR = Path(__file__).resolve().parent / "suites"
SUITE_FILES = sorted(SUITES_DIR.glob("test_ts*.py"))

if __name__ == "__main__":
    print(f"Running {len(SUITE_FILES)} CTU Merch-Kiosk Selenium test suites with student ID 7230490...")
    for suite in SUITE_FILES:
        print(f"\n=== Running {suite.name} ===")
        subprocess.run([sys.executable, str(suite)], check=False)
    print("\nAll suites completed. Check Test_Execution_Report_-_CTU_Merch_Kiosk_Updated_2.xlsx for updated results.")
