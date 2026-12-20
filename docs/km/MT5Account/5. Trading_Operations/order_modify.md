# កែ order ឬទីតាំង

> **សំណើ៖** កែ Stop Loss, Take Profit, តម្លៃ, ឬពេលផុតកំណត់របស់ order/ទីតាំង។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.order_modify(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradingHelper`
* **និយមន័យ proto៖** `OrderModify` (កំណត់ក្នុង `mt5-term-api-trading-helper.proto`)
* **enum ក្នុងវិធីនេះ៖** 1 enum សរុប 4 ថេរ (បញ្ចូល 1)

### RPC

* **សេវា៖** `mt5_term_api.TradingHelper`
* **វិធី៖** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `TradingHelperStub.OrderModify(request, metadata)`


## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** កែ SL/TP, តម្លៃ, ឬពេលផុតកំណត់របស់ order/ទីតាំងដែលមានស្រាប់។
* **ហេតុអ្វីត្រូវការ។** កែកម្រិតគ្រប់គ្រងហានិភ័យ ឬប៉ារ៉ាម៉ែត្រ order រង់ចាំ។
* **ដាក់សូន្យ។** ប្រើ 0 ដើម្បីដក SL ឬ TP។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* បន្ថែម ឬកែកម្រិត Stop Loss
* បន្ថែម ឬកែកម្រិត Take Profit
* ប្តូរតម្លៃ order រង់ចាំ
* ធ្វើបច្ចុប្បន្នភាពពេលផុតកំណត់របស់ order
* កែ trailing stop
* ដក SL/TP (ដាក់ 0)


```python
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

**សារស្នើ៖**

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

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | សំណើកែ (មើលវាលខាងលើ) |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `OrderModifyData`។

**វាល OrderModifyData៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | កូដត្រឡប់ (10009 = ជោគជ័យ) |
| `returned_string_code`        | `string`  | កូដត្រឡប់ជាអក្សរ |
| `returned_code_description`   | `string`  | ការពិពណ៌នាកូដត្រឡប់ |
| `deal`                        | `uint64`  | ticket របស់ deal (បើបានប្រតិបត្តិ) |
| `order`                       | `uint64`  | ticket របស់ order |
| `volume`                      | `double`  | បរិមាណ |
| `price`                       | `double`  | តម្លៃប្រតិបត្តិ |
| `bid`                         | `double`  | តម្លៃ bid បច្ចុប្បន្ន |
| `ask`                         | `double`  | តម្លៃ ask បច្ចុប្បន្ន |
| `comment`                     | `string`  | មតិពី broker |
| `request_id`                  | `uint64`  | លេខសំណើ |
| `ret_code_external`           | `uint32`  | កូដត្រឡប់ខាងក្រៅ |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

ប្រើក្នុង `OrderModifyRequest` ដើម្បីបញ្ជាក់ប្រភេទពេលផុតកំណត់។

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


## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[OrderModify - របៀបដំណើរការ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **សូន្យដើម្បីដក៖** ដាក់ `stop_loss=0` ឬ `take_profit=0` ដើម្បីដកវា។
* **រក្សាកម្រិតមួយ៖** ព្រោះ 0 ដកកម្រិតនោះ បើចង់កែមួយ ហើយរក្សាមួយទៀត ត្រូវដាក់តម្លៃបច្ចុប្បន្នរបស់កម្រិតដែលចង់រក្សា (អានពី `opened_orders().position_infos`)។
* **ticket៖** សម្រាប់ទីតាំង ប្រើ ticket ទីតាំង។ សម្រាប់ order រង់ចាំ ប្រើ ticket order។ `deal` ពី `order_send` មិនមែន ticket ទីតាំងដោយខ្លួនឯងទេ។
* **order រង់ចាំ៖** អាចកែតម្លៃ និងពេលផុតកំណត់របស់ order រង់ចាំ។
* **ទីតាំងតាមទីផ្សារ៖** កែបានតែ SL/TP សម្រាប់ទីតាំងតាមទីផ្សារ។
* **ចម្ងាយអប្បបរមា៖** broker កំណត់ចម្ងាយអប្បបរមាពីតម្លៃបច្ចុប្បន្នសម្រាប់ SL/TP។
* **កម្រិត freeze៖** កែ order មិនបាន បើនៅជិតតម្លៃទីផ្សារពេក (ការកំណត់របស់ broker)។

---

## 🔗 ឧទាហរណ៍

### 1) បន្ថែម Stop Loss ទៅទីតាំង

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

### 2) កែទាំង SL និង TP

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

### 3) ដក Stop Loss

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

### 4) កែតម្លៃ order រង់ចាំ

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

### 5) អនុវត្ត trailing stop

```python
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

### 6) ដាក់ Stop Loss នៅតម្លៃចូល (break-even)

```python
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

## 📚 មើលផងដែរ

* [OrderSend](./order_send.md) - បើកទីតាំង
* [OrderClose](./order_close.md) - បិទទីតាំង
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - យកលម្អិតទីតាំង
