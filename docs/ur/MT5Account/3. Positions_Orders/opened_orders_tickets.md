# اوپنڈ آرڈرز اور پوزیشنز ٹکٹ آئی ڈی حاصل کریں۔

> **درخواست:** فی الحال کھولے گئے تمام آرڈرز اور پوزیشنز کی ٹکٹ آئی ڈیز (مکمل تفصیلات کا ہلکا پھلکا متبادل)۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.opened_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.AccountHelper`
* **Proto تعریف:** `OpenedOrdersTickets` (`mt5-term-api-account-helper.proto` میں بیان کردہ)

### RPC

* **سروس:** `mt5_term_api.AccountHelper`
* **میتھڈ:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** مکمل تفصیلات کے بغیر صرف کھولے گئے آرڈرز اور پوزیشنز کی ٹکٹ آئی ڈی حاصل کریں۔
* **آپ کو کیوں چاہیے.** ہلکا پھلکا چیک کریں کہ کون سے آرڈرز/پوزیشنز موجود ہیں۔ `opened_orders()` سے زیادہ موثر۔
* **کب استعمال کریں.** اسے استعمال کریں جب آپ کو صرف ٹکٹ کی شناخت کی ضرورت ہو۔ مکمل تفصیلات کے لیے `opened_orders()` استعمال کریں۔

---

## 🎯 مقصد

اسے صرف ٹکٹ آئی ڈی حاصل کرنے کے لیے استعمال کریں:

* چیک کریں کہ کون سے آرڈرز/پوزیشنز فی الحال کھلے ہیں۔
* بعد کے سوالات کے لیے ٹکٹ آئی ڈیز کو ٹریک کریں۔
* نئے/بند آرڈرز کی مؤثر طریقے سے نگرانی کریں۔
* مکمل `opened_orders()` سے ہلکا پے لوڈ
* مکمل تفصیلات حاصل کرنے سے پہلے فوری وجود کی جانچ کریں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [opened_orders_tickets - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData


```

**درخواست کا پیغام:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}


```

**جواب کا پیغام:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| ------------- | ------------------------ | ------------------------------------------------------------------ |
| `deadline` | `Optional[datetime]` | gRPC کال کے لیے آخری تاریخ (UTC ڈیٹ ٹائم) |
| `cancellation_event` | `Optional[asyncio.Event]` | آپریشن منسوخ کرنے کا واقعہ |

**کوئی اضافی پیرامیٹرز نہیں** - یہ میتھڈ صرف ٹکٹ ID واپس کرتا ہے۔

**ڈیڈ لائن کے اختیارات:**

```python
from datetime import datetime, timedelta, timezone

# With deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Without deadline
data = await account.opened_orders_tickets()

```

---

## ⬆️ Output - `OpenedOrdersTicketsData`

| Field | Type | Python Type | Description |
| ---------------------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets` | 'دوہرایا ہوا int64' | فہرست[int]` | pending آرڈر ٹکٹ IDs کی فہرست |
| `کھلی_پوزیشن_ٹکٹس` | 'دوہرایا ہوا int64' | فہرست[int]` | اوپن پوزیشن ٹکٹ IDs کی فہرست |

**واپسی کی قدر:** میتھڈ 'OpenedOrdersTicketsData' آبجیکٹ کو لوٹاتا ہے جس میں دونوں فہرستیں بطور انتساب قابل رسائی ہیں۔

---

## 🧱 متعلقہ enums (Proto سے)

اس میتھڈ کے ذریعہ استعمال شدہ کوئی اینومس نہیں ہیں۔

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **ہلکا پھلکا:** صرف ٹکٹ کی ID واپس کی جاتی ہیں - `opened_orders()` سے بہت چھوٹا پے لوڈ۔
*** دو الگ فہرستیں:** آرڈر ٹکٹ اور پوزیشن ٹکٹ الگ الگ فہرستوں میں ہیں۔
* **کنکشن درکار ہے:** آپ کو پہلے `connect_by_host_port()` یا `connect_by_server_name()` کو کال کرنا چاہئے۔
* **تھریڈ سیفٹی:** ایک سے زیادہ asyncio کاموں سے بیک وقت کال کرنا محفوظ ہے۔
* **UUID ہینڈلنگ:** ٹرمینل مثال UUID سرور کے ذریعہ خود کار طریقے سے تیار کیا جاتا ہے اگر فراہم نہیں کیا جاتا ہے۔ واضح کنٹرول کے لیے (مثلاً، سلسلہ بندی کے منظرناموں میں)، کنسٹرکٹر کو `id_=uuid4()` پاس کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) تمام ٹکٹ آئی ڈی حاصل کریں.

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Order tickets: {data.opened_orders_tickets}")
        print(f"Position tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())

```

### 2) چیک کریں کہ آیا ٹکٹ موجود ہے.

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Check if ticket ID exists in opened orders/positions"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} found")
    else:
        print(f"[INFO] Ticket #{ticket} not found")

    return exists

# Usage:
if await ticket_exists(account, 123456):
    print("Order/position still open")

```

### 3) ٹکٹ کی تبدیلیوں کی نگرانی کریں.

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in ticket IDs"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] New ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Closed ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_tickets(account, interval=5.0)

```

### 4) تمام ٹکٹ ایک ساتھ حاصل کریں.

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Get all order and position tickets combined"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Total tickets: {len(all_tickets)}")
    return all_tickets

# Usage:
tickets = await get_all_tickets(account)
print(f"All tickets: {tickets}")

```

### 5) پچھلے سنیپ شاٹ سے موازنہ کریں.

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Compare current tickets with previous snapshot"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] New orders: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Closed orders: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] New positions: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Closed positions: {result['closed_positions']}")

    return result

# Usage:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)

```

---

## مشترکہ پیٹرن

### فوری گنتی چیک```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Get count of orders and positions"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }

```

### ٹکٹ سیٹ آپریشنز```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Get ticket IDs as sets for easy comparison"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )

```

---

## 📚 یہ بھی دیکھیں

* [opened_orders](./opened_orders.md) - آرڈرز اور عہدوں کی مکمل تفصیلات حاصل کریں
* [positions_total](./positions_total.md) - صرف گنتی حاصل کریں (حتی کہ ہلکا بھی)
* [positions_history](./positions_history.md) - تاریخی بند پوزیشنیں حاصل کریں