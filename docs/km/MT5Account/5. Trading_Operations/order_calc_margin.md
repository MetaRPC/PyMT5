# គណនា margin ដែលត្រូវការ

> **សំណើ៖** គណនា margin ដែលត្រូវការ សម្រាប់ប្រតិបត្តិការជួញដូរដែលគ្រោង។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.order_calc_margin(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradeFunctions`
* **និយមន័យ proto៖** `OrderCalcMargin` (កំណត់ក្នុង `mt5-term-api-trade-functions.proto`)
* **enum ក្នុងវិធីនេះ៖** 1 enum សរុប 9 ថេរ (បញ្ចូល 1)

### RPC

* **សេវា៖** `mt5_term_api.TradeFunctions`
* **វិធី៖** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** គណនា margin ដែលត្រូវការ សម្រាប់ការជួញដូរ ដោយមិនប្រតិបត្តិ។
* **ហេតុអ្វីត្រូវការ។** រៀបទំហំទីតាំង និងការគ្រប់គ្រងហានិភ័យ។
* **រូបិយប័ណ្ណគណនី។** ត្រឡប់ margin ជារូបិយប័ណ្ណគណនី (USD, EUR ។ល។)។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* គណនា margin ដែលត្រូវការ មុនជួញដូរ
* រកទំហំទីតាំងអតិបរមាដែល margin ទំនេរគ្រប់
* រៀបទីតាំងច្រើន
* គណនាការគ្រប់គ្រងហានិភ័យ
* វិភាគ margin ផលប័ត្រ
* ប្រៀបធៀបតម្រូវការ margin រវាង symbol

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[OrderCalcMargin - របៀបដំណើរការ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_margin_HOW.md)**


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

**សារស្នើ៖**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | សំណើគណនា margin |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត) |

**វាល OrderCalcMarginRequest៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | ឈ្មោះ symbol (ឧ. "EURUSD") |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | ប្រភេទ order (enum) |
| `volume`     | `double`                | បរិមាណជួញដូរគិតជា lot |
| `open_price` | `double`                | តម្លៃបើក order |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `OrderCalcMarginData` ដែលមានលទ្ធផលគណនា margin។

**វាល OrderCalcMarginData៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | margin ដែលត្រូវការ ជារូបិយប័ណ្ណគណនី |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `ENUM_ORDER_TYPE_TF`

ប្រើក្នុង `OrderCalcMarginRequest` ដើម្បីបញ្ជាក់ប្រភេទ order សម្រាប់គណនា margin។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | order ទិញតាមទីផ្សារ |
| `ORDER_TYPE_TF_SELL`          | 1     | order លក់តាមទីផ្សារ |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | order រង់ចាំ buy limit |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | order រង់ចាំ sell limit |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | order រង់ចាំ buy stop |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | order រង់ចាំ sell stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | order រង់ចាំ buy stop limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | order រង់ចាំ sell stop limit |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **មិនប្រតិបត្តិ៖** វិធីនេះគ្រាន់តែគណនា margin មិនប្រតិបត្តិ order។
* **សំណើដូចគ្នា៖** ប្រើទម្រង់សំណើដូច `order_send`។
* **ឥទ្ធិពល leverage៖** លទ្ធផលអាស្រ័យលើ leverage របស់ symbol និងការកំណត់គណនី។
* **គណនាពីតម្លៃបច្ចុប្បន្ន៖** ប្រើតម្លៃទីផ្សារពេលនេះសម្រាប់ការគណនា។
* **ខុសពី order_check៖** វិធីនេះត្រឡប់តែ margin។ `order_check` ផ្ទៀង order ទាំងមូល។

---

## 🔗 ឧទាហរណ៍

### 1) គណនា margin សម្រាប់ការជួញដូរតែមួយ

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

### 2) ប្រៀបធៀប margin រវាង symbol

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

### 3) គណនាទំហំទីតាំងអតិបរមា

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

### 4) គណនា margin ផលប័ត្រ

```python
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

### 5) កំណត់ទំហំទីតាំងតាមការប្រើ margin

> **ចំណាំ៖** margin ដែលត្រូវការ **មិនមែន** ការខាតអតិបរមានៃការជួញដូរ។ ឧទាហរណ៍នេះកំណត់ពិដាន **ការប្រើ margin** ជាភាគរយនៃ balance។ បើចង់កំណត់ទំហំតាមហានិភ័យពិត (ការខាតដល់ Stop Loss) ប្រើ `order_calc_profit` ជាមួយតម្លៃ SL។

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

### 6) ថ្នាក់ជំនួយគណនា margin

```python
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

## 📚 មើលផងដែរ

* [OrderCheck](./order_check.md) - ផ្ទៀង order ពេញ (រួម margin)
* [OrderCalcProfit](./order_calc_profit.md) - គណនាចំណេញ/ខាតដែលគិតទុក
* [OrderSend](./order_send.md) - ប្រតិបត្តិ order
* [AccountSummary](../1.%20Account_Information/account_summary.md) - យកព័ត៌មាន margin គណនី
