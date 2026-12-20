# دریافت شناسه‌های تیکت سفارش‌ها و موقعیت‌های باز

> **درخواست:** شناسه‌های تیکت همهٔ سفارش‌ها و موقعیت‌های باز کنونی (جایگزین سبک برای جزئیات کامل).

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.opened_orders_tickets(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `OpenedOrdersTickets` (تعریف‌شده در `mt5-term-api-account-helper.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **کلاینت سطح‌پایین (تولیدشده):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** فقط شناسه‌های تیکت سفارش‌ها و موقعیت‌های باز را بدون جزئیات کامل دریافت می‌کند.
* **چرا لازم است.** بررسی سبک برای اینکه چه سفارش‌ها/موقعیت‌هایی وجود دارند. کارآمدتر از `opened_orders()`.
* **چه زمانی استفاده شود.** وقتی فقط به شناسه‌های تیکت نیاز دارید از این استفاده کنید. برای جزئیات کامل از `opened_orders()` استفاده کنید.

---

## 🎯 هدف

برای دریافت فقط شناسه‌های تیکت از آن استفاده کنید:

* بررسی اینکه کدام سفارش‌ها/موقعیت‌ها در حال حاضر باز هستند
* ردیابی شناسه‌های تیکت برای پرس‌وجوهای بعدی
* پایش کارآمد سفارش‌های جدید/بسته‌شده
* payload سبک‌تر از `opened_orders()` کامل
* بررسی سریع وجود پیش از دریافت جزئیات کامل

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**-> [opened_orders_tickets - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## امضای متد

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**پیام درخواست:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**پیام پاسخ:**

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

## 🔽 ورودی

| پارامتر     | نوع                    | توضیح                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (اختیاری)   | مهلت برای فراخوانی gRPC (datetime به‌صورت UTC)              |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

**بدون پارامتر اضافی** - این متد فقط شناسه‌های تیکت را برمی‌گرداند.

**گزینه‌های مهلت:**

```python
from datetime import datetime, timedelta, timezone

# با مهلت
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# بدون مهلت
data = await account.opened_orders_tickets()
```

---

## ⬆️ خروجی - `OpenedOrdersTicketsData`

| فیلد                       | نوع                | نوع Python    | توضیح                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | فهرست شناسه‌های تیکت سفارش‌های معلق                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | فهرست شناسه‌های تیکت موقعیت‌های باز                 |

**مقدار بازگشتی:** این متد شیء `OpenedOrdersTicketsData` را برمی‌گرداند که هر دو فهرست به‌صورت attribute قابل‌دسترسی‌اند.

---

## 🧱 enumهای مرتبط (از proto)

این متد از هیچ enum استفاده نمی‌کند.

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی دارند.
* **سبک:** فقط شناسه‌های تیکت برگردانده می‌شوند - payload بسیار کوچک‌تر از `opened_orders()`.
* **دو فهرست جداگانه:** تیکت‌های سفارش و تیکت‌های موقعیت در فهرست‌های جداگانه هستند.
* **نیازمند اتصال:** ابتدا باید `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **ایمنی thread:** فراخوانی هم‌زمان از چند task در asyncio امن است.
* **مدیریت UUID:** اگر UUID نمونهٔ ترمینال ارائه نشود، سرور آن را به‌صورت خودکار تولید می‌کند. برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به سازنده پاس دهید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت همهٔ شناسه‌های تیکت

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

        print(f"تیکت‌های سفارش: {data.opened_orders_tickets}")
        print(f"تیکت‌های موقعیت: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) بررسی وجود یک تیکت

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """بررسی وجود شناسهٔ تیکت در سفارش‌ها/موقعیت‌های باز"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] تیکت #{ticket} پیدا شد")
    else:
        print(f"[INFO] تیکت #{ticket} پیدا نشد")

    return exists

# استفاده:
if await ticket_exists(account, 123456):
    print("سفارش/موقعیت هنوز باز است")
```

### 3) پایش تغییرات تیکت‌ها

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """پایش تغییرات در شناسه‌های تیکت"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] تیکت جدید: #{ticket}")
                for ticket in closed:
                    print(f"[-] تیکت بسته‌شده: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# استفاده:
# await monitor_tickets(account, interval=5.0)
```

### 4) دریافت همهٔ تیکت‌ها به‌صورت یکجا

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """دریافت همهٔ تیکت‌های سفارش و موقعیت به‌صورت یکجا"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] کل تیکت‌ها: {len(all_tickets)}")
    return all_tickets

# استفاده:
tickets = await get_all_tickets(account)
print(f"همهٔ تیکت‌ها: {tickets}")
```

### 5) مقایسه با عکس‌برداری قبلی

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """مقایسهٔ تیکت‌های کنونی با عکس‌برداری قبلی"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] سفارش‌های جدید: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] سفارش‌های بسته‌شده: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] موقعیت‌های جدید: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] موقعیت‌های بسته‌شده: {result['closed_positions']}")

    return result

# استفاده:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## الگوهای رایج

### بررسی سریع تعداد

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """دریافت تعداد سفارش‌ها و موقعیت‌ها"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### عملیات مجموعه‌ای روی تیکت‌ها

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """دریافت شناسه‌های تیکت به‌صورت set برای مقایسهٔ آسان"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 همچنین ببینید

* [opened_orders](./opened_orders.md) - دریافت جزئیات کامل سفارش‌ها و موقعیت‌ها
* [positions_total](./positions_total.md) - دریافت فقط تعداد (حتی سبک‌تر)
* [positions_history](./positions_history.md) - دریافت موقعیت‌های بسته‌شدهٔ تاریخی
