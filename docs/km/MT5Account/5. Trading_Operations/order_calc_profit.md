# គណនាចំណេញ/ខាតដែលគិតទុក

> **សំណើ៖** គណនាចំណេញ ឬខាតដែលគិតទុក សម្រាប់ប្រតិបត្តិការជួញដូរដែលគ្រោង។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.order_calc_profit(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradeFunctions`
* **និយមន័យ proto៖** `OrderCalcProfit` (កំណត់ក្នុង `mt5-term-api-trade-functions.proto`)
* **enum ក្នុងវិធីនេះ៖** 1 enum សរុប 9 ថេរ (បញ្ចូល 1)

### RPC

* **សេវា៖** `mt5_term_api.TradeFunctions`
* **វិធី៖** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** គណនាចំណេញ/ខាតដែលគិតទុក សម្រាប់ការជួញដូរ ដោយមិនប្រតិបត្តិ។
* **ហេតុអ្វីត្រូវការ។** រៀបការជួញដូរ គណនាសមាមាត្រហានិភ័យ/ផល និងទំហំទីតាំង។
* **រូបិយប័ណ្ណគណនី។** ត្រឡប់ចំណេញ/ខាតជារូបិយប័ណ្ណគណនី (USD, EUR ។ល។)។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* គណនាចំណេញ/ខាត មុនបើកការជួញដូរ
* រកសមាមាត្រហានិភ័យ/ផល
* រៀបរបៀបចេញ
* ប្រៀបធៀបផលចំណេញរវាង symbol
* គណនាតម្លៃ pip សម្រាប់ទំហំ lot ផ្សេងៗ
* ព្យាករចំណេញ/ខាតផលប័ត្រ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[OrderCalcProfit - របៀបដំណើរការ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_profit_HOW.md)**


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

**សារស្នើ៖**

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

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | សំណើគណនាចំណេញ |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត) |

**វាល OrderCalcProfitRequest៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | ប្រភេទ order (enum) |
| `symbol`      | `string`             | ឈ្មោះ symbol (ឧ. "EURUSD") |
| `volume`      | `double`             | បរិមាណជួញដូរគិតជា lot |
| `open_price`  | `double`             | តម្លៃចូល |
| `close_price` | `double`             | តម្លៃចេញ |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `OrderCalcProfitData`។

**វាល OrderCalcProfitData៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | ចំណេញ/ខាតជារូបិយប័ណ្ណគណនី (អវិជ្ជមាន = ខាត) |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `ENUM_ORDER_TYPE_TF`

ប្រើក្នុង `OrderCalcProfitRequest` ដើម្បីបញ្ជាក់ប្រភេទ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | order ទិញតាមទីផ្សារ |
| `ORDER_TYPE_TF_SELL`        | 1     | order លក់តាមទីផ្សារ |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | order រង់ចាំ buy limit |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | order រង់ចាំ sell limit |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | order រង់ចាំ buy stop |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | order រង់ចាំ sell stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | order រង់ចាំ buy stop limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | order រង់ចាំ sell stop limit |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **កូដត្រឡប់៖** ពិនិត្យ `returned_code == 0` សម្រាប់ជោគជ័យ (វិធីផ្ទៀងប្រើ 0 មិនមែន 10009)។
* **វិជ្ជមាន/អវិជ្ជមាន៖** ចំណេញវិជ្ជមាន = បានចំណេញ, ចំណេញអវិជ្ជមាន = ខាត។
* **រូបិយប័ណ្ណគណនី៖** លទ្ធផលតែងជារូបិយប័ណ្ណគណនី (USD, EUR ។ល។)។
* **មិនរួម spread៖** នេះគណនាចំណេញតាមទ្រឹស្តី។ ចំណេញពិតអាចខុស ព្រោះ spread និង commission។
* **ប្រើសម្រាប់រៀបផែនការ៖** សមស្របសម្រាប់គណនាហានិភ័យ/ផល មុនចូលការជួញដូរ។
* **តម្លៃ pip៖** ប្រើដើម្បីគណនាថា 1 pip មានតម្លៃប៉ុន្មាន សម្រាប់ទំហំ lot។

---

## 🔗 ឧទាហរណ៍

### 1) គណនាចំណេញសម្រាប់ការជួញដូរ BUY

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

### 2) គណនាការខាតសម្រាប់ការជួញដូរ SELL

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

### 3) គណនាសមាមាត្រហានិភ័យ/ផល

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

### 4) គណនាតម្លៃ pip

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

### 5) ប្រៀបធៀបផលចំណេញរវាង symbol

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

### 6) កំណត់ទំហំទីតាំងតាមហានិភ័យ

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

## 📚 មើលផងដែរ

* [OrderCalcMargin](./order_calc_margin.md) - គណនា margin ដែលត្រូវការ
* [OrderCheck](./order_check.md) - ផ្ទៀង order មុនដាក់
* [OrderSend](./order_send.md) - ដាក់ order តាមទីផ្សារ ឬ order រង់ចាំ
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - យកតម្លៃបច្ចុប្បន្ន
