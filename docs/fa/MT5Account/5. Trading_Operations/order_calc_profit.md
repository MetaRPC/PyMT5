# محاسبهٔ سود/زیان بالقوه

> **درخواست:** محاسبهٔ سود یا زیان بالقوه برای یک عملیات معاملاتی برنامه‌ریزی‌شده.

**اطلاعات API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradeFunctions`
* **تعریف Proto:** `OrderCalcProfit` (تعریف‌شده در `mt5-term-api-trade-functions.proto`)
* **enumها در این متد:** 1 enum با 9 ثابت (1 ورودی)

### RPC

* **سرویس:** `mt5_term_api.TradeFunctions`
* **متد:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 فقط نکات ضروری

* **چیست.** سود/زیان بالقوه برای یک معامله را بدون اجرای آن محاسبه می‌کند.
* **چرا لازم است.** برنامه‌ریزی معاملات، محاسبهٔ نسبت‌های ریسک/پاداش، تعیین اندازهٔ موقعیت.
* **ارز حساب.** سود/زیان را برحسب ارز حساب شما برمی‌گرداند (USD، EUR و غیره).

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* محاسبهٔ سود/زیان پیش از باز کردن معامله
* تعیین نسبت ریسک/پاداش
* برنامه‌ریزی راهبردهای خروج
* مقایسهٔ سودآوری در نمادهای مختلف
* محاسبهٔ ارزش pip برای اندازه‌های مختلف lot
* پیش‌بینی سود/زیان پرتفوی

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[OrderCalcProfit - چگونه کار می‌کند](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        سود/زیان بالقوه برای یک عملیات معاملاتی برنامه‌ریزی‌شده را محاسبه می‌کند.

        Returns:
            OrderCalcProfitData: سود/زیان بالقوه برحسب ارز حساب.
        """
```

**پیام درخواست:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | درخواست محاسبهٔ سود                    |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

**فیلدهای OrderCalcProfitRequest:**

| فیلد         | نوع                 | توضیح                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | نوع سفارش (enum)                    |
| `symbol`      | `string`             | نام نماد (مثلاً "EURUSD")         |
| `volume`      | `double`             | حجم معامله برحسب lots                 |
| `open_price`  | `double`             | قیمت ورود                          |
| `close_price` | `double`             | قیمت خروج                           |

---

## ⬆️ خروجی

شیء `OrderCalcProfitData` را برمی‌گرداند.

**فیلدهای OrderCalcProfitData:**

| فیلد    | نوع     | توضیح                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | سود/زیان برحسب ارز حساب (منفی = زیان) |

---

## 🧱 enumهای مرتبط (از proto)

### `ENUM_ORDER_TYPE_TF`

در `OrderCalcProfitRequest` برای مشخص کردن نوع سفارش استفاده می‌شود.

| نام ثابت            | مقدار | توضیح                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | سفارش خرید در بازار                     |
| `ORDER_TYPE_TF_SELL`        | 1     | سفارش فروش در بازار                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | سفارش معلق خرید limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | سفارش معلق فروش limit             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | سفارش معلق خرید stop               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | سفارش معلق فروش stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | سفارش معلق خرید stop limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | سفارش معلق فروش stop limit        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | بستن با موقعیت مخالف           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# دسترسی به مقادیر enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **کد بازگشتی:** برای موفقیت `returned_code == 0` را بررسی کنید (متدهای اعتبارسنجی از 0 استفاده می‌کنند، نه 10009).
* **مثبت/منفی:** سود مثبت = سود، سود منفی = زیان.
* **ارز حساب:** نتیجه همیشه برحسب ارز حساب است (USD، EUR و غیره).
* **بدون احتساب Spread:** این سود نظری را محاسبه می‌کند - سود واقعی ممکن است به‌دلیل spread و کمیسیون‌ها متفاوت باشد.
* **برای برنامه‌ریزی:** برای محاسبهٔ ریسک/پاداش پیش از ورود به معاملات عالی است.
* **ارزش pip:** برای محاسبهٔ ارزش 1 pip برای اندازهٔ lot خود استفاده کنید.

---

## 🔗 نمونه‌های استفاده

### 1) محاسبهٔ سود برای یک معاملهٔ BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # محاسبهٔ سود برای BUY 0.10 lots EURUSD
        # ورود: 1.10000، خروج: 1.10100 (10 pips سود)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  ورود: 1.10000")
        print(f"  خروج: 1.10100")
        print(f"  حجم: 0.10 lots")
        print(f"  سود: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) محاسبهٔ زیان برای یک معاملهٔ SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # محاسبهٔ زیان برای SELL 0.01 lots EURUSD
        # ورود: 1.10000، خروج: 1.10050 (5 pips زیان)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # قیمت برخلاف ما حرکت کرد
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  ورود: 1.10000")
        print(f"  خروج: 1.10050")
        print(f"  حجم: 0.01 lots")
        print(f"  زیان: ${result.profit:.2f}")  # منفی خواهد بود

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) محاسبهٔ نسبت ریسک/پاداش

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL برابر 5 pips
        take_profit = 1.10100  # TP برابر 10 pips

        # محاسبهٔ زیان بالقوه (برخورد با SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # محاسبهٔ سود بالقوه (برخورد با TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] ریسک محاسبه‌شده 0 است؛ نمی‌توان نسبت R:R را محاسبه کرد.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  ورود: {entry}")
        print(f"  SL: {stop_loss} (ریسک: ${risk:.2f})")
        print(f"  TP: {take_profit} (پاداش: ${reward:.2f})")
        print(f"  نسبت R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) محاسبهٔ ارزش pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # محاسبهٔ ارزش 1 pip برای 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # حرکت 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  نماد: EURUSD")
        print(f"  حجم: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) مقایسهٔ سودآوری در نمادهای مختلف

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("حرکت pip یکسان (10 pips)، اندازهٔ lot یکسان (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) تعیین اندازهٔ موقعیت بر اساس ریسک

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # حداکثر ریسک $100
        entry = 1.10000
        stop_loss = 1.09950  # SL برابر 5 pips

        # آزمایش اندازه‌های مختلف lot برای یافتن اندازهٔ مناسب
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"حجم: {volume} lots -> ریسک: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] حتی حداقل حجم نیز از حداکثر ریسک ${max_risk} فراتر می‌رود")
        else:
            print(f"\n[RECOMMENDATION] برای حداکثر ریسک ${max_risk} از {recommended_size} lots استفاده کنید")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 همچنین ببینید

* [OrderCalcMargin](./order_calc_margin.md) - محاسبهٔ مارجین موردنیاز
* [OrderCheck](./order_check.md) - اعتبارسنجی سفارش پیش از ارسال
* [OrderSend](./order_send.md) - ارسال سفارش‌های بازاری یا معلق
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - دریافت قیمت‌های کنونی
