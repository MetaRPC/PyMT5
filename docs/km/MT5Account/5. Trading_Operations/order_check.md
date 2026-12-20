# ពិនិត្យថា order ត្រឹមត្រូវ

> **សំណើ៖** ផ្ទៀងថាសំណើជួញដូរអាចប្រតិបត្តិបាន ក្រោមលក្ខខណ្ឌទីផ្សារពេលនេះ។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.order_check(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradeFunctions`
* **និយមន័យ proto៖** `OrderCheck` (កំណត់ក្នុង `mt5-term-api-trade-functions.proto`)
* **enum ក្នុងវិធីនេះ៖** 4 enum សរុប 23 ថេរ (បញ្ចូល 4)

### RPC

* **សេវា៖** `mt5_term_api.TradeFunctions`
* **វិធី៖** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** ផ្ទៀងសំណើជួញដូរ មុនប្រតិបត្តិ។
* **ហេតុអ្វីត្រូវការ។** ពិនិត្យថាគណនីមាន margin គ្រប់ និងផ្ទៀងប៉ារ៉ាម៉ែត្រ order។
* **ប្រើមុនដាក់។** ផ្ទៀង order ជានិច្ចមុនដាក់ ដើម្បីកុំឱ្យត្រូវបដិសេធ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* ផ្ទៀងថា margin គ្រប់ មុនបើកទីតាំង
* ផ្ទៀងប៉ារ៉ាម៉ែត្រ order (តម្លៃ, volume, SL/TP)
* ពិនិត្យការកំណត់របស់ broker
* គណនា margin ដែលត្រូវការ
* ប៉ាន់ស្មានការប្រែប្រួល balance/equity
* កុំឱ្យ order ត្រូវបដិសេធ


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

**សារស្នើ៖**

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

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | សំណើជួញដូរដែលត្រូវផ្ទៀង |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `OrderCheckData` ដែលមានលទ្ធផលផ្ទៀង។

**វាល OrderCheckData៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | លទ្ធផលផ្ទៀង |

**វាល MrpcMqlTradeCheckResult៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | កូដត្រឡប់ (0 = ជោគជ័យ) |
| `balance_after_deal` | `double`  | balance ក្រោយប្រតិបត្តិ order |
| `equity_after_deal`  | `double`  | equity ក្រោយប្រតិបត្តិ order |
| `profit`             | `double`  | ចំណេញ/ខាតប៉ាន់ស្មាន |
| `margin`             | `double`  | margin ដែលត្រូវការ |
| `free_margin`        | `double`  | margin ទំនេរក្រោយ order |
| `margin_level`       | `double`  | កម្រិត margin គិតជាភាគរយ |
| `comment`            | `string`  | មតិ ឬការពិពណ៌នាកំហុស |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

ប្រើក្នុង `MrpcMqlTradeRequest` ដើម្បីបញ្ជាក់ប្រភេទប្រតិបត្តិការជួញដូរ។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | ដាក់ order តាមទីផ្សារ |
| `TRADE_ACTION_PENDING`  | 1     | ដាក់ order រង់ចាំ |
| `TRADE_ACTION_SLTP`     | 2     | កែ SL/TP |
| `TRADE_ACTION_MODIFY`   | 3     | កែ order |
| `TRADE_ACTION_REMOVE`   | 4     | លុប order |
| `TRADE_ACTION_CLOSE_BY` | 5     | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

ប្រើក្នុង `MrpcMqlTradeRequest` ដើម្បីបញ្ជាក់ប្រភេទ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | order ទិញតាមទីផ្សារ |
| `ORDER_TYPE_TF_SELL`           | 1     | order លក់តាមទីផ្សារ |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | order រង់ចាំ buy limit |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | order រង់ចាំ sell limit |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | order រង់ចាំ buy stop |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | order រង់ចាំ sell stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | order រង់ចាំ buy stop limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | order រង់ចាំ sell stop limit |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

ប្រើក្នុង `MrpcMqlTradeRequest` ដើម្បីបញ្ជាក់របៀបបំពេញ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | បំពេញទាំងអស់ ឬបោះបង់ |
| `ORDER_FILLING_IOC`     | 1     | បំពេញភ្លាម ឬបោះបង់ចំណែកដែលនៅសល់ |
| `ORDER_FILLING_RETURN`  | 2     | ប្រតិបត្តិបរិមាណដែលមាន ទុកចំណែកដែលនៅសល់ក្នុងប្រព័ន្ធ |
| `ORDER_FILLING_BOC`     | 3     | ដាក់ក្នុង order book ឬបោះបង់ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

ប្រើក្នុង `MrpcMqlTradeRequest` ដើម្បីបញ្ជាក់រយៈពេល order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | នៅរហូតដល់បោះបង់ |
| `ORDER_TIME_DAY`           | 1     | នៅរហូតដល់ថ្ងៃជួញដូរបច្ចុប្បន្ន |
| `ORDER_TIME_SPECIFIED`     | 2     | នៅរហូតដល់កាលបរិច្ឆេទ និងម៉ោងដែលកំណត់ |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | នៅរហូតដល់ថ្ងៃដែលកំណត់ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[OrderCheck - របៀបដំណើរការ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **មិនប្រតិបត្តិ៖** វិធីនេះមិនប្រតិបត្តិ order ទេ គ្រាន់តែផ្ទៀង។
* **សំណើជាន់គ្នា៖** សំណើប្រើ `OrderCheckRequest` ដែលផ្ទុក `MrpcMqlTradeRequest`។
* **ពិនិត្យ margin៖** ត្រឡប់ margin ដែលត្រូវការ និង margin ទំនេរក្រោយ order។
* **កូដត្រឡប់៖** ពិនិត្យវាល `returned_code` (0 = ជោគជ័យ)។
* **របៀបគួរធ្វើ៖** ផ្ទៀងជានិច្ចមុនដាក់ ជាពិសេសពេល volume ធំ។
* **មិនធានាការប្រតិបត្តិ៖** ការផ្ទៀងជោគជ័យមិនធានាថា order នឹងបំពេញ។ លក្ខខណ្ឌទីផ្សារ (តម្លៃ, spread, margin) អាចប្តូរ មុន `order_send`។

---

## 🔗 ឧទាហរណ៍

### 1) ផ្ទៀង order ធម្មតា

```python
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

### 2) លំនាំផ្ទៀង រួចដាក់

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

### 3) ផ្ទៀង volume ច្រើន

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

### 4) រក volume អតិបរមា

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

### 5) គណនាការប្រើ margin

> **ចំណាំ៖** margin ដែលត្រូវការ មិនមែនការខាតអតិបរមានៃការជួញដូរ។ វាវាស់ **ការប្រើ margin** មិនមែនហានិភ័យ។ សម្រាប់ហានិភ័យពិត (ការខាតដល់ SL) ប្រើ `order_calc_profit`។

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

### 6) ផ្ទៀង order មុនជួញដូរស្វ័យប្រវត្តិ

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

## 📚 មើលផងដែរ

* [OrderSend](./order_send.md) - ដាក់ order ក្រោយផ្ទៀង
* [OrderCalcMargin](./order_calc_margin.md) - គណនាតែ margin
* [OrderCalcProfit](./order_calc_profit.md) - គណនាចំណេញ/ខាតដែលគិតទុក
* [AccountSummary](../1.%20Account_Information/account_summary.md) - យក balance/margin គណនី
