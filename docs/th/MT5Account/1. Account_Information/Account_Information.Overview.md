# MT5Account - ข้อมูลบัญชี - ภาพรวม

> balance, equity, margin, leverage, สกุลเงิน และ property อื่น ๆ ของบัญชี ใช้หน้านี้เพื่อเลือก API ที่เหมาะกับการเข้าถึง state ของบัญชี

## 📁 เนื้อหาในหมวดนี้

* **[account_summary](./account_summary.md)** - ดู **ข้อมูลบัญชีทั้งหมด** ในครั้งเดียว (balance, equity, leverage, credit, เวลา server เป็นต้น) **แนะนำ**
* **[account_info_double](./account_info_double.md)** - ดู **ค่า double รายการเดียว** จากบัญชี (balance, equity, margin, profit, credit, ระดับ margin เป็นต้น)
* **[account_info_integer](./account_info_integer.md)** - ดู **ค่า integer รายการเดียว** จากบัญชี (login, leverage, โหมดซื้อขาย, จำนวน order สูงสุด, สถานะอนุญาตซื้อขาย เป็นต้น)
* **[account_info_string](./account_info_string.md)** - ดู **ค่า string รายการเดียว** จากบัญชี (ชื่อ, server, สกุลเงิน, บริษัท)

---

## 📚 บทแนะนำทีละขั้นตอน

ต้องการคำอธิบายโดยละเอียดพร้อมอธิบายโค้ดทีละบรรทัดหรือไม่? ดูคู่มือเหล่านี้:

* **[account_summary - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 อธิบายแบบเข้าใจง่าย

* **account_summary** - เมธอด **ตัวเดียวจบ** สำหรับดูข้อมูลบัญชีครบชุด (balance, equity, leverage, สกุลเงิน เป็นต้น)
* **account_info_double** - ใช้ดึง **property ตัวเลขหนึ่งรายการ** เมื่อต้องการดูเฉพาะ balance หรือ margin
* **account_info_integer** - ใช้ดึง **property ชนิด integer หนึ่งรายการ** เช่น หมายเลข login หรือ leverage
* **account_info_string** - ใช้ดึง **property ข้อความหนึ่งรายการ** เช่น ชื่อบัญชีหรือสกุลเงิน

> จำง่าย ๆ: หากต้องการ **ข้อมูลครบชุด** ให้ใช้ `account_summary()`; หากต้องการ **ค่าใดค่าหนึ่ง** ให้ใช้ `account_info_*` (double/integer/string)

---

## เลือกเมธอดอย่างรวดเร็ว

| หากต้องการ | ใช้เมธอด | ค่าที่ส่งกลับ | ข้อมูลหลักที่ต้องระบุ |
| --- | --- | --- | --- |
| ข้อมูลบัญชีครบชุด (ทุกค่า) | `account_summary` | AccountSummaryData | *(ไม่มี)* |
| ค่าตัวเลขหนึ่งรายการ (balance, equity, margin เป็นต้น) | `account_info_double` | `float` หนึ่งค่า | Property enum (BALANCE, EQUITY เป็นต้น) |
| ค่า integer หนึ่งรายการ (login, leverage เป็นต้น) | `account_info_integer` | `int` หนึ่งค่า | Property enum (LOGIN, LEVERAGE เป็นต้น) |
| ข้อความหนึ่งรายการ (ชื่อ, สกุลเงิน, server เป็นต้น) | `account_info_string` | `str` หนึ่งค่า | Property enum (NAME, CURRENCY เป็นต้น) |

---

## ℹ️ ข้อมูลอ้างอิงและข้อควรระวัง

* **ระดับ Margin** - ใช้ `account_info_double(ACCOUNT_MARGIN_LEVEL)` เพื่อรับค่าเป็นเปอร์เซ็นต์
* **มาร์จินที่ใช้ได้** - ใช้ `account_info_double(ACCOUNT_MARGIN_FREE)` เพื่อดู margin ที่พร้อมใช้
* **account_summary** มีข้อมูลพื้นฐาน (balance, equity, leverage); หากต้องการข้อมูล margin ให้ใช้ `account_info_double`
* เมธอด **account_info_*** ใช้ resource น้อยกว่าเมื่อดูเพียง property เดียว
* **สกุลเงิน** มีผลต่อการคำนวณกำไร ควรตรวจสอบสกุลเงินของบัญชีเสมอ
* **Leverage** เป็นตัวกำหนด margin ที่ต้องใช้ ยิ่ง leverage สูง ยิ่งใช้ margin น้อย
* **Deadline/timeout** - อย่าลืมกำหนด deadline ให้เหมาะสมสำหรับ async call

---

## 🟢 ตัวอย่างโค้ดสั้น ๆ

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# ดูข้อมูลบัญชีครบชุด
summary = await account.account_summary()

print(f"ยอดเงิน: ${summary.account_balance:.2f}, "
      f"มูลค่าทรัพย์สินสุทธิ: ${summary.account_equity:.2f}, "
      f"เลเวอเรจ: 1:{summary.account_leverage}")
```

```python
# ดู property รายการเดียว - balance ของบัญชี
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"ยอดเงิน: ${balance:.2f}")
```

```python
# ดู leverage ของบัญชี
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"เลเวอเรจ: 1:{leverage}")
```

```python
# ดูสกุลเงินของบัญชี
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"สกุลเงิน: {currency}")
```

```python
# ตรวจสอบสถานะบัญชี
summary = await account.account_summary()

