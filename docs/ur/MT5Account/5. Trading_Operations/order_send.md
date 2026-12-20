# مارکیٹ یا pending آرڈر بھیجیں۔

> **درخواست:** ٹریڈنگ سرور کو مارکیٹ یا pending آرڈر بھیجیں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_send(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradingHelper`
* **Proto تعریف:** `OrderSend` (`mt5-term-api-trading-helper.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 2 enums کے ساتھ 13 constants (2 ان پٹ)

### RPC

* **سروس:** `mt5_term_api.TradingHelper`
* **میتھڈ:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 اہم نکات

* **یہ کیا ہے۔** MT5 ٹریڈنگ سرور کو مارکیٹ یا pending آرڈر بھیجتا ہے۔
* **آپ کو کیوں چاہیے.** پوزیشنیں کھولنے اور pending آرڈرز دینے کا بنیادی میتھڈ۔
* **کامیابی کا کوڈ۔** واپسی کوڈ 10009 کا مطلب ہے کامیابی۔

---

## 🎯 مقصد

اسے استعمال کریں:

* مارکیٹ پوزیشنز (BUY یا SELL)
* pending آرڈرز دیں (LIMIT, STOP, STOP_LIMIT)
* اسٹاپ لاس اور ٹیک پرافٹ لیول سیٹ کریں۔
* آرڈر کی میعاد ختم ہونے کی وضاحت کریں۔
* آرڈر کے تبصرے اور جادوئی نمبر شامل کریں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [order_send — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

---

## میتھڈ کا دستخط

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Sends a market or pending order to the trading server asynchronously.

        Returns:
            OrderSendData: Response with deal/order confirmation data.
        """


```

**درخواست کا پیغام:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `request` | `OrderSendRequest` | آرڈر کی درخواست (اوپر فیلڈز دیکھیں) |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

---

## ⬆️ Output

`OrderSendData` آبجیکٹ لوٹاتا ہے۔

**OrderSendData فیلڈز:**

| Field | Type | Description |
| ------------------------------------------ | --------- | -------------------------------------------------- |
| `returned_code` | `uint32` | واپسی کوڈ (10009 = کامیابی) |
| `deal` | `uint32` | ڈیل ٹکٹ (مارکیٹ آرڈرز کے لیے) |
| `order` | `uint32` | آرڈر ٹکٹ (pending آرڈرز کے لیے) |
| `volume` | `double` | execute شدہ volume |
| `price` | `double` | execution قیمت |
| `bid` | `double` | موجودہ Bid قیمت |
| `ask` | `double` | موجودہ Ask قیمت |
| `comment` | `string` | بروکر comment |
| `request_id` | `uint32` | Request ID |
| `ret_code_external` | `uint64` | بیرونی واپسی کوڈ |
| `returned_string_code` | `string` | string واپسی کوڈ |
| `returned_code_description` | `string` | واپسی کوڈ کی تفصیل |

---

## 🧱 متعلقہ enums (Proto سے)

### `TMT5_ENUM_ORDER_TYPE`

آرڈر کی قسم بتانے کے لیے `OrderSendRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ---------------------------------- | ----- | -------------------------------------------------- |
| `TMT5_ORDER_TYPE_BUY` | 0 | مارکیٹ خرید آرڈر |
| `TMT5_ORDER_TYPE_SELL` | 1 | مارکیٹ سیل آرڈر |
| `TMT5_ORDER_TYPE_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `TMT5_ORDER_TYPE_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `TMT5_ORDER_TYPE_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `TMT5_ORDER_TYPE_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سٹاپ کی حد pending آرڈر خریدیں |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | فروخت روکنے کی حد pending آرڈر |
| `TMT5_ORDER_TYPE_CLOSE_BY` | 8 | مخالف پوزیشن سے بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8

```

### `TMT5_ENUM_ORDER_TYPE_TIME`

آرڈر لائف ٹائم کا تعین کرنے کے لیے `OrderSendRequest` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| -------------------------------------------- | ----- | -------------------------------------------------- |
| `TMT5_ORDER_TIME_GTC` | 0 | منسوخ ہونے تک اچھا |
| `TMT5_ORDER_TIME_DAY` | 1 | موجودہ تجارتی دن تک اچھا |
| `TMT5_ORDER_TIME_SPECIFIED` | 2 | مقررہ تاریخ تک اچھا |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | مقررہ دن تک اچھا |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3

```

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **واپسی کوڈ:** کامیابی کی تصدیق کے لیے ہمیشہ `returned_code== 10009` چیک کریں۔
* **مارکیٹ بمقابلہ pending:** مارکیٹ آرڈرز کے لیے آپریشن 0 (خرید) یا 1 (فروخت) استعمال کریں، pending آرڈرز کے لیے دیگر کوڈز۔
* **سلپیج:** قیمتوں کی نقل و حرکت کی اجازت دینے کے لیے مارکیٹ آرڈرز کے لیے مناسب سلپیج سیٹ کریں۔
* **حجم:** والیوم لاٹ میں بیان کیا گیا ہے (جیسے، 0.01 = 1 مائیکرو لاٹ)۔
* **SL/TP:** آرڈر پلیسمنٹ کے دوران سیٹ کیا جا سکتا ہے یا بعد میں اس میں ترمیم کی جا سکتی ہے۔
* **جادو نمبر:** اپنے EA سے آرڈرز کی شناخت کے لیے `expert_id` استعمال کریں۔
* **نتیجہ (ڈیل/آرڈر):**`order_send` `deal` (ڈیل ID) اور `order` (پینڈنگ آرڈر ٹکٹ) واپس کرتا ہے۔ نتیجے میں آنے والی**پوزیشن** میں ترمیم یا بند کرنے کے لیے، `deal` کو پوزیشن ٹکٹ کے طور پر استعمال نہ کریں: `opened_orders().position_infos` سے ٹکٹ حاصل کریں۔
* **توثیق:** آرڈر کی توثیق کرنے کے لیے بھیجنے سے پہلے `order_check` استعمال کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) مارکیٹ خرید آرڈر بھیجیں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Create market BUY order request
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 for market orders
            slippage=20,  # 20 points max slippage
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # Send order
        result = await account.order_send(request)

        # Check result
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order executed!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Price: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Description: {result.returned_code_description}")
            print(f"  Comment: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())

```

### 2) SL/TP کے ساتھ مارکیٹ آرڈر بھیجیں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Get current price first
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Calculate SL/TP levels (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips below
        tp_price = current_ask + (50 * pip_size)  # 50 pips above

        # Create BUY order with SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order with SL/TP executed!")
            print(f"  Entry: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())

```

### 3) BUY LIMIT آرڈر pending رکھیں```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Place BUY LIMIT 20 pips below current price
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Create BUY LIMIT order
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Not used for pending orders
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT order placed!")
            print(f"  Order: #{result.order}")
            print(f"  Price: {limit_price:.5f}")
            print(f"  Current: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())

```

### 4) BUY STOP آرڈر کی میعاد ختم ہونے کے ساتھ دیں.

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Place BUY STOP 20 pips above current price
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Set expiration to 1 hour from now
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Create BUY STOP order
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP order placed!")
            print(f"  Order: #{result.order}")
            print(f"  Price: {stop_price:.5f}")
            print(f"  Expires: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())

```

### 5) غلطی سے نمٹنے کے ساتھ متعدد آرڈرز```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Successful: {successful}, Failed: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())

```

### 6) دوبارہ کوشش کی منطق کے ساتھ آرڈر کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # seconds

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Order executed on attempt {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Price: {result.price}")
                break
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"  Description: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Retrying in {retry_delay} seconds...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Max retries reached. Giving up.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())

```

---

## 📚 یہ بھی دیکھیں

* [OrderCheck](./order_check.md) - بھیجنے سے پہلے آرڈر کی توثیق کریں
* [OrderModify](./order_modify.md) - موجودہ آرڈرز میں ترمیم کریں
* [OrderClose](./order_close.md) - پوزیشنیں بند کریں
* [OrderCalcMargin](./order_calc_margin.md) - مطلوبہ مارجن کا حساب لگائیں
* [OrderCalcProfit](./order_calc_profit.md) - ممکنہ منافع/نقصان کا حساب لگائیں