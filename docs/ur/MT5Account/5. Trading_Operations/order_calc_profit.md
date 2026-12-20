# ممکنہ نفع/نقصان کا حساب لگائیں۔

> **درخواست:** منصوبہ بند تجارتی آپریشن کے لیے ممکنہ منافع یا نقصان کا حساب لگائیں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_calc_profit(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradeFunctions`
* **Proto تعریف:** `OrderCalcProfit` (`mt5-term-api-trade-functions.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 1 enum with 9 constants (1 input)

### RPC

* **سروس:** `mt5_term_api.TradeFunctions`
* **میتھڈ:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 اہم نکات

* **یہ کیا ہے۔** کسی تجارت پر عمل کیے بغیر ممکنہ منافع/نقصان کا حساب لگاتا ہے۔
* **آپ کو کیوں چاہیے.** تجارت کی منصوبہ بندی کریں، رسک/انعام کے تناسب کا حساب لگائیں، پوزیشن کا سائز۔
* **اکاؤنٹ کرنسی۔** آپ کے اکاؤنٹ کی کرنسی (USD، EUR، وغیرہ) میں منافع/نقصان لوٹاتا ہے۔

---

## 🎯 مقصد

اسے استعمال کریں:

* تجارت کھولنے سے پہلے نفع/نقصان کا حساب لگائیں۔
* رسک/انعام کے تناسب کا تعین کریں۔
* باہر نکلنے کی آرڈرت عملیوں کی منصوبہ بندی کریں۔
* تمام سمبلوں میں منافع کا موازنہ کریں۔
* مختلف لاٹ سائزز کے لیے پائپ ویلیو کا حساب لگائیں۔
* پورٹ فولیو منافع/نقصان کا تخمینہ

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [order_calc_profit — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**

---

## میتھڈ کا دستخط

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
        Calculates potential profit/loss for a planned trade operation.

        Returns:
            OrderCalcProfitData: The potential profit/loss in account currency.
        """


```

**درخواست کا پیغام:**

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

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `request` | `OrderCalcProfitRequest` | منافع کے حساب کتاب کی درخواست |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

**OrderCalcProfitRequest فیلڈز:**

| Field | Type | Description |
| ------------- | -------------------- | -------------------------------------------------- |
| `order_type` | `ENUM_ORDER_TYPE_TF` | آرڈر کی قسم (enum) |
| `سمبل` | `string` | سمبل کا نام (مثال کے طور پر، "EURUSD") |
| `حجم` | `double` | لاٹ میں تجارتی حجم |
| `کھلی_قیمت` | `double` | داخلہ کی قیمت |
| `close_price` | `double` | باہر نکلنے کی قیمت |

---

## ⬆️ Output

`OrderCalcProfitData` آبجیکٹ لوٹاتا ہے۔

**OrderCalcProfitData فیلڈز:**

| Field | Type | Description |
| -------- | -------- | ---------------------------------------------------------------------------------- |
| `منافع` | `double` | اکاؤنٹ کرنسی میں منافع/نقصان (منفی = نقصان) |

---

## 🧱 متعلقہ enums (Proto سے)

### `ENUM_ORDER_TYPE_TF`

آرڈر کی قسم بتانے کے لیے `OrderCalcProfitRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ------------------------ | ----- | -------------------------------------------------- |
| `ORDER_TYPE_TF_BUY` | 0 | مارکیٹ خرید آرڈر |
| `ORDER_TYPE_TF_SELL` | 1 | مارکیٹ سیل آرڈر |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | سٹاپ کی حد pending آرڈر خریدیں |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | فروخت روکنے کی حد pending آرڈر |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | مخالف پوزیشن سے بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3

```

---


## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **واپسی کوڈ:** کامیابی کے لیے `returned_code == 0` چیک کریں (توثیق کے طریقے 0 استعمال کرتے ہیں، 10009 نہیں)۔
* **مثبت/منفی:** مثبت منافع = فائدہ، منفی منافع = نقصان۔
* **اکاؤنٹ کرنسی:** نتیجہ ہمیشہ اکاؤنٹ کی کرنسی (USD، EUR، وغیرہ) میں ہوتا ہے۔
* **اسپریڈ شامل نہیں:** یہ نظریاتی منافع کا حساب لگاتا ہے - اصل منافع پھیلاؤ اور کمیشن کی وجہ سے مختلف ہوسکتا ہے۔
* **منصوبہ بندی کے لیے استعمال کریں:** تجارت میں داخل ہونے سے پہلے خطرے/انعام کا حساب لگانے کے لیے بہت اچھا ہے۔
* **پائپ ویلیو:** یہ حساب کرنے کے لیے استعمال کریں کہ آپ کے لاٹ سائز کے لیے 1 پِپ کی کتنی قیمت ہے۔

---

## 🔗 استعمال کی مثالیں۔

### 1) خرید تجارت کے منافع کا حساب لگائیں.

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
        # Calculate profit for BUY 0.10 lots EURUSD
        # Entry: 1.10000, Exit: 1.10100 (10 pips profit)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Profit: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())

```

### 2) سیل ٹریڈ کے لیے نقصان کا حساب لگائیں.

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
        # Calculate loss for SELL 0.01 lots EURUSD
        # Entry: 1.10000, Exit: 1.10050 (5 pips loss)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Price went against us
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Loss: ${result.profit:.2f}")  # Will be negative

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())

```

### 3) رسک/انعام کے تناسب کا حساب لگائیں.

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
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # Calculate potential loss (hitting SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculate potential profit (hitting TP)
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
            print("[WARNING] Calculated risk is 0; cannot compute the R:R ratio.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())

```

### 4) پائپ ویلیو کا حساب لگائیں.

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
        # Calculate value of 1 pip for 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip movement
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Symbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())

```

### 5) تمام سمبلوں میں منافع کا موازنہ کریں.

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
        print("Same pip movement (10 pips), same lot size (0.10)")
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

### 6) خطرے کی بنیاد پر پوزیشن کا سائز```python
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
        max_risk = 100.00  # Maximum $100 risk
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Test different lot sizes to find appropriate size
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

            print(f"Volume: {volume} lots -> Risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Even the minimum volume exceeds the ${max_risk} max risk")
        else:
            print(f"\n[RECOMMENDATION] Use {recommended_size} lots for max ${max_risk} risk")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())

```

---

## 📚 یہ بھی دیکھیں

* [OrderCalcMargin](./order_calc_margin.md) - مطلوبہ مارجن کا حساب لگائیں
* [OrderCheck](./order_check.md) - بھیجنے سے پہلے آرڈر کی توثیق کریں
* [OrderSend](./order_send.md) - مارکیٹ یا pending آرڈر بھیجیں
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - موجودہ قیمتیں حاصل کریں