# ดูระดับ margin (account_summary ไม่มีข้อมูล margin จึงต้องเรียกแยก)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] ระดับ Margin อยู่ในขั้นวิกฤต!")
elif margin_level < 200:
    print("[WARNING] ระดับ Margin ต่ำ")
else:
    print("[OK] ระดับ Margin อยู่ในเกณฑ์ปลอดภัย")
```

```python
# ตรวจสอบบัญชีก่อนซื้อขาย
summary = await account.account_summary()

# ตรวจสอบว่าอนุญาตให้ซื้อขายหรือไม่
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("ปิดการซื้อขายในบัญชีนี้ไว้")

# ตรวจสอบ balance ขั้นต่ำ
if summary.account_balance < 100:
    raise ValueError(f"ยอดเงินต่ำเกินไป: ${summary.account_balance:.2f}")

print(f"[OK] บัญชีพร้อมซื้อขาย")
print(f"   ยอดเงิน: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   เลเวอเรจ: 1:{summary.account_leverage}")
```

```python
# ติดตาม equity ของบัญชีแบบเรียลไทม์
async def monitor_equity(interval: float = 5.0):
    """ติดตาม equity ทุก N วินาที"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"มูลค่าทรัพย์สินสุทธิ: ${summary.account_equity:,.2f} | "
              f"กำไร/ขาดทุนลอยตัว (P/L): ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# ดึงรายละเอียดบัญชีทั้งหมดเพื่อบันทึก log
async def log_account_details():
    """บันทึกข้อมูลบัญชีโดยละเอียด"""
    summary = await account.account_summary()

    # ดูข้อมูล margin เพิ่มเติม
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"รายละเอียดบัญชี")
    print(f"{'='*60}")
    print(f"หมายเลข หมายเลขบัญชี:  #{summary.account_login}")
    print(f"ชื่อ:            {summary.account_user_name}")
    print(f"โบรกเกอร์:       {summary.account_company_name}")
    print(f"โหมด:            {mode}")
    print(f"สกุลเงิน:        {summary.account_currency}")
    print(f"เลเวอเรจ:       1:{summary.account_leverage}")
    print(f"")
    print(f"ยอดเงิน:        ${summary.account_balance:,.2f}")
    print(f"มูลค่าทรัพย์สินสุทธิ:         ${summary.account_equity:,.2f}")
    print(f"เครดิต:         ${summary.account_credit:,.2f}")
    print(f"มาร์จินที่ใช้ได้:    ${free_margin:,.2f}")
    print(f"ระดับ Margin:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 ดูเพิ่มเติม

* **ข้อมูล Symbol:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - ดูข้อมูล symbol/ตลาด
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - จัดการ position และ order
* **การซื้อขาย:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ส่งและจัดการคำสั่งซื้อขาย
