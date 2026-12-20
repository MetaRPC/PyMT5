# MT5Account - عمق بازار (Market Depth) - مرور کلی

> اشتراک، دریافت و مدیریت داده‌های عمق بازار (DOM): نظارت بر دفتر سفارش‌ها، تحلیل نقدینگی، ردیابی سطوح Bid/Ask.

## 📁 محتوای این بخش

### عملیات DOM

* **[market_book_add](./market_book_add.md)** - اشتراک در به‌روزرسانی‌های DOM برای یک نماد.
* **[market_book_get](./market_book_get.md)** - دریافت داده‌های فعلی DOM.
* **[market_book_release](./market_book_release.md)** - لغو اشتراک از به‌روزرسانی‌های DOM.

---

## 📚 آموزش‌های گام‌به‌گام

**نکته:** همهٔ عملیات DOM متدهای async هستند. برای نمونه‌های دقیق به صفحات هر متد مراجعه کنید.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - نمونه‌های اشتراک
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - الگوهای تحلیل DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - نمونه‌های پاک‌سازی منابع

---

## 🧭 به زبان ساده

* **market_book_add** -> **اشتراک** در داده‌های بازار سطح ۲ (دفتر سفارش‌ها).
* **market_book_get** -> **دریافت** عکس فوری فعلی DOM همراه با سطوح Bid/Ask.
* **market_book_release** -> **لغو اشتراک** و آزادسازی منابع پس از اتمام.

> قاعدهٔ سرانگشتی: **یک‌بار مشترک شوید** با `market_book_add`، **مکرراً نظرسنجی کنید** با `market_book_get`، **پاک‌سازی کنید** با `market_book_release`.

---

## انتخاب سریع

| اگر نیاز دارید به...                              | استفاده کنید از       | مقدار بازگشتی              | ورودی‌های کلیدی                     |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| اشتراک در به‌روزرسانی‌های DOM                     | `market_book_add`     | MarketBookAddData          | symbol                              |
| دریافت عکس فوری فعلی دفتر سفارش‌ها                | `market_book_get`     | MarketBookGetData          | symbol                              |
| لغو اشتراک از DOM                                | `market_book_release` | MarketBookReleaseData      | symbol                              |
| تحلیل نقدینگی Bid/Ask                             | `market_book_get`     | MarketBookGetData          | symbol                              |
| نظارت بر جریان سفارش‌ها                           | `market_book_get`     | MarketBookGetData          | symbol (در حلقه)                    |
| یافتن سطوح حمایت/مقاومت                           | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ ارجاعات متقابل و نکات مهم

* **پشتیبانی کارگزار:** همهٔ کارگزاران داده‌های DOM را ارائه نمی‌دهند - با کارگزار خود بررسی کنید.
* **اشتراک الزامی است:** باید `market_book_add` را پیش از `market_book_get` فراخوانی کنید.
* **نماد باید انتخاب شده باشد:** پیش از اشتراک مطمئن شوید نماد در Market Watch است.
* **همیشه آزاد کنید:** پس از اتمام `market_book_release` را برای آزادسازی منابع فراخوانی کنید.
* **داده خالی:** اگر داده‌ای از DOM موجود نباشد یا مشترک نشده باشید، فهرست خالی بازمی‌گرداند.
* **متدهای async:** همهٔ عملیات DOM به‌صورت async هستند - از `await` استفاده کنید.
* **اتصال مجدد خودکار:** همهٔ متدها اتصال مجدد داخلی از طریق `execute_with_reconnect` دارند.
* **بر مبنای هر نماد:** هر نماد را جداگانه مشترک/لغو اشتراک کنید.
* **enum نوع:** در `MrpcMqlBookInfo`، نوع‌های 0 و 2 = سفارش‌های SELL، نوع‌های 1 و 3 = سفارش‌های BUY.
* **فیلدهای حجم:** از `volume_real` (double) به‌جای `volume` (int64) استفاده کنید.
* **داده‌های بلادرنگ:** DOM به‌صورت بلادرنگ به‌روز می‌شود، برای نظارت `market_book_get` را مکرراً فراخوانی کنید.

---

## 🟢 قطعه‌کدهای حداقلی

```python
import asyncio
from MetaRpcMT5 import MT5Account

# اشتراک در DOM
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
        # اشتراک در DOM نماد EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] اشتراک در DOM نماد EURUSD انجام شد")
        else:
            print(f"[FAILED] اشتراک انجام نشد")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# دریافت داده‌های DOM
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
        # ابتدا مشترک شوید
        await account.market_book_add("EURUSD")

        # دریافت عکس فوری DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] نماد EURUSD دارای {len(dom_data.mql_book_infos)} سطح است")

        for entry in dom_data.mql_book_infos[:5]:  # نمایش ۵ مورد اول
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} حجم: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# لغو اشتراک از DOM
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
        # اشتراک
        await account.market_book_add("EURUSD")

        # انجام تحلیل...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} سطح")

        # لغو اشتراک پس از اتمام
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM آزاد شد")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# گردش‌کار کامل DOM
async def dom_workflow():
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
        # ۱. اشتراک در DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] اشتراک در {symbol} انجام نشد")
            return

        print(f"[1] اشتراک در DOM نماد {symbol} انجام شد")

        # ۲. نظارت بر DOM به مدت ۱۰ ثانیه
        print(f"[2] در حال نظارت بر DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # محاسبهٔ نقدینگی
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] سطوح: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # ۳. لغو اشتراک
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM با موفقیت آزاد شد")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# تحلیل اسپرد Bid/Ask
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

        # تفکیک سفارش‌های خرید و فروش
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  بهترین Bid: {best_bid.price:.5f}")
            print(f"  بهترین Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # پاک‌سازی
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# نظارت بر چند نماد
async def monitor_multiple_symbols():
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
        # اشتراک در همهٔ نمادها
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # نظارت بر همهٔ نمادها
        print("\n[MONITORING] DOM برای همهٔ نمادها:")

        for _ in range(5):  # نظارت به مدت ۵ تکرار
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} سطوح: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # لغو اشتراک از همهٔ نمادها
        print("\n[RELEASING] همهٔ اشتراک‌ها...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# مدیر زمینه برای پاک‌سازی خودکار
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """مدیر زمینه برای پاک‌سازی خودکار اشتراک DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"اشتراک در DOM نماد {symbol} ناموفق بود")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # DOM هنگام خروج به‌طور خودکار آزاد می‌شود
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} سطح")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# یافتن سطوح کلیدی نقدینگی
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

        # یافتن ۵ سطح برتر از نظر حجم
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - ۵ سطح برتر از نظر حجم:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # پاک‌سازی
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 همچنین ببینید

* **نمادها:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - افزودن نماد به Market Watch پیش از اشتراک
* **قیمت‌ها:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - دریافت قیمت‌های tick فعلی
* **استریم:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - استریم tick بلادرنگ
