# دریافت دادهٔ عمق بازار

> **درخواست:** بازیابی دادهٔ کنونی Depth of Market (order book) برای یک نماد مشترک‌شده.

**اطلاعات API:**

* **Python API:** `MT5Account.market_book_get(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `MarketBookGet` (تعریف‌شده در `mt5-term-api-market-info.proto`)
* **enumها در این متد:** 1 enum با 4 ثابت (1 خروجی)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        دادهٔ کنونی Depth of Market (DOM) را برای یک نماد دریافت می‌کند.

        Returns:
            MarketBookGetData: فهرستی از ورودی‌های order book برای DOM نماد.
        """
```

**پیام درخواست:**

```protobuf
MarketBookGetRequest {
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

شیء `MarketBookGetData` را برمی‌گرداند.

**فیلدهای MarketBookGetData:**

| فیلد                  | نوع                     | توضیح                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | فهرست ورودی‌های order book           |

**فیلدهای MrpcMqlBookInfo:**

| فیلد                  | نوع      | توضیح                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | نوع سفارش (enum)                   |
| `price`                | `double`  | سطح قیمت                          |
| `volume`               | `int64`   | حجم برحسب lots (قدیمی)              |
| `volume_real`          | `double`  | حجم واقعی برحسب lots                  |

---

## 🧱 enumهای مرتبط (از proto)

### `BookType`

در `MrpcMqlBookInfo` برای نشان دادن نوع ورودی order book استفاده می‌شود.

| نام ثابت           | مقدار | توضیح                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | سفارش فروش                           |
| `BOOK_TYPE_BUY`         | 1     | سفارش خرید                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | سفارش فروش به قیمت بازار           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | سفارش خرید به قیمت بازار            |

**استفاده:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# دسترسی به مقادیر enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 فقط نکات ضروری

* **چیست.** دادهٔ کنونی بازار Level 2 (order book) را برای یک نماد بازیابی می‌کند.
* **چرا لازم است.** تحلیل عمق بازار، نقدینگی bid/ask، و جریان سفارش‌ها.
* **نیازمند اشتراک.** ابتدا باید `market_book_add` را فراخوانی کنید.

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* دریافت عکس کنونی DOM
* تحلیل سطوح نقدینگی bid/ask
* پایش عمق order book
* شناسایی نواحی حمایت/مقاومت
* محاسبهٔ حجم در سطوح قیمت
* تشخیص سفارش‌های بزرگ (تشخیص iceberg)
* تحلیل ریزساختار بازار

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[MarketBookGet - چگونه کار می‌کند](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **نیازمند اشتراک:** پیش از این متد باید `market_book_add` را فراخوانی کنید.
* **دادهٔ خالی:** اگر دادهٔ DOM موجود نباشد فهرست خالی برمی‌گرداند.
* **پشتیبانی کارگزار:** همهٔ کارگزاران دادهٔ DOM ارائه نمی‌دهند.
* **عکس بی‌درنگ:** وضعیت کنونی را در لحظهٔ درخواست برمی‌گرداند.
* **فیلدهای حجم:** به‌جای `volume` (int64) از `volume_real` (double) استفاده کنید.
* **سطوح قیمت:** بر اساس قیمت مرتب شده‌اند (بهترین bid/ask ابتدا).

---

## 🔗 نمونه‌های استفاده

### 1) دریافت دادهٔ کنونی DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # ابتدا، به DOM مشترک شوید
        await account.market_book_add("EURUSD")

        # دریافت دادهٔ DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] عمق بازار EURUSD:")
        print(f"کل سطوح: {len(dom_data.mql_book_infos)}\n")

        print(f"{'نوع':<10} {'قیمت':<15} {'حجم':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # نمایش 10 سطح اول
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) تحلیل spread bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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

        # اشتراک و دریافت DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] دادهٔ DOM برای {symbol} موجود نیست")
            return

        # جداسازی سفارش‌های خرید و فروش
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  بهترین Bid: {best_bid.price:.5f} (حجم: {best_bid.volume_real:.2f})")
            print(f"  بهترین Ask: {best_ask.price:.5f} (حجم: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) محاسبهٔ کل نقدینگی

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # محاسبهٔ کل حجم بر اساس سمت
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  کل سطوح DOM: {len(dom_data.mql_book_infos)}")
        print(f"  حجم سمت BUY: {buy_volume:.2f} lots")
        print(f"  حجم سمت SELL: {sell_volume:.2f} lots")
        print(f"  کل حجم: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] نقدینگی قوی سمت BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] نقدینگی قوی سمت SELL")
            else:
                print("  [SIGNAL] نقدینگی متوازن")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) یافتن سطوح حمایت/مقاومت

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # یافتن 5 سطح برتر از نظر حجم
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - سطوح با بیشترین حجم:\n")
        print(f"{'رتبه':<6} {'نوع':<10} {'قیمت':<15} {'حجم':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] خوشه‌های حجم بزرگ ممکن است به‌عنوان حمایت/مقاومت عمل کنند")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) پایش عدم‌توازن DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """پایش عدم‌توازن DOM برای مدت مشخص"""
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

        await account.market_book_add(symbol)
        print(f"[MONITORING] عدم‌توازن DOM {symbol} برای {duration} ثانیه\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # محاسبهٔ عدم‌توازن
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # پاک کردن صفحه
                print("\033[2J\033[H")

                print(f"=== عدم‌توازن DOM {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nعدم‌توازن: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] فشار قوی BUY")
                elif imbalance < -20:
                    print("\n[SIGNAL] فشار قوی SELL")
                else:
                    print("\n[SIGNAL] بازار متوازن")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] پایش به پایان رسید")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) تحلیل حجم در قیمت (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # گروه‌بندی حجم در بازه‌های قیمت (مثلاً بازه‌های 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # گرد کردن قیمت به نزدیک‌ترین bin
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # مرتب‌سازی بر اساس قیمت
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} (binهای {pip_range} pip)\n")
        print(f"{'بازهٔ قیمت':<20} {'حجم':<15} {'نمودار':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # نمایش 15 bin برتر
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 همچنین ببینید

* [MarketBookAdd](./market_book_add.md) - اشتراک در به‌روزرسانی‌های DOM
* [MarketBookRelease](./market_book_release.md) - لغو اشتراک از DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - دریافت قیمت‌های tick کنونی
