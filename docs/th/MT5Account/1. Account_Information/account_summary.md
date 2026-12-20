# ดึงสรุปข้อมูลบัญชีทั้งหมด

> **Request:** ดึงภาพรวมบัญชีที่มี **property สำคัญทั้งหมด** ในการเรียกครั้งเดียว (balance, equity, leverage, สกุลเงิน, เวลา server เป็นต้น)

**ข้อมูล API:**

* **Low-level API:** `MT5Account.account_summary(...)` (ประกาศใน `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto definition:** `AccountSummary` (ประกาศใน `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **client ระดับ low-level (สร้างจาก protobuf):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ดึงภาพรวมบัญชีพร้อม property สำคัญทั้งหมดได้ในครั้งเดียว
* **ทำไมจึงต้องใช้:** เป็นวิธีที่มีประสิทธิภาพที่สุดในการดึง property หลายรายการของบัญชี (balance, equity, leverage เป็นต้น)
* **ควรใช้เมื่อใด:** ใช้เมธอดนี้เมื่อต้องการข้อมูลบัญชีทั่วไป ส่วนเมธอด `account_info_*` ใช้เมื่อจำเป็นต้องดู property เฉพาะรายการเดียว

---

## 🎯 จุดประสงค์

ใช้เมธอดนี้เพื่อดึงข้อมูลบัญชีอย่างครบถ้วน:

* เมธอด **แนะนำ** สำหรับดูภาพรวมบัญชี
* ดู balance, equity และ credit ได้ในครั้งเดียว
* ตรวจสอบ login, ชื่อบัญชี, server และบริษัท
* ดู leverage และโหมดซื้อขาย (demo/real)
* ดูสกุลเงินของบัญชี
* ดูเวลา server พร้อม UTC offset
* มีประสิทธิภาพ เรียกไปกลับเพียงครั้งเดียวแทนการเรียกหลายครั้ง

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [account_summary - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## รูปแบบเมธอด

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**ข้อความ Request:**

```protobuf
message AccountSummaryRequest {
  // ว่างเปล่า - ไม่ต้องระบุพารามิเตอร์
}
```

**ข้อความ Reply:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์ | Type | คำอธิบาย |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (optional) | Deadline ของ gRPC call (เวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

**ไม่ต้องระบุ property_id** เมธอดนี้ส่งคืน property ทั้งหมดที่มี

**ตัวเลือก Deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. กำหนด deadline (แนะนำ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. ใช้ cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. ไม่กำหนด deadline (ใช้ timeout เริ่มต้นหากตั้งค่าไว้)
summary = await account.account_summary()
```

---

## ⬆️ ข้อมูลขาออก - `AccountSummaryData`

| ฟิลด์ | ชนิดข้อมูล | ชนิดข้อมูล Python | คำอธิบาย |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login` | `int64` | `int` | หมายเลขบัญชี |
| `account_balance` | `double` | `float` | balance ของบัญชีในสกุลเงินฝาก |
| `account_equity` | `double` | `float` | equity ของบัญชี (balance + กำไร/ขาดทุนลอยตัว) |
| `account_user_name` | `string` | `str` | ชื่อเจ้าของบัญชี |
| `account_leverage` | `int64` | `int` | leverage ของบัญชี (เช่น 100 หมายถึง 1:100) |
| `account_trade_mode` | `MrpcEnumAccountTradeMode` | `int` | โหมดซื้อขาย: 0=DEMO, 1=CONTEST, 2=REAL |
| `account_company_name` | `string` | `str` | ชื่อโบรกเกอร์/บริษัท |
| `account_currency` | `string` | `str` | สกุลเงินของบัญชี (USD, EUR เป็นต้น) |
| `server_time` | `google.protobuf.Timestamp` | `Timestamp` | เวลา server ปัจจุบัน |
| `utc_timezone_server_time_shift_minutes` | `int64` | `int` | timezone offset ของ server จาก UTC (หน่วยเป็นนาที) |
| `account_credit` | `double` | `float` | credit ของบัญชีในสกุลเงินฝาก |
| `account_margin` | `double` | `float` | margin ที่ใช้อยู่ (สกุลเงินฝาก) |
| `server_utc_offset_seconds` | `int32` | `int` | timezone offset ของ server จาก UTC (หน่วยเป็นวินาที) |
| `server_time_utc` | `google.protobuf.Timestamp` | `Timestamp` | เวลา server ปัจจุบันในเขตเวลา UTC |
| `account_margin_free` | `double` | `float` | free margin ที่พร้อมใช้ (สกุลเงินฝาก) |
| `account_margin_level` | `double` | `float` | ระดับ margin เป็นเปอร์เซ็นต์ |
| `account_margin_mode` | `MrpcEnumAccountMarginMode` | `int` | โหมดคำนวณ margin |
| `account_trade_allowed` | `bool` | `bool` | ระบุว่าบัญชีได้รับอนุญาตให้ซื้อขายหรือไม่ |
| `account_trade_expert` | `bool` | `bool` | ระบุว่าอนุญาตให้ Expert Advisor ซื้อขายหรือไม่ |
| `terminal_connected` | `bool` | `bool` | ระบุว่า terminal เชื่อมต่อกับ server อยู่หรือไม่ |
| `terminal_trade_allowed` | `bool` | `bool` | ระบุว่า terminal อนุญาตให้ซื้อขายหรือไม่ |

**ค่าที่ส่งกลับ:** เมธอดจะคืนออบเจ็กต์ `AccountSummaryData` ซึ่งเข้าถึง field ทั้งหมดได้ในรูปแบบ attribute

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ตารางใช้ชื่อ constant แบบย่อเพื่อให้อ่านง่าย
> ในโค้ด Python ให้ใช้ enum path แบบเต็มจากโมดูล account_helper

### `MrpcEnumAccountTradeMode`

ประกาศไว้ใน `mt5-term-api-account-helper.proto`

| Constant | Value | คำอธิบาย |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | บัญชี Demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | บัญชี Contest |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | บัญชีจริง |

**การใช้งานใน Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# เข้าถึง constant
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# ตรวจสอบโหมดบัญชี
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("บัญชีจริง — โปรดใช้ความระมัดระวัง!")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **เมธอดแนะนำ:** นี่เป็นวิธีดึงข้อมูลบัญชีที่มีประสิทธิภาพที่สุด ให้ใช้แทนการเรียก `account_info_*` หลายครั้ง
* **การเชื่อมต่อใหม่อัตโนมัติ:** All `MT5Account` methods have built-in protection against transient gRPC errors with automatic reconnection via `execute_with_reconnect`.
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ จนกว่าจะหมดเวลา timeout ของ server
* **ต้องเชื่อมต่อก่อน:** ต้องเรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อนใช้เมธอดนี้
* **มีข้อมูล Margin รวมอยู่แล้ว:** เมธอดนี้ส่งคืน `account_margin`, `account_margin_free` และ `account_margin_level` (รวมถึง `account_margin_mode`) จึงไม่ต้องเรียก `account_info_double()` แยกเพื่อดูค่าเหล่านี้
* **เวลา Server:** field `server_time` เป็น protobuf Timestamp แปลงได้ด้วย `.ToDatetime()` หรือ `.seconds`

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูสรุปข้อมูลบัญชีทั้งหมด

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # สร้าง instance ของบัญชี
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # เชื่อมต่อก่อน
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # กำหนด deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ดูสรุปข้อมูลบัญชี
        summary = await account.account_summary(deadline=deadline)

        # เข้าถึง field ต่าง ๆ
        print(f"สรุปข้อมูลบัญชี:")
        print(f"  หมายเลข หมายเลขบัญชี: {summary.account_login}")
        print(f"  ชื่อ: {summary.account_user_name}")
        print(f"  ยอดเงิน: ${summary.account_balance:.2f}")
        print(f"  มูลค่าทรัพย์สินสุทธิ: ${summary.account_equity:.2f}")
        print(f"  เครดิต: ${summary.account_credit:.2f}")
        print(f"  สกุลเงิน: {summary.account_currency}")
        print(f"  เลเวอเรจ: 1:{summary.account_leverage}")
        print(f"  โบรกเกอร์: {summary.account_company_name}")

        # โหมดซื้อขาย
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  โหมด: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) แสดงข้อมูลบัญชีในรูปแบบที่จัดไว้

```python
async def print_account_info(account: MT5Account):
    """แสดงข้อมูลบัญชีในรูปแบบที่อ่านง่าย"""
    summary = await account.account_summary()

    # ตรวจสอบประเภทบัญชี
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # คำนวณกำไร/ขาดทุนลอยตัว (P/L)
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ข้อมูลบัญชี")
    print(f"{'='*60}")
    print(f"บัญชี:       #{summary.account_login} ({summary.account_user_name})")
    print(f"ประเภท:      {mode}")
    print(f"โบรกเกอร์:   {summary.account_company_name}")
    print(f"สกุลเงิน:    {summary.account_currency}")
    print(f"เลเวอเรจ:    1:{summary.account_leverage}")
    print(f"")
    print(f"ยอดเงิน:     ${summary.account_balance:,.2f}")
    print(f"เครดิต:      ${summary.account_credit:,.2f}")
    print(f"มูลค่าทรัพย์สินสุทธิ:      ${summary.account_equity:,.2f}")
    print(f"กำไร/ขาดทุนลอยตัว: ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# วิธีใช้
await print_account_info(account)
```

### 3) ตรวจสอบสถานะบัญชี

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    ตรวจสอบสถานะบัญชีโดยละเอียด

    Returns:
        Dictionary ที่มีค่าประเมินสถานะบัญชี
    """
    summary = await account.account_summary()

    # คำนวณค่าต่าง ๆ
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # ประเมินสถานะบัญชี
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # ประเมินสุขภาพบัญชี
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"สถานะบัญชี: {status}")
    print(f"  ยอดเงิน: ${balance:,.2f}")
    print(f"  มูลค่าทรัพย์สินสุทธิ: ${equity:,.2f}")
    print(f"  กำไร/ขาดทุน (P/L): ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# วิธีใช้
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] บัญชีต้องได้รับการตรวจสอบ!")
```

### 4) ดูเวลา server

```python
async def get_server_time(account: MT5Account):
    """ดูเวลา server และข้อมูล timezone"""
    summary = await account.account_summary()

    # เวลาปัจจุบันของ server ในเขตเวลา UTC (ระบุเขตเวลาไว้อย่างชัดเจน)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # timezone offset ของ server จาก UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # เวลาท้องถิ่นของ server = เวลา UTC ของ server + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"เวลา server (UTC): {server_utc}")
    print(f"ส่วนต่างเวลา UTC: {tz_offset_hours:+.1f} ชั่วโมง")
    print(f"เวลาท้องถิ่นของ server: {server_local}")

    return server_utc

# วิธีใช้
server_time = await get_server_time(account)
```

### 5) ตรวจสอบบัญชีก่อนซื้อขาย

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    ตรวจสอบว่าบัญชีพร้อมซื้อขายหรือไม่

    Returns:
        True หากบัญชีผ่านการตรวจสอบทั้งหมด
    """
    summary = await account.account_summary()

    # ตรวจสอบข้อ 1: balance ขั้นต่ำ
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] ยอดเงินต่ำเกินไป: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # ตรวจสอบข้อ 2: มูลค่า Equity > ยอดเงินคงเหลือ (ไม่มีการขาดทุนหนัก)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] ขาดทุนหนัก: ${pnl:.2f}")
        return False

    # ตรวจสอบข้อ 3: leverage อยู่ในระดับเหมาะสม
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] เลเวอเรจผิดปกติ: 1:{summary.account_leverage}")

    # ตรวจสอบข้อ 4: สกุลเงินที่รองรับ
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] ไม่รองรับสกุลเงิน: {summary.account_currency}")

    print(f"[OK] ตรวจสอบบัญชีผ่าน:")
    print(f"   ยอดเงิน: ${summary.account_balance:.2f}")
    print(f"   มูลค่าทรัพย์สินสุทธิ: ${summary.account_equity:.2f}")
    print(f"   เลเวอเรจ: 1:{summary.account_leverage}")

    return True

