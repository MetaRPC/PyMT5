# لغو اشتراک از عمق بازار

> **درخواست:** لغو اشتراک از به‌روزرسانی‌های Depth of Market (order book) برای یک نماد.

**اطلاعات API:**

* **Python API:** `MT5Account.market_book_release(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `MarketBookRelease` (تعریف‌شده در `mt5-term-api-market-info.proto`)
* **enumها در این متد:** 0 enum (نتیجهٔ ساده boolean)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Depth of Market (DOM) را برای یک نماد می‌بندد و از به‌روزرسانی‌ها لغو اشتراک می‌کند.

        Returns:
            MarketBookReleaseData: نتیجهٔ لغو اشتراک.
        """
```

**پیام درخواست:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | نام نماد (مثلاً "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

---

## ⬆️ خروجی

شیء `MarketBookReleaseData` را برمی‌گرداند.

**فیلدهای MarketBookReleaseData:**

| فیلد                  | نوع   | توضیح                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True اگر لغو اشتراک موفق بود|

---

## 💬 فقط نکات ضروری

* **چیست.** از دادهٔ بازار Level 2 (order book) برای یک نماد لغو اشتراک می‌کند.
* **چرا لازم است.** پاک‌سازی منابع و توقف دریافت به‌روزرسانی‌های DOM وقتی دیگر لازم نیست.
* **بهترین روش.** پس از پایان پایش DOM همیشه برای آزادسازی منابع آن را فراخوانی کنید.

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* لغو اشتراک از به‌روزرسانی‌های DOM
* آزادسازی منابع سیستم
* پاک‌سازی پس از تحلیل DOM
* توقف پایش عمق بازار
* مدیریت چرخهٔ حیات اشتراک
* کاهش مصرف پهنای باند

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[MarketBookRelease - چگونه کار می‌کند](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **پاک‌سازی منابع:** پس از پایان پایش DOM همیشه این را فراخوانی کنید.
* **بدون خطا در صورت عدم اشتراک:** حتی اگر در حال حاضر مشترک نباشید، فراخوانی آن امن است.
* **بر اساس هر نماد:** هر نماد باید جداگانه آزاد شود.
* **جفت با add:** هر `market_book_add` باید یک `market_book_release` متناظر داشته باشد.
* **پاک‌سازی session:** اشتراک‌ها تا زمانی که صراحتاً آزاد شوند یا session پایان یابد باقی می‌مانند.
* **بررسی موفقیت:** همیشه `closed_successfully == True` را تأیید کنید.

---

## 🔗 نمونه‌های استفاده

### 1) لغو اشتراک پایه

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # اشتراک در DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] DOM {symbol}")

        # کمی تحلیل انجام دهید...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} سطح DOM")

        # پس از پایان، لغو اشتراک کنید
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] DOM {symbol} آزاد شد")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) الگوی context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """context manager برای پاک‌سازی خودکار اشتراک DOM"""
    try:
        # اشتراک
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"اشتراک در DOM {symbol} ناموفق بود")

        print(f"[SUBSCRIBED] DOM {symbol}")
        yield
    finally:
        # همیشه هنگام خروج آزاد کن
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM {symbol}")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async with dom_subscription(account, "EURUSD"):
            # DOM اینجا فعال است
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} سطح DOM")
        # DOM اینجا به‌صورت خودکار آزاد می‌شود

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) آزادسازی چند نماد

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # اشتراک در چند نماد
        print("[SUBSCRIBING] در چند نماد...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} مشترک شد")

        # تحلیل انجام دهید...
        await asyncio.sleep(5)

        # آزادسازی همهٔ نمادها
        print("\n[RELEASING] همهٔ اشتراک‌ها...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} آزاد شد")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) مدیریت خطا و پاک‌سازی

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"
    subscribed = False

    try:
        # اشتراک
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] اشتراک در {symbol} ناموفق بود")
            return

        subscribed = True
        print(f"[SUBSCRIBED] DOM {symbol}")

        # انجام تحلیل
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} سطح")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] خطای غیرمنتظره: {e}")

    finally:
        # در صورت اشتراک، همیشه پاک‌سازی کن
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] DOM {symbol} با موفقیت آزاد شد")
                else:
                    print(f"[WARNING] آزادسازی DOM {symbol} ناموفق بود")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) کلاس مدیریت اشتراک

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """اشتراک در DOM همراه با ردیابی"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (کل: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] نتوانست در {symbol} مشترک شود")
            return False

    async def unsubscribe(self, symbol: str):
        """لغو اشتراک از DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} در اشتراک‌های فعال نیست")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (باقی‌مانده: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] نتوانست از {symbol} لغو اشتراک کند")
            return False

    async def release_all(self):
        """آزادسازی همهٔ اشتراک‌های فعال"""
        print(f"[RELEASING] همهٔ {len(self.active_subscriptions)} اشتراک...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] همهٔ اشتراک‌ها آزاد شدند")

    def list_active(self):
        """فهرست همهٔ اشتراک‌های فعال"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # اشتراک در چند نماد
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] اشتراک‌ها: {manager.list_active()}")

        # تحلیل انجام دهید...
        await asyncio.sleep(5)

        # آزادسازی یک نماد مشخص
        await manager.unsubscribe("GBPUSD")

        # آزادسازی همهٔ باقی‌مانده‌ها
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) تابع کمکی عکس موقت DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    تابع کمکی برای دریافت عکس سریع DOM همراه با پاک‌سازی خودکار.
    اشتراک -> دریافت داده -> آزادسازی
    """
    try:
        # اشتراک
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] اشتراک در {symbol} ناموفق بود")
            return None

        # دریافت دادهٔ DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # همیشه آزاد کن
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] خطای پاک‌سازی: {e}")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] در حال دریافت DOM {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  سطوح: {len(dom_data.mql_book_infos)}")
                print(f"  حجم BUY: {buy_volume:.2f} lots")
                print(f"  حجم SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # مکث کوتاه بین عکس‌ها

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 همچنین ببینید

* [MarketBookAdd](./market_book_add.md) - اشتراک در به‌روزرسانی‌های DOM
* [MarketBookGet](./market_book_get.md) - دریافت دادهٔ DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - مدیریت نمادهای Market Watch
