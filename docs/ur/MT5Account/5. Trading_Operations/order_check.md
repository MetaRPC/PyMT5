# آرڈر کی درستگی چیک کریں۔

> **درخواست:** توثیق کریں کہ کیا تجارتی درخواست کو موجودہ مارکیٹ کے حالات کے تحت عمل میں لایا جاسکتا ہے۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_check(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradeFunctions`
* **Proto تعریف:** `OrderCheck` (`mt5-term-api-trade-functions.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 23 مستقل (4 ان پٹ) کے ساتھ 4 enums

### RPC

* **سروس:** `mt5_term_api.TradeFunctions`
* **میتھڈ:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 اہم نکات

* **یہ کیا ہے۔** عملدرآمد سے پہلے تجارتی درخواستوں کی توثیق کرتا ہے۔
* **آپ کو کیوں چاہیے.** چیک کریں کہ آیا اکاؤنٹ میں کافی مارجن ہے اور آرڈر کے پیرامیٹرز کی توثیق کریں۔
* **بھیجنے سے پہلے استعمال کریں۔** مسترد ہونے سے بچنے کے لیے بھیجنے سے پہلے ہمیشہ آرڈر چیک کریں۔

---

## 🎯 مقصد

اسے استعمال کریں:

* پوزیشنیں کھولنے سے پہلے کافی مارجن کی تصدیق کریں۔
* آرڈر کے پیرامیٹرز کی توثیق کریں (قیمت، حجم، SL/TP)
* بروکر کی پابندیوں کو چیک کریں۔
* مارجن کی ضروریات کا حساب لگائیں۔
* توازن/ایکویٹی تبدیلیوں کا تخمینہ لگائیں۔
* مسترد شدہ آرڈرز سے بچیں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [order_check — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## میتھڈ کا دستخط

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Checks whether a trade request can be successfully executed.

        Returns:
            OrderCheckData: Result of the trade request check.
        """


```

**درخواست کا پیغام:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `request` | `OrderCheckRequest` | تجارت کی توثیق کی درخواست |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

---

## ⬆️ Output

توثیق کے نتائج کے ساتھ `OrderCheckData` آبجیکٹ لوٹاتا ہے۔

**آرڈر چیک ڈیٹا فیلڈز:**

| Field | Type | Description |
| ------------------------ | ------------------------------------------ | -------------------------------------------------- |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult` | توثیق کے نتائج کا ڈھانچہ |

**MrpcMqlTradeCheckResult فیلڈز:**

| Field | Type | Description |
| -------------------- | --------- | -------------------------------------------------- |
| `returned_code` | `uint32` | واپسی کوڈ (0 = کامیابی) |
| `balance_after_deal` | `double` | آرڈر پر عمل درآمد کے بعد بیلنس |
| `equity_after_deal` | `double` | آرڈر پر عمل درآمد کے بعد ایکویٹی |
| `منافع` | `double` | تخمینی نفع/نقصان |
| `مارجن` | `double` | مطلوبہ مارجن |
| `free_margin` | `double` | آرڈر کے بعد مفت مارجن |
| `margin_level` | `double` | مارجن لیول فیصد |
| `تبصرہ` | `string` | تبصرہ یا غلطی کی تفصیل |

---

## 🧱 متعلقہ enums (Proto سے)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

تجارتی آپریشن کی قسم کو بتانے کے لیے `MrpcMqlTradeRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ------------------------ | ----- | -------------------------------------------------- |
| `TRADE_ACTION_DEAL` | 0 | مارکیٹ آرڈر کریں |
| `TRADE_ACTION_PENDING` | 1 | pending آرڈر رکھیں |
| `TRADE_ACTION_SLTP` | 2 | SL/TP میں ترمیم کریں |
| `TRADE_ACTION_MODIFY` | 3 | آرڈر میں ترمیم کریں |
| `TRADE_ACTION_REMOVE` | 4 | آرڈر کو ہٹا دیں |
| `TRADE_ACTION_CLOSE_BY` | 5 | مخالف پوزیشن سے بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1

```

### `ENUM_ORDER_TYPE_TF`

آرڈر کی قسم بتانے کے لیے `MrpcMqlTradeRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ------------------------------------------- | ----- | -------------------------------------------------- |
| `ORDER_TYPE_TF_BUY` | 0 | مارکیٹ خرید آرڈر |
| `ORDER_TYPE_TF_SELL` | 1 | مارکیٹ سیل آرڈر |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | سٹاپ کی حد pending آرڈر خریدیں |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7 | فروخت روکنے کی حد pending آرڈر |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | مخالف پوزیشن سے بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2

```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

آرڈر فلنگ موڈ کی وضاحت کے لیے `MrpcMqlTradeRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ------------------------ | ----- | -------------------------------------------------- |
| `ORDER_FILLING_FOK` | 0 | بھرو یا مارو |
| `ORDER_FILLING_IOC` | 1 | فوری یا منسوخ کریں |
| `ORDER_FILLING_RETURN` | 2 | دستیاب والیوم پر عمل کریں، بقیہ کو سسٹم میں چھوڑ دیں۔
| `ORDER_FILLING_BOC` | 3 | بک یا منسوخ |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1

```

### `MRPC_ENUM_ORDER_TYPE_TIME`

آرڈر لائف ٹائم کی وضاحت کے لیے `MrpcMqlTradeRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| --------------------------- | ----- | -------------------------------------------------- |
| `ORDER_TIME_GTC` | 0 | منسوخ ہونے تک اچھا |
| `ORDER_TIME_DAY` | 1 | موجودہ تجارتی دن تک اچھا |
| `ORDER_TIME_SPECIFIED` | 2 | مقررہ تاریخ اور وقت تک اچھا |
| `ORDER_TIME_SPECIFIED_DAY` | 3 | مقررہ دن تک اچھا |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1

```

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[آرڈر چیک - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **کوئی عمل نہیں:** یہ میتھڈ آرڈر پر عمل نہیں کرتا، صرف اس کی توثیق کرتا ہے۔
* **نیسٹڈ ڈھانچہ:** درخواست میں `OrderCheckRequest` استعمال ہوتا ہے جس میں `MrpcMqlTradeRequest` ہوتا ہے۔
* **مارجن چیک:** آرڈر کے بعد مطلوبہ مارجن اور مفت مارجن لوٹاتا ہے۔
* **واپسی کا کوڈ:** `returned_code` فیلڈ (0 = کامیابی) کو چیک کریں۔
* **بہترین عمل:** بھیجنے سے پہلے ہمیشہ چیک کریں، خاص طور پر بڑی مقدار کے لیے۔
* **عمل درآمد کی ضمانت نہیں:** ایک کامیاب چیک بھرنے کی ضمانت نہیں دیتا۔ مارکیٹ کے حالات (قیمت، پھیلاؤ، مارجن) `order_send` سے پہلے تبدیل ہو سکتے ہیں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) بنیادی آرڈر کی توثیق```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Create order check request
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Check order validity
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = valid
            print(f"[VALID] Order can be executed!")
            print(f"  Margin required: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Free margin after: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Balance after: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Order cannot be executed!")
            print(f"  Code: {result.mql_trade_check_result.returned_code}")
            print(f"  Comment: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())

```

### 2) پیٹرن چیک کریں اور بھیجیں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Create order check request
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # First, check the order
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Order is valid")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Now send the order as a market order.
            # OrderSendRequest is flat (no mql_trade_request) and lives in trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Order executed!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Price: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Cannot send order")
            print(f"  Reason: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())

```

### 3) متعدد جلدوں کو چیک کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Checking volumes for EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())

```

### 4) زیادہ سے زیادہ والیوم تلاش کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Binary search for maximum volume
        current = 0.01

        while current <= 10.0:  # Max check up to 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Maximum volume: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())

```

### 5) مارجن کے استعمال کا کیلکولیٹر

> **نوٹ:**مطلوبہ مارجن تجارت کا زیادہ سے زیادہ نقصان نہیں ہے۔ یہ**مارجن کے استعمال** کی پیمائش کرتا ہے، خطرہ نہیں؛ حقیقی خطرے (SL کو نقصان) کے لیے `order_calc_profit` استعمال کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Get current balance
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Check order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Volume: {volume:.2f} lots")
            print(f"  Current balance: ${current_balance:,.2f}")
            print(f"  Margin required: ${margin_required:,.2f}")
            print(f"  Margin usage: {margin_use_percent:.2f}% of balance")
            print(f"  Free margin after: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))

```

### 6) خودکار ٹریڈنگ سے پہلے آرڈر کی توثیق کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validate order before execution"""

        # Check order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Check free margin threshold (e.g., 30% minimum)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Execute order. OrderSendRequest is flat (no mql_trade_request) and lives
        # in trading_helper; map the validated fields across (TF and TMT5 order
        # types share the same numeric values, so order_type -> operation is safe).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # Create trade request
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Price: {result['price']}")
        else:
            print(f"[FAILED] Stage: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())

```

---

## 📚 یہ بھی دیکھیں

* [OrderSend](./order_send.md) - توثیق کے بعد آرڈر بھیجیں
* [OrderCalcMargin](./order_calc_margin.md) - صرف مارجن کا حساب لگائیں
* [OrderCalcProfit](./order_calc_profit.md) - ممکنہ منافع/نقصان کا حساب لگائیں
* [AccountSummary](../1.%20Account_Information/account_summary.md) - اکاؤنٹ بیلنس/مارجن حاصل کریں