# วิธีใช้
if await validate_for_trading(account):
    # เริ่มซื้อขาย
    pass
else:
    print("ไม่สามารถซื้อขายจากบัญชีนี้ได้")
```

### 6) บันทึกเวลาเริ่ม session

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """บันทึกเวลาเริ่ม session พร้อมรายละเอียดบัญชีทั้งหมด"""
    summary = await account.account_summary()

    # ตั้งค่า logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # ดูชื่อโหมด
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # บันทึกข้อมูล session
    logging.info("=" * 60)
    logging.info("TRADING SESSION STARTED")
    logging.info(f"บัญชี: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"ยอดเงิน: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"เลเวอเรจ: 1:{summary.account_leverage}")

    # เวลา server
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server Time: {server_time}")
    logging.info("=" * 60)

# วิธีใช้
await log_session_start(account)
```

### 7) ติดตาม equity ของบัญชี

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    ติดตามการเปลี่ยนแปลงของ equity บัญชี

    Args:
        account: instance ของ MT5Account
        interval: ช่วงเวลาอัปเดต หน่วยเป็นวินาที
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # คำนวณการเปลี่ยนแปลง
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"มูลค่าทรัพย์สินสุทธิ: ${equity:,.2f} | "
                      f"กำไร/ขาดทุนลอยตัว: ${floating:+,.2f} | "
                      f"การเปลี่ยนแปลง: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"มูลค่าทรัพย์สินสุทธิ: ${equity:,.2f} | "
                      f"กำไร/ขาดทุนลอยตัว: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"เกิด error: {e}")

        await asyncio.sleep(interval)

