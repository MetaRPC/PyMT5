# دریافت تعداد کل موقعیت‌های باز

> **درخواست:** تعداد کل موقعیت‌های باز کنونی در حساب معاملاتی.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.positions_total(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradeFunctions`
* **تعریف Proto:** `PositionsTotal` (تعریف‌شده در `mt5-term-api-trade-functions.proto`)
* **enumها در این متد:** 0 enum (فقط شمارش ساده)

### RPC

* **سرویس:** `mt5_term_api.TradeFunctions`
* **متد:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** تعداد کل موقعیت‌های باز را بدون دریافت دادهٔ تفصیلی موقعیت‌ها دریافت می‌کند.
* **چرا لازم است.** بررسی سریع موقعیت‌های باز. برای مدیریت ریسک و منطق معاملاتی مفید است.
* **چه زمانی استفاده شود.** وقتی فقط به تعداد نیاز دارید از این استفاده کنید. برای جزئیات کامل موقعیت از `opened_orders()` استفاده کنید.

---

## 🎯 هدف

برای دریافت یک شمارش ساده از موقعیت‌های باز از آن استفاده کنید:

* بررسی اینکه آیا موقعیت بازی وجود دارد
* پایش تعداد موقعیت‌ها پیش از ثبت معاملات جدید
* پیاده‌سازی محدودیت موقعیت (حداکثر موقعیت‌های هم‌زمان)
* بررسی وضعیت سریع بدون بارگذاری دادهٔ کامل موقعیت
* کارآمد - کمترین انتقال داده

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**-> [positions_total - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## امضای متد

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**پیام درخواست:**

```protobuf
message Empty {
  // No parameters needed
}
```

**پیام پاسخ:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیح                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (اختیاری)   | مهلت برای فراخوانی gRPC (datetime به‌صورت UTC)              |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

**بدون پارامتر اضافی** - این متد فقط تعداد کل را برمی‌گرداند.

**گزینه‌های مهلت:**

```python
from datetime import datetime, timedelta, timezone

# 1. با مهلت (توصیه‌شده)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. با رویداد لغو
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. بدون مهلت (اگر تنظیم شده باشد از timeout پیش‌فرض استفاده می‌کند)
result = await account.positions_total()
```

---

## ⬆️ خروجی - `PositionsTotalData`

| فیلد             | نوع    | نوع Python | توضیح                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | تعداد کل موقعیت‌های باز کنونی         |

**مقدار بازگشتی:** این متد شیء `PositionsTotalData` را با فیلد `total_positions` که به‌صورت attribute قابل‌دسترسی است برمی‌گرداند.

**دسترسی به تعداد:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"موقعیت‌های باز: {count}")
```

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد تا بی‌نهایت منتظر می‌ماند (یا تا timeout سرور).
* **سبک:** این متد فقط یک تعداد برمی‌گرداند - برای جزئیات کامل موقعیت از `opened_orders()` استفاده کنید.
* **نیازمند اتصال:** پیش از استفاده از این متد باید `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **شمارش بی‌درنگ:** تعداد وضعیت کنونی را در لحظهٔ فراخوانی منعکس می‌کند.
* **ایمنی thread:** همهٔ متدهای async برای فراخوانی هم‌زمان از چند task در asyncio امن‌اند.
* **مدیریت UUID:** اگر UUID نمونهٔ ترمینال ارائه نشود، سرور آن را به‌صورت خودکار تولید می‌کند. برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به سازنده پاس دهید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت کل موقعیت‌های باز

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # ساخت نمونهٔ حساب
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # ابتدا اتصال برقرار کنید
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # تنظیم مهلت
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # دریافت کل موقعیت‌ها
        data = await account.positions_total(deadline=deadline)

        print(f"کل موقعیت‌های باز: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) بررسی اینکه آیا موقعیتی باز است

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    بررسی اینکه آیا موقعیت بازی وجود دارد.

    Returns:
        True اگر موقعیت باز وجود داشته باشد
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} موقعیت باز")
    else:
        print("[OK] هیچ موقعیت بازی نیست")

    return has_positions

# استفاده:
if await has_open_positions(account):
    print("حساب موقعیت‌های فعال دارد")
else:
    print("حساب خالی است")
```

### 3) بررسی‌کنندهٔ محدودیت موقعیت

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    بررسی اینکه تعداد موقعیت کنونی زیر حد مجاز است.

    Args:
        account: نمونهٔ MT5Account
        max_positions: حداکثر موقعیت‌های باز مجاز

    Returns:
        True اگر بتوان موقعیت‌های بیشتری باز کرد
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] محدودیت موقعیت پر شد: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] می‌توان {remaining} موقعیت دیگر باز کرد")
    return True

# استفاده:
if await check_position_limit(account, max_positions=5):
    # ثبت سفارش جدید
    pass
