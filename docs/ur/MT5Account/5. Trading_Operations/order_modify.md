# آرڈر یا پوزیشن میں ترمیم کریں۔

> **درخواست:** اسٹاپ لاس، ٹیک پرافٹ، قیمت، یا آرڈر/پوزیشن کی میعاد ختم ہونے میں ترمیم کریں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_modify(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradingHelper`
* **Proto تعریف:** `OrderModify` (`mt5-term-api-trading-helper.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 1 enum 4 constants کے ساتھ (1 ان پٹ)

### RPC

* **سروس:** `mt5_term_api.TradingHelper`
* **میتھڈ:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 اہم نکات

* **یہ کیا ہے۔** SL/TP، قیمت، یا موجودہ آرڈرز/پوزیشنز کی میعاد ختم ہونے میں ترمیم کرتا ہے۔
* **آپ کو کیوں چاہیے.** رسک مینجمنٹ لیولز یا آرڈر کے pending پیرامیٹرز کو ایڈجسٹ کریں۔
* **صفر پر سیٹ کریں۔** SL یا TP کو ہٹانے کے لیے 0 استعمال کریں۔

---

## 🎯 مقصد

اسے استعمال کریں:

* سٹاپ لوس لیولز شامل کریں یا ان میں ترمیم کریں۔
* ٹیک پرافٹ لیولز کو شامل یا تبدیل کریں۔
* pending آرڈر کی قیمتیں تبدیل کریں۔
* آرڈر کی میعاد ختم ہونے کے اوقات کو اپ ڈیٹ کریں۔
* ٹریلنگ اسٹاپس کو ایڈجسٹ کریں۔
* SL/TP کو ہٹا دیں (0 پر سیٹ کریں)```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifies an existing order or position asynchronously.

        Returns:
            OrderModifyData: Response containing updated order/deal info.
        """


```

**درخواست کا پیغام:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `request` | `OrderModifyRequest` | ترمیم کی درخواست (اوپر فیلڈز دیکھیں) |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

---

## ⬆️ Output

`OrderModifyData` آبجیکٹ لوٹاتا ہے۔

**OrderModifyData فیلڈز:**

| Field | Type | Description |
| ------------------------------------------ | --------- | -------------------------------------------------- |
| `returned_code` | `int32` | واپسی کوڈ (10009 = کامیابی) |
| `returned_string_code` | `string` | سٹرنگ ریٹرن کوڈ |
| `واپس_کوڈ_تفصیل` | `string` | واپسی کوڈ کی تفصیل |
| 'ڈیل' | `uint64` | ڈیل ٹکٹ (اگر پھانسی دی جاتی ہے) |
| `order` | `uint64` | آرڈر ٹکٹ |
| `حجم` | `double` | والیوم |
| `قیمت` | `double` | پھانسی کی قیمت |
| `بولی` | `double` | موجودہ بولی کی قیمت |
| 'پوچھیں' | `double` | موجودہ پوچھ قیمت |
| `تبصرہ` | `string` | بروکر تبصرہ |
| `request_id` | `uint64` | درخواست ID |
| `ret_code_external` | `uint32` | بیرونی واپسی کوڈ |

---

## 🧱 متعلقہ enums (Proto سے)

### `TMT5_ENUM_ORDER_TYPE_TIME`

میعاد ختم ہونے کے وقت کی قسم بتانے کے لیے `OrderModifyRequest` میں استعمال کیا جاتا ہے۔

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


## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[OrderModify - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **ہٹانے کے لیے صفر:** انہیں ہٹانے کے لیے `stop_loss=0` یا `take_profit=0` سیٹ کریں۔
* **لیول رکھیں:** چونکہ 0 لیول کو ہٹاتا ہے، اس لیے ایک کو تبدیل کرنے اور دوسرے کو رکھنے کے لیے، اس کی موجودہ ویلیو کو دوبارہ بھیجیں جسے آپ رکھنا چاہتے ہیں (اسے `opened_orders().position_infos` سے پڑھیں)۔
* **ٹکٹس:** پوزیشن کے لیے پوزیشن ٹکٹ استعمال کریں۔ pending آرڈر کے لیے، آرڈر ٹکٹ۔ `order_send` سے `deal` بذات خود کوئی پوزیشن ٹکٹ نہیں ہے۔
* ** pending آرڈرز:** قیمت اور pending آرڈرز کی میعاد میں ترمیم کر سکتے ہیں۔
* **مارکیٹ پوزیشنز:** مارکیٹ پوزیشنز کے لیے صرف SL/TP میں ترمیم کر سکتے ہیں۔
* **کم سے کم فاصلہ:** بروکر SL/TP کے لیے موجودہ قیمت سے کم از کم فاصلہ نافذ کرتا ہے۔
* **منجمد کی سطح:** مارکیٹ کی قیمت (بروکر سیٹنگ) کے بہت قریب آرڈرز میں ترمیم نہیں کی جا سکتی۔

---

## 🔗 استعمال کی مثالیں۔

### 1) سٹاپ لاس کو پوزیشن میں شامل کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Set SL 50 pips below current price
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modify position to add SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 removes the TP (to keep it, pass its current value)
            price=0         # Not used for market positions
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss added at {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())

```

### 2) SL اور TP دونوں میں ترمیم کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Modified SL/TP!")
        print(f"  New SL: {new_sl:.5f}")
        print(f"  New TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())

```

### 3) اسٹاپ لاس کو دور کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Set SL to 0 to remove it
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Remove SL
            take_profit=0,   # 0 removes the TP (to keep it, pass its current value)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss removed!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())

```

### 4) pending آرڈر کی قیمت میں ترمیم کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # New BUY LIMIT price (15 pips below current)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Pending order ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # New entry price
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Pending order price updated to {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())

```

### 5) ٹریلنگ اسٹاپ پر عمل درآمد```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Get current price
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Calculate new SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Only update if new SL is higher (for BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL updated to {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Check every second

    except KeyboardInterrupt:
        print("\nTrailing stop stopped")

    finally:
        await account.channel.close()

# Trail stop 30 pips behind price
asyncio.run(trailing_stop(123456, 30))

```

### 6) بریک ایون سٹاپ نقصان```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Get position details
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Position #{ticket} not found")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Profit in pips depends on the position direction
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Move SL to breakeven
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Set SL to entry price
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL moved to entry price {entry_price:.5f}")
            print(f"  Current profit: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Profit {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Move to breakeven when profit reaches 20 pips
asyncio.run(move_to_breakeven(123456, 20))

```

---

## 📚 یہ بھی دیکھیں

* [OrderSend](./order_send.md) - اوپن پوزیشنز
* [OrderClose](./order_close.md) - پوزیشنیں بند کریں
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - پوزیشن کی تفصیلات حاصل کریں