# วิธีใช้
# await monitor_equity(account, interval=10.0)  # อัปเดตทุก 10 วินาที
```

### 8) เปรียบเทียบบัญชีหลายบัญชี

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    ดึงสรุปข้อมูลของหลายบัญชี

    Args:
        accounts: รายการ instance ของ MT5Account

    Returns:
        รายการ object ของ AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # แสดงผลการเปรียบเทียบ
    print("\nเปรียบเทียบบัญชี:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# วิธีใช้
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจสอบการเริ่มต้นบัญชี

```python
async def initialize_account(account: MT5Account):
    """เริ่มต้นและตรวจสอบการเชื่อมต่อบัญชี"""
    # เชื่อมต่อ
    await account.connect_by_server_name("MetaQuotes-Demo")

    # ดูสรุปข้อมูลบัญชีเพื่อตรวจสอบการเชื่อมต่อ
    summary = await account.account_summary()

    print(f"[OK] เชื่อมต่อกับบัญชี #{summary.account_login} แล้ว")
    print(f"   ยอดเงิน: ${summary.account_balance:.2f} {summary.account_currency}")

    # ส่งคืน summary เพื่อนำไปใช้ต่อ
    return summary
```

### ประเมินความเสี่ยง

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """ประเมินระดับความเสี่ยงในการซื้อขาย"""
    summary = await account.account_summary()

    # คำนวณปัจจัยความเสี่ยง
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # คะแนนความเสี่ยง
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # ตรวจสอบผลขาดทุนปัจจุบัน
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"การประเมินความเสี่ยง: {risk}")
    print(f"  เลเวอเรจ: 1:{leverage}")
    print(f"  ยอดเงิน: ${balance:.2f}")
    print(f"  มูลค่าทรัพย์สินสุทธิ: ${equity:.2f}")

    return risk
```

---

## 📚 ดูเพิ่มเติม

* [account_info_double](./account_info_double.md) - ดู property บัญชีชนิด double ที่ระบุ (เช่น margin)
* [account_info_integer](./account_info_integer.md) - ดู property บัญชีชนิด integer ที่ระบุ
* [account_info_string](./account_info_string.md) - ดู property บัญชีชนิด string ที่ระบุ