else:
    print("نمی‌توان موقعیت جدید باز کرد - محدودیت پر شد")
```

### 4) پایش تعداد موقعیت‌ها

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    پایش تعداد موقعیت‌ها هر N ثانیه.

    Args:
        account: نمونهٔ MT5Account
        interval: بازهٔ به‌روزرسانی برحسب ثانیه
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] موقعیت باز شد: {count} در کل")
                else:
                    print(f"[-] موقعیت بسته شد: {count} در کل")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] موقعیت‌ها: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# استفاده:
# await monitor_positions(account, interval=5.0)  # به‌روزرسانی هر 5 ثانیه
```

### 5) اعتبارسنجی پیش از معامله

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    اعتبارسنجی اینکه حساب می‌تواند موقعیت‌های جدید بپذیرد.

    Args:
        account: نمونهٔ MT5Account
        max_positions: حداکثر موقعیت‌های هم‌زمان مجاز

    Returns:
        True اگر معامله مجاز باشد
    """
    # دریافت تعداد موقعیت‌ها
    data = await account.positions_total()
    count = data.total_positions

    # بررسی محدودیت موقعیت
    if count >= max_positions:
        print(f"[ERROR] محدودیت موقعیت رد شد: {count}/{max_positions}")
        return False

    print(f"[OK] موقعیت‌های کنونی: {count}/{max_positions}")
    return True

# استفاده:
if await validate_can_trade(account, max_positions=10):
    # ثبت سفارش
    pass
else:
    print("معامله مسدود شد - موقعیت‌های بیش از حد")
```

### 6) انتظار برای بسته‌شدن موقعیت‌ها

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    انتظار تا زمانی که همهٔ موقعیت‌ها بسته شوند.

    Args:
        account: نمونهٔ MT5Account
        timeout_seconds: حداکثر زمان انتظار
        check_interval: هر چند وقت یک‌بار بررسی شود

    Raises:
        TimeoutError: اگر موقعیت‌ها ظرف مهلت بسته نشوند
    """
    import time
    start_time = time.time()

    print("در انتظار بسته‌شدن همهٔ موقعیت‌ها...")

    while True:
        # بررسی timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"مهلت تمام شد: {data.total_positions} موقعیت پس از {timeout_seconds}s هنوز باز است"
            )

        # دریافت تعداد موقعیت‌ها
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] همهٔ موقعیت‌ها بسته شدند")
            return

        print(f"[INFO] در انتظار... {count} موقعیت هنوز باز است")
        await asyncio.sleep(check_interval)

# استفاده:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) سیستم هشدار تعداد موقعیت

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    هشدار وقتی تعداد موقعیت به آستانه‌ها می‌رسد.

    Args:
        account: نمونهٔ MT5Account
        warning_threshold: هشدار در این تعداد
        critical_threshold: بحرانی در این تعداد
        interval: بازهٔ بررسی برحسب ثانیه
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} موقعیت - در حد مجاز!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} موقعیت - نزدیک‌شدن به حد مجاز")
            else:
                print(f"[OK] {count} موقعیت")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# استفاده:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) مقایسهٔ تعداد موقعیت با هدف

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    مقایسهٔ موقعیت‌های کنونی با هدف.

    Args:
        account: نمونهٔ MT5Account
        target_positions: تعداد هدف موقعیت‌ها

    Returns:
        دیکشنری با دادهٔ مقایسه
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] دقیقاً روی هدف: {current} موقعیت")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} بالاتر از هدف ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} پایین‌تر از هدف ({current}/{target_positions})")

    return result

# استفاده:
result = await compare_with_target(account, target_positions=5)
print(f"وضعیت: {result['status']}")
```

---

## الگوهای رایج

### بررسی سریع موقعیت

```python
async def is_flat(account: MT5Account) -> bool:
    """بررسی اینکه حساب موقعیت بازی ندارد"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### نگهبان محدودیت موقعیت

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """بررسی اینکه آیا می‌توان موقعیت دیگری باز کرد"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### بررسی ریسک پیش از معامله

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """بررسی جامع ریسک پیش از معامله"""
    data = await account.positions_total()

    # بیش از 10 موقعیت هم‌زمان مجاز نیست
    if data.total_positions >= 10:
        print("[ERROR] موقعیت‌های باز بیش از حد")
        return False

    print(f"[OK] بررسی ریسک موفق بود ({data.total_positions} موقعیت)")
    return True
```

---

## 📚 همچنین ببینید

* [opened_orders](./opened_orders.md) - دریافت جزئیات کامل همهٔ سفارش‌ها و موقعیت‌های باز
* [opened_orders_tickets](./opened_orders_tickets.md) - دریافت فقط شناسه‌های تیکت (سبک‌تر از opened_orders)
* [positions_history](./positions_history.md) - دریافت موقعیت‌های بسته‌شدهٔ تاریخی
