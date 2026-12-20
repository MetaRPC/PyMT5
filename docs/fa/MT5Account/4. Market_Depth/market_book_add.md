# اشتراک در عمق بازار (DOM)

> **درخواست:** اشتراک در به‌روزرسانی‌های عمق بازار (دفتر سفارش‌ها) برای یک نماد.

**اطلاعات API:**

* **Python API:** `MT5Account.market_book_add(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `MarketBookAdd` (تعریف‌شده در `mt5-term-api-market-info.proto`)
* **enumها در این متد:** ۰ enum (نتیجهٔ bool ساده)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        بازکردن عمق بازار (DOM) برای یک نماد و اشتراک در به‌روزرسانی‌ها.

        مقدار بازگشتی:
            MarketBookAddData: نتیجهٔ اشتراک.
        """
```

**پیام درخواست:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 ورودی

| پارامتر              | نوع                            | توضیح                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | نام نماد (مثلاً "EURUSD")                      |
| `deadline`           | `Optional[datetime]`           | مهلت زمانی برای عملیات (اختیاری)               |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد لغو درخواست (اختیاری)                   |

---

## ⬆️ خروجی

شیء `MarketBookAddData` را بازمی‌گرداند.

**فیلدهای MarketBookAddData:**

| فیلد                   | نوع    | توضیح                                |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | در صورت موفقیت اشتراک True است        |

---

## 💬 فقط نکات ضروری

* **چیست.** در داده‌های بازار سطح ۲ (دفتر سفارش‌ها) برای یک نماد مشترک می‌شود.
* **چرا به آن نیاز دارید.** پیش از آنکه بتوانید `market_book_get` را برای دریافت داده‌های DOM فراخوانی کنید الزامی است.
* **اشتراک یک‌باره.** برای هر نماد یک‌بار فراخوانی کنید، سپس از `market_book_get` برای واکشی داده‌ها استفاده کنید.

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* اشتراک در به‌روزرسانی‌های عمق بازار (DOM)
* فعال‌سازی دسترسی به داده‌های سطح ۲ برای یک نماد
* آماده‌سازی برای تحلیل دفتر سفارش‌ها
* نظارت بر سطوح نقدینگی Bid/Ask
* تحلیل ریزساختار بازار

---

## 📚 آموزش

برای توضیح دقیق خط‌به‌خط همراه با نمونه‌ها، ببینید:
**[market_book_add - نحوهٔ کار](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی با اتصال مجدد خودکار از طریق `execute_with_reconnect` دارند.
* **اشتراک الزامی است:** باید این را پیش از `market_book_get` فراخوانی کنید.
* **نماد باید انتخاب شده باشد:** پیش از اشتراک مطمئن شوید نماد در Market Watch است.
* **پشتیبانی کارگزار:** همهٔ کارگزاران داده‌های DOM را ارائه نمی‌دهند.
* **پاک‌سازی منابع:** پس از اتمام `market_book_release` را برای لغو اشتراک فراخوانی کنید.
* **یک اشتراک:** فقط کافی است برای هر نماد یک‌بار مشترک شوید.
* **بررسی موفقیت:** همیشه `opened_successfully == True` را تأیید کنید.

---

## 🔗 نمونه‌های استفاده

### ۱) اشتراک در DOM برای EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # اشتراک در DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] اشتراک در DOM نماد EURUSD انجام شد")
        else:
            print(f"[FAILED] اشتراک در DOM انجام نشد")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### ۲) اشتراک و تأیید

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # ابتدا مطمئن شوید نماد در Market Watch انتخاب شده است
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] نماد {symbol} در Market Watch انتخاب شد")

        # اکنون در DOM مشترک شوید
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] اشتراک در DOM نماد {symbol} با موفقیت انجام شد")

            # تأیید با دریافت داده‌های DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM دارای {len(dom_data.mql_book_infos)} سطح است")
        else:
            print(f"[2] اشتراک در DOM ناموفق بود")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### ۳) اشتراک در چند نماد

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - اشتراک DOM انجام شد")
            else:
                print(f"[FAIL] {symbol} - اشتراک انجام نشد")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### ۴) اشتراک با مدیریت خطا

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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

    try:
        # اشتراک در DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] اشتراک در DOM نماد {symbol} انجام شد")
            return True
        else:
            print(f"[WARNING] اشتراک مقدار false بازگرداند")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] خطای غیرمنتظره: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### ۵) بررسی پشتیبانی DOM کارگزار

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("در حال بررسی پشتیبانی DOM برای نمادها:\n")
        print(f"{'نماد':<10} {'پشتیبانی DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # تلاش برای دریافت داده‌های DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'بله ('+str(len(dom_data.mql_book_infos))+' سطح)':<15}")
                    else:
                        print(f"{symbol:<10} {'بدون داده':<15}")

                    # پاک‌سازی
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'پشتیبانی نمی‌شود':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'خطا':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### ۶) اشتراک و نظارت بر DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """اشتراک و نظارت بر DOM به مدت مشخص‌شده"""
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
        # اشتراک در DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] اشتراک در DOM نماد {symbol} انجام نشد")
            return

        print(f"[SUBSCRIBED] نظارت بر DOM نماد {symbol} به مدت {duration} ثانیه\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # دریافت وضعیت فعلی DOM
            dom_data = await account.market_book_get(symbol)

            # پاک‌کردن صفحه
            print("\033[2J\033[H")

            print(f"=== عمق بازار {symbol} ===")
            print(f"کل سطوح: {len(dom_data.mql_book_infos)}\n")

            print(f"{'نوع':<10} {'قیمت':<15} {'حجم':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # نمایش ۱۰ سطح اول
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # به‌روزرسانی هر ثانیه

        # لغو اشتراک پس از اتمام
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] نظارت بر DOM نماد {symbol} متوقف شد")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 همچنین ببینید

* [MarketBookGet](./market_book_get.md) - دریافت داده‌های فعلی DOM
* [MarketBookRelease](./market_book_release.md) - لغو اشتراک از DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - افزودن نماد به Market Watch
