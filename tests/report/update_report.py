# tests/report/update_report.py
from datetime import datetime
from pathlib import Path
import openpyxl

REPORT_DIR = Path(__file__).resolve().parents[1]
PREFERRED_NAMES = [
    "Test_Execution_Report_-_CTU_Merch_Kiosk_Updated_4.xlsx",
    "Test_Execution_Report_-_CTU_Merch_Kiosk_Updated_3.xlsx",
    "Test_Execution_Report_-_CTU_Merch_Kiosk_Updated_2.xlsx",
    "Test_Execution_Report_-_CTU_Merch_Kiosk_Updated.xlsx",
]

def _resolve_report_path() -> Path:
    for name in PREFERRED_NAMES:
        p = REPORT_DIR / name
        if p.exists():
            return p
    matches = sorted(REPORT_DIR.glob("Test_Execution_Report*.xlsx"))
    if matches:
        return matches[-1]
    raise FileNotFoundError(f"No Test_Execution_Report*.xlsx found in {REPORT_DIR}")

def update_report(ts_id: str, tc_id: str, actual: str, status: str, location: str = None, tester: str = "Selenium Automated Runner"):
    report_file = _resolve_report_path()
    wb = openpyxl.load_workbook(report_file)
    ws_sum = wb["Test Execution Result"]
    today_str = datetime.now().strftime("%Y-%m-%d %H:%M")

    for r in range(6, ws_sum.max_row + 1):
        row_ts = str(ws_sum.cell(r, 1).value or "").strip()
        row_tc = str(ws_sum.cell(r, 3).value or "").strip()
        if row_ts == ts_id and row_tc == tc_id:
            ws_sum.cell(r, 5).value = actual[:500]
            ws_sum.cell(r, 6).value = status
            ws_sum.cell(r, 7).value = tester
            if not ws_sum.cell(r, 8).value and location:
                ws_sum.cell(r, 8).value = location
            ws_sum.cell(r, 9).value = today_str
            break

    if tc_id in wb.sheetnames:
        ws_tc = wb[tc_id]
        ws_tc["F10"].value = f"FAIL - {actual[:480]}" if status.upper() == "FAIL" else actual[:500]
        ws_tc["K10"].value = f"Automated Edge run on {today_str} ({location or 'http://localhost:3000'})"

    wb.save(report_file)
