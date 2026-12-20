# ដាក់ order តាមទីផ្សារ ឬ order រង់ចាំ

> **សំណើ៖** ដាក់ order តាមទីផ្សារ ឬ order រង់ចាំ ទៅម៉ាស៊ីនមេជួញដូរ។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.order_send(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradingHelper`
* **និយមន័យ proto៖** `OrderSend` (កំណត់ក្នុង `mt5-term-api-trading-helper.proto`)
* **enum ក្នុងវិធីនេះ៖** 2 enum សរុប 13 ថេរ (បញ្ចូល 2)

### RPC

* **សេវា៖** `mt5_term_api.TradingHelper`
* **វិធី៖** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `TradingHelperStub.OrderSend(request, metadata)`

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** ដាក់ order តាមទីផ្សារ ឬ order រង់ចាំ ទៅម៉ាស៊ីនមេជួញដូរ MT5។
* **ហេតុអ្វីត្រូវការ។** វិធីចម្បងសម្រាប់បើកទីតាំង និងដាក់ order រង់ចាំ។
* **កូដជោគជ័យ។** កូដត្រឡប់ 10009 មានន័យថាជោគជ័យ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* បើកទីតាំងតាមទីផ្សារ (BUY ឬ SELL)
* ដាក់ order រង់ចាំ (LIMIT, STOP, STOP_LIMIT)
* កំណត់កម្រិត Stop Loss និង Take Profit
* កំណត់ពេលផុតកំណត់របស់ order
* បន្ថែមមតិ order និងលេខ magic

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[OrderSend - របៀបដំណើរការ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_send_HOW.md)**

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

**សារស្នើ៖**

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

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | សំណើ order (មើលវាលខាងលើ) |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `OrderSendData`។

**វាល OrderSendData៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | កូដត្រឡប់ (10009 = ជោគជ័យ) |
| `deal`                        | `uint32`  | ticket របស់ deal (សម្រាប់ order តាមទីផ្សារ) |
| `order`                       | `uint32`  | ticket របស់ order (សម្រាប់ order រង់ចាំ) |
| `volume`                      | `double`  | បរិមាណដែលបានប្រតិបត្តិ |
| `price`                       | `double`  | តម្លៃប្រតិបត្តិ |
| `bid`                         | `double`  | តម្លៃ bid បច្ចុប្បន្ន |
| `ask`                         | `double`  | តម្លៃ ask បច្ចុប្បន្ន |
| `comment`                     | `string`  | មតិពី broker |
| `request_id`                  | `uint32`  | លេខសំណើ |
| `ret_code_external`           | `uint64`  | កូដត្រឡប់ខាងក្រៅ |
| `returned_string_code`        | `string`  | កូដត្រឡប់ជាអក្សរ |
| `returned_code_description`   | `string`  | ការពិពណ៌នាកូដត្រឡប់ |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `TMT5_ENUM_ORDER_TYPE`

ប្រើក្នុង `OrderSendRequest` ដើម្បីបញ្ជាក់ប្រភេទ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | order ទិញតាមទីផ្សារ |
| `TMT5_ORDER_TYPE_SELL`            | 1     | order លក់តាមទីផ្សារ |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | order រង់ចាំ buy limit |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | order រង់ចាំ sell limit |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | order រង់ចាំ buy stop |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | order រង់ចាំ sell stop |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | order រង់ចាំ buy stop limit |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | order រង់ចាំ sell stop limit |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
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

ប្រើក្នុង `OrderSendRequest` ដើម្បីបញ្ជាក់រយៈពេល order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | នៅរហូតដល់បោះបង់ |
| `TMT5_ORDER_TIME_DAY`           | 1     | នៅរហូតដល់ថ្ងៃជួញដូរបច្ចុប្បន្ន |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | នៅរហូតដល់កាលបរិច្ឆេទដែលកំណត់ |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | នៅរហូតដល់ថ្ងៃដែលកំណត់ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **កូដត្រឡប់៖** ពិនិត្យជានិច្ចថា `returned_code == 10009` ដើម្បីបញ្ជាក់ជោគជ័យ។
* **ទីផ្សារ ធៀបរង់ចាំ៖** ប្រើ operation 0 (BUY) ឬ 1 (SELL) សម្រាប់ order តាមទីផ្សារ។ កូដផ្សេងសម្រាប់ order រង់ចាំ។
* **slippage៖** កំណត់ slippage ឲ្យសមស្របសម្រាប់ order តាមទីផ្សារ ដើម្បីអនុញ្ញាតឱ្យតម្លៃរើ។
* **volume៖** volume កំណត់ជា lot (ឧ. 0.01 = 1 micro lot)។
* **SL/TP៖** អាចកំណត់ពេលដាក់ order ឬកែពេលក្រោយ។
* **លេខ magic៖** ប្រើ `expert_id` ដើម្បីសម្គាល់ order ពី EA។
* **លទ្ធផល (deal/order)៖** `order_send` ត្រឡប់ `deal` (លេខ deal) និង `order` (ticket របស់ order រង់ចាំ)។ បើចង់កែ ឬបិទ **ទីតាំង** ដែលកើតឡើង កុំយក `deal` ធ្វើជា ticket ទីតាំង។ យក ticket ពី `opened_orders().position_infos`។
* **ការផ្ទៀង៖** ប្រើ `order_check` មុនដាក់ ដើម្បីផ្ទៀង order។

---

## 🔗 ឧទាហរណ៍

### 1) ដាក់ order BUY តាមទីផ្សារ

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

### 2) ដាក់ order តាមទីផ្សារ ជាមួយ SL/TP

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

### 3) ដាក់ order រង់ចាំ BUY LIMIT

```python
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

### 4) ដាក់ order BUY STOP ជាមួយពេលផុតកំណត់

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

### 5) order ច្រើន ជាមួយការដោះស្រាយកំហុស

```python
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

### 6) order ជាមួយការព្យាយាមម្ដងទៀត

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

## 📚 មើលផងដែរ

* [OrderCheck](./order_check.md) - ផ្ទៀង order មុនដាក់
* [OrderModify](./order_modify.md) - កែ order ដែលមានស្រាប់
* [OrderClose](./order_close.md) - បិទទីតាំង
* [OrderCalcMargin](./order_calc_margin.md) - គណនា margin ដែលត្រូវការ
* [OrderCalcProfit](./order_calc_profit.md) - គណនាចំណេញ/ខាតដែលគិតទុក
