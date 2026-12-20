# مطلوبہ مارجن کا حساب لگائیں۔

> **درخواست:** ایک منصوبہ بند تجارتی آپریشن کے لیے درکار مارجن کا حساب لگائیں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_calc_margin(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradeFunctions`
* **Proto تعریف:** `OrderCalcMargin` (`mt5-term-api-trade-functions.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 1 enum with 9 constants (1 input)

### RPC

* **سروس:** `mt5_term_api.TradeFunctions`
* **میتھڈ:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 اہم نکات

* **یہ کیا ہے۔** تجارت کے لیے مطلوبہ مارجن کا حساب لگاتا ہے بغیر اس پر عمل کیے۔
* **آپ کو کیوں چاہیے.** پوزیشن کے سائز اور رسک مینجمنٹ کی منصوبہ بندی کریں۔
* **اکاؤنٹ کرنسی۔** آپ کے اکاؤنٹ کی کرنسی (USD، EUR، وغیرہ) میں مارجن لوٹاتا ہے۔

---

## 🎯 مقصد

اسے استعمال کریں:

* ٹریڈنگ سے پہلے مارجن کی ضروریات کا حساب لگائیں۔
* دستیاب مارجن کے لیے زیادہ سے زیادہ پوزیشن سائز کا تعین کریں۔
* متعدد عہدوں کی منصوبہ بندی کریں۔
* رسک مینجمنٹ کے حساب کتاب
* پورٹ فولیو مارجن کا تجزیہ
* سمبلوں میں مارجن کی ضروریات کا موازنہ کریں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [order_calc_margin — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**

---

## میتھڈ کا دستخط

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
        Calculates the margin required for a planned trade operation.

        Returns:
            OrderCalcMarginData: The required margin in account currency.
        """


```

**درخواست کا پیغام:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `request` | `OrderCalcMarginRequest` | مارجن کے حساب کتاب کی درخواست |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

**OrderCalcMarginRequest فیلڈز:**

| Field | Type | Description |
| ------------ | ------------------------ | -------------------------------------------------- |
| `سمبل` | `string` | سمبل کا نام (مثال کے طور پر، "EURUSD") |
| `order_type` | `ENUM_ORDER_TYPE_TF` | آرڈر کی قسم (enum) |
| `حجم` | `double` | لاٹ میں تجارتی حجم |
| `کھلی_قیمت` | `double` | آرڈر کھلی قیمت |

---

## ⬆️ Output

مارجن کیلکولیشن کے ساتھ `OrderCalcMarginData` آبجیکٹ لوٹاتا ہے۔

**OrderCalcMarginData فیلڈز:**

| Field | Type | Description |
| -------- | -------- | -------------------------------------------------- |
| `مارجن` | `double` | اکاؤنٹ کرنسی میں مطلوبہ مارجن |

---

## 🧱 متعلقہ enums (Proto سے)

### `ENUM_ORDER_TYPE_TF`

مارجن کیلکولیشن کے لیے آرڈر کی قسم بتانے کے لیے `OrderCalcMarginRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ------------------------------------------ | ----- | -------------------------------------------------- |
| `ORDER_TYPE_TF_BUY` | 0 | مارکیٹ خرید آرڈر |
| `ORDER_TYPE_TF_SELL` | 1 | مارکیٹ سیل آرڈر |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6 | سٹاپ کی حد pending آرڈر خریدیں |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7 | فروخت روکنے کی حد pending آرڈر |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | مخالف پوزیشن سے بند |

**استعمال:**

```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1

```

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **کوئی عمل درآمد نہیں:** یہ میتھڈ صرف مارجن کا حساب لگاتا ہے، آرڈرز پر عمل نہیں کرتا۔
* **ایک ہی درخواست:** ایک جیسی درخواست کی ساخت کو `order_send` کے طور پر استعمال کرتی ہے۔
* **لیوریج کا اثر:** نتیجہ سمبل لیوریج اور اکاؤنٹ کی ترتیبات پر منحصر ہے۔
* **ریئل ٹائم کیلکولیشن:** حساب کے لیے موجودہ مارکیٹ کی قیمتوں کا استعمال کرتا ہے۔
* **order_check سے مختلف:** یہ صرف مارجن لوٹاتا ہے، `order_check` پورے آرڈر کی توثیق کرتا ہے۔

---

## 🔗 استعمال کی مثالیں۔

### 1) سنگل تجارت کے لیے مارجن کا حساب لگائیں.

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
        # Calculate margin for 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Margin calculation:")
        print(f"  Symbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Required margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())

```

### 2) سمبلوں میں مارجن کا موازنہ کریں.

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
        print(f"Margin requirements for {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin depends on the real price and symbol specification:
            # use the current quote, not a fixed price.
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

### 3) زیادہ سے زیادہ پوزیشن سائز کا حساب لگائیں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Calculate max position size using X% of free margin"""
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
        # Get available margin
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Calculating max position for {symbol}:")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}")
        print(f"  Using {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin depends on the symbol's real price; use the current quote.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binary search for max volume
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

        print(f"[RESULT] Maximum position size: {best_volume:.2f} lots")

        # Verify final calculation
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Required margin: ${final_result.margin:,.2f}")
        print(f"  Margin usage: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))

```

### 4) پورٹ فولیو مارجن کا حساب کتاب```python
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

    # Planned portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Get current account state
        summary = await account.account_summary()

        print(f"Portfolio Margin Analysis\n")
        print(f"Current state:")
        print(f"  Balance: ${summary.account_balance:,.2f}")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}\n")

        print(f"Planned trades:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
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
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Check if portfolio fits
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portfolio fits!")
            print(f"  Margin usage: {usage_percent:.1f}%")
            print(f"  Remaining free margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Insufficient margin!")
            print(f"  Required: ${total_margin:,.2f}")
            print(f"  Available: ${summary.account_margin_free:,.2f}")
            print(f"  Shortage: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())

```

### 5) مارجن کے استعمال سے پوزیشن کا سائز

> **نوٹ:**مطلوبہ مارجن تجارت کا زیادہ سے زیادہ نقصان**نہیں**ہے۔ یہ مثال بیلنس کے فیصد کے طور پر**مارجن کے استعمال** کو محدود کرتی ہے۔ حقیقی خطرے کے لحاظ سے سائز کے لیے (اسٹاپ لاس کا ممکنہ نقصان) اپنی SL قیمت کے ساتھ `order_calc_profit` استعمال کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Size the position by capping margin usage at X% of balance"""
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
        # Get account balance
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin depends on the symbol's real price; use the current quote.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Margin-usage position sizing for {symbol}:")
        print(f"  Account balance: ${summary.account_balance:,.2f}")
        print(f"  Max margin usage: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Test different volumes
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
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

### 6) مارجن کیلکولیٹر مددگار کلاس```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache calculations

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Get margin with caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin depends on the symbol's real price; use the current quote.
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
        """Calculate effective leverage for symbol.

        contract_size is the symbol's contract size (100000 only for standard
        FX pairs); for other instruments pass the symbol's real contract size.
        """
        # Current price (symbol_info_tick returns the tick directly)
        tick = await self.account.symbol_info_tick(symbol)

        # Calculate margin for the given volume
        margin = await self.get_margin(symbol, volume)

        # Contract value = price * contract_size * volume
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
        # Calculate margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin for 0.10 lots EURUSD: ${margin:,.2f}")

        # Calculate leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Effective leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())

```

---

## 📚 یہ بھی دیکھیں

* [OrderCheck](./order_check.md) - مکمل آرڈر کی توثیق (مارجن سمیت)
* [OrderCalcProfit](./order_calc_profit.md) - ممکنہ منافع/نقصان کا حساب لگائیں
* [OrderSend](./order_send.md) - احکامات پر عمل درآمد
* [AccountSummary](../1.%20Account_Information/account_summary.md) - اکاؤنٹ مارجن کی معلومات حاصل کریں