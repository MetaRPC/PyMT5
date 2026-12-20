# محاسبهٔ مارجین موردنیاز

> **درخواست:** محاسبهٔ مارجین موردنیاز برای یک عملیات معاملاتی برنامه‌ریزی‌شده.

**اطلاعات API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradeFunctions`
* **تعریف Proto:** `OrderCalcMargin` (تعریف‌شده در `mt5-term-api-trade-functions.proto`)
* **enumها در این متد:** 1 enum با 9 ثابت (1 ورودی)

### RPC

* **سرویس:** `mt5_term_api.TradeFunctions`
* **متد:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 فقط نکات ضروری

* **چیست.** مارجین موردنیاز برای یک معامله را بدون اجرای آن محاسبه می‌کند.
* **چرا لازم است.** برنامه‌ریزی اندازهٔ موقعیت و مدیریت ریسک.
* **ارز حساب.** مارجین را برحسب ارز حساب شما برمی‌گرداند (USD، EUR و غیره).

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* محاسبهٔ نیازمندی‌های مارجین پیش از معامله
* تعیین حداکثر اندازهٔ موقعیت برای مارجین موجود
* برنامه‌ریزی چند موقعیت
* محاسبات مدیریت ریسک
* تحلیل مارجین پرتفوی
* مقایسهٔ نیازمندی‌های مارجین در نمادهای مختلف

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[OrderCalcMargin - چگونه کار می‌کند](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        مارجین موردنیاز برای یک عملیات معاملاتی برنامه‌ریزی‌شده را محاسبه می‌کند.

        Returns:
            OrderCalcMarginData: مارجین موردنیاز برحسب ارز حساب.
        """
```

**پیام درخواست:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | درخواست محاسبهٔ مارجین                    |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

**فیلدهای OrderCalcMarginRequest:**

| فیلد        | نوع                    | توضیح                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | نام نماد (مثلاً "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | نوع سفارش (enum)                    |
| `volume`     | `double`                | حجم معامله برحسب lots                 |
| `open_price` | `double`                | قیمت باز شدن سفارش                     |

---

## ⬆️ خروجی

شیء `OrderCalcMarginData` را همراه با محاسبهٔ مارجین برمی‌گرداند.

**فیلدهای OrderCalcMarginData:**

| فیلد    | نوع     | توضیح                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | مارجین موردنیاز برحسب ارز حساب  |

---

## 🧱 enumهای مرتبط (از proto)

### `ENUM_ORDER_TYPE_TF`

در `OrderCalcMarginRequest` برای مشخص کردن نوع سفارش جهت محاسبهٔ مارجین استفاده می‌شود.

| نام ثابت                 | مقدار | توضیح                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | سفارش خرید در بازار                     |
| `ORDER_TYPE_TF_SELL`          | 1     | سفارش فروش در بازار                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | سفارش معلق خرید limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | سفارش معلق فروش limit             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | سفارش معلق خرید stop               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | سفارش معلق فروش stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | سفارش معلق خرید stop limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | سفارش معلق فروش stop limit        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | بستن با موقعیت مخالف           |

**استفاده:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# دسترسی به مقادیر enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **بدون اجرا:** این متد فقط مارجین را محاسبه می‌کند و سفارش‌ها را اجرا نمی‌کند.
* **درخواست یکسان:** از ساختار درخواست یکسان با `order_send` استفاده می‌کند.
* **تأثیر اهرم:** نتیجه به اهرم نماد و تنظیمات حساب بستگی دارد.
* **محاسبهٔ بی‌درنگ:** برای محاسبه از قیمت‌های کنونی بازار استفاده می‌کند.
* **متفاوت از order_check:** این فقط مارجین را برمی‌گرداند، `order_check` کل سفارش را اعتبارسنجی می‌کند.

---

## 🔗 نمونه‌های استفاده

### 1) محاسبهٔ مارجین برای یک معامله

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # محاسبهٔ مارجین برای 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] محاسبهٔ مارجین:")
        print(f"  نماد: EURUSD")
        print(f"  حجم: 0.10 lots")
        print(f"  مارجین موردنیاز: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) مقایسهٔ مارجین در نمادهای مختلف

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"نیازمندی‌های مارجین برای {volume} lots:\n")
        print(f"{'نماد':<10} {'مارجین':<15}")
        print("-" * 30)

        for symbol in symbols:
            # مارجین به قیمت واقعی و مشخصات نماد بستگی دارد:
            # از نرخ کنونی استفاده کنید، نه قیمت ثابت.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) محاسبهٔ حداکثر اندازهٔ موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """محاسبهٔ حداکثر اندازهٔ موقعیت با استفاده از X% از مارجین آزاد"""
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
        # دریافت مارجین موجود
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"محاسبهٔ حداکثر موقعیت برای {symbol}:")
        print(f"  مارجین آزاد: ${summary.account_margin_free:,.2f}")
        print(f"  استفاده از {margin_percent}% = ${available_margin:,.2f}\n")

        # مارجین به قیمت واقعی نماد بستگی دارد؛ از نرخ کنونی استفاده کنید.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # جست‌وجوی دودویی برای حداکثر حجم
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] حداکثر اندازهٔ موقعیت: {best_volume:.2f} lots")

        # تأیید محاسبهٔ نهایی
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  مارجین موردنیاز: ${final_result.margin:,.2f}")
        print(f"  مصرف مارجین: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) محاسبهٔ مارجین پرتفوی

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # پرتفوی برنامه‌ریزی‌شده
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # دریافت وضعیت کنونی حساب
        summary = await account.account_summary()

        print(f"تحلیل مارجین پرتفوی\n")
        print(f"وضعیت کنونی:")
        print(f"  موجودی: ${summary.account_balance:,.2f}")
        print(f"  مارجین آزاد: ${summary.account_margin_free:,.2f}\n")

        print(f"معاملات برنامه‌ریزی‌شده:")
        print(f"{'نماد':<10} {'حجم':<10} {'مارجین':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'کل':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # بررسی اینکه آیا پرتفوی جا می‌شود
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] پرتفوی جا می‌شود!")
            print(f"  مصرف مارجین: {usage_percent:.1f}%")
            print(f"  مارجین آزاد باقی‌مانده: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] مارجین ناکافی!")
            print(f"  موردنیاز: ${total_margin:,.2f}")
            print(f"  موجود: ${summary.account_margin_free:,.2f}")
            print(f"  کسری: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) تعیین اندازهٔ موقعیت بر اساس مصرف مارجین

> **نکته:** مارجین موردنیاز **حداکثر زیان** معامله نیست. این مثال **مصرف مارجین** را به‌صورت درصدی از موجودی محدود می‌کند؛ برای تعیین اندازه بر اساس ریسک واقعی (زیان بالقوه تا Stop Loss) از `order_calc_profit` با قیمت SL خود استفاده کنید.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """تعیین اندازهٔ موقعیت با محدود کردن مصرف مارجین به X% از موجودی"""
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
        # دریافت موجودی حساب
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # مارجین به قیمت واقعی نماد بستگی دارد؛ از نرخ کنونی استفاده کنید.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"تعیین اندازهٔ موقعیت بر اساس مصرف مارجین برای {symbol}:")
        print(f"  موجودی حساب: ${summary.account_balance:,.2f}")
        print(f"  حداکثر مصرف مارجین: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # آزمایش حجم‌های مختلف
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'حجم':<10} {'مارجین':<15} {'% موجودی':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) کلاس کمکی محاسبه‌گر مارجین

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # کش کردن محاسبات

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """دریافت مارجین با کش"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # مارجین به قیمت واقعی نماد بستگی دارد؛ از نرخ کنونی استفاده کنید.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """محاسبهٔ اهرم مؤثر برای نماد.

        contract_size اندازهٔ قرارداد نماد است (100000 فقط برای جفت‌های
        FX استاندارد)؛ برای سایر ابزارها اندازهٔ قرارداد واقعی نماد را پاس دهید.
        """
        # قیمت کنونی (symbol_info_tick مستقیماً tick را برمی‌گرداند)
        tick = await self.account.symbol_info_tick(symbol)

        # محاسبهٔ مارجین برای حجم داده‌شده
        margin = await self.get_margin(symbol, volume)

        # ارزش قرارداد = قیمت * contract_size * حجم
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # محاسبهٔ مارجین
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"مارجین برای 0.10 lots EURUSD: ${margin:,.2f}")

        # محاسبهٔ اهرم
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"اهرم مؤثر: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 همچنین ببینید

* [OrderCheck](./order_check.md) - اعتبارسنجی کامل سفارش (شامل مارجین)
* [OrderCalcProfit](./order_calc_profit.md) - محاسبهٔ سود/زیان بالقوه
* [OrderSend](./order_send.md) - اجرای سفارش‌ها
* [AccountSummary](../1.%20Account_Information/account_summary.md) - دریافت اطلاعات مارجین حساب
