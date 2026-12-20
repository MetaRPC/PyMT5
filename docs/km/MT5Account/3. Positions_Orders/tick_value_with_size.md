# យកតម្លៃ tick និងទំហំកិច្ចសន្យាសម្រាប់ symbol

> **ស្នើ៖** ព័ត៌មានតម្លៃ tick និងទំហំកិច្ចសន្យាសម្រាប់ symbol ច្រើន។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.tick_value_with_size(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountHelper`
* **និយមន័យ proto៖** `TickValueWithSize` (កំណត់ក្នុង `mt5-term-api-account-helper.proto`)
* **enum ក្នុងវិធីនេះ៖** 0 enum (រចនាសម្ព័ន្ធទិន្នន័យសាមញ្ញ)

### RPC

* **សេវា៖** `mt5_term_api.AccountHelper`
* **វិធី៖** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកតម្លៃ tick និងទំហំកិច្ចសន្យាសម្រាប់ symbol ច្រើនក្នុងការហៅម្ដង។
* **ហេតុអ្វីត្រូវការ។** គណនាតម្លៃទីតាំង, margin ដែលត្រូវការ និងចំណេញ/ខាតជារូបិយប័ណ្ណគណនី។
* **ពេលណាគួរប្រើ។** ប្រើមុនជួញដូរ ដើម្បីដឹងតម្លៃ tick និងទំហំកិច្ចសន្យាសម្រាប់គណនាហានិភ័យ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកប៉ារ៉ាម៉ែត្រជួញដូរសំខាន់៖

* យកតម្លៃ tick (តម្លៃនៃចលនា tick មួយ)
* យកទំហំ tick (ការប្តូរតម្លៃតូចបំផុត)
* យកទំហំកិច្ចសន្យា (ទំហំ lot)
* គណនាចំណេញ/ខាតក្នុងមួយ tick
* យល់ពី margin ដែលត្រូវការ
* សួរ symbol ច្រើនម្ដង បានសន្សំ

---

## 📚 មេរៀន

ចង់បានការពន្យល់ម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [tick_value_with_size - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**សារស្នើ៖**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `symbols` | `list[str]` (ចាំបាច់) | បញ្ជីឈ្មោះ symbol ដែលត្រូវសួរ |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**របៀបប្រើ៖**

```python
from datetime import datetime, timedelta, timezone

# Query multiple symbols
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ លទ្ធផល - `TickValueWithSizeData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | បញ្ជីព័ត៌មានតម្លៃ/ទំហំ tick តាម symbol |

**TickSizeSymbol នីមួយៗមាន៖**

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `Index` | `int32` | `int` | លេខសន្ទស្សន៍ក្នុងលទ្ធផល |
| `Name` | `string` | `str` | ឈ្មោះ symbol |
| `TradeTickValue` | `double` | `float` | តម្លៃ tick (សម្រាប់ទាំងចំណេញ និងខាត) |
| `TradeTickValueProfit` | `double` | `float` | តម្លៃ tick សម្រាប់គណនាចំណេញ |
| `TradeTickValueLoss` | `double` | `float` | តម្លៃ tick សម្រាប់គណនាខាត |
| `TradeTickSize` | `double` | `float` | ការប្តូរតម្លៃតូចបំផុត (ទំហំ tick) |
| `TradeContractSize` | `double` | `float` | ទំហំកិច្ចសន្យា (ទំហំ lot ឧ. 100000 សម្រាប់ EURUSD) |

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **សួរជាក្រុម៖** ដាក់ symbol ច្រើនក្នុងការហៅម្ដង ដើម្បីសន្សំ។
* **តម្លៃ tick៖** តម្លៃជារូបិយប័ណ្ណគណនីនៃចលនា tick មួយ។
* **ទំហំកិច្ចសន្យា៖** ទំហំ lot ស្តង់ដារមួយ (ឧ. 100000 ឯកតាសម្រាប់ EURUSD)។
* **គណនាចំណេញ/ខាត៖** ប្រើតម្លៃ tick និងទំហំ tick ដើម្បីគណនា P/L ក្នុងមួយ pip/tick។
* **ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ៖** មានការការពារកំហុស gRPC បណ្តោះអាសន្ន។
* **ត្រូវភ្ជាប់សិន៖** ហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` សិន។
* **ហៅស្របគ្នាបាន៖** ហៅស្របគ្នាពី task asyncio ច្រើនបានដោយសុវត្ថិភាព។

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកតម្លៃ tick សម្រាប់ symbol ច្រើន

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick Value: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  Contract Size: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### ឧទាហរណ៍ 2៖ គណនាចំណេញក្នុងមួយ pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Calculate profit per pip for given symbol and volume"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate profit per pip (assuming 10 ticks per pip for most pairs)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Usage:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### ឧទាហរណ៍ 3៖ គណនា margin ដែលត្រូវការ

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Calculate margin requirement for position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Contract Size * Lots * Price) / Leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margin calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Price: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Required Margin: ${margin:.2f}")

    return margin

# Usage:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### ឧទាហរណ៍ 4៖ យកព័ត៌មាន tick សម្រាប់គូធំទាំងអស់

```python
async def get_major_pairs_info(account: MT5Account):
    """Get tick value info for major currency pairs"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nMajor Pairs Tick Information:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Usage:
await get_major_pairs_info(account)
```

### ឧទាហរណ៍ 5៖ គណនាតម្លៃទីតាំង

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Calculate total position value"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Position value = Contract Size * Lots * Price
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nPosition Value Calculation:")
    print(f"  Symbol: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Price: {price}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Position Value: ${position_value:,.2f}")

    return result

# Usage:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### ឧទាហរណ៍ 6៖ ប្រៀបធៀបតម្លៃ tick រវាង symbol

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Compare tick values across multiple symbols"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sort by tick value
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbols sorted by tick value:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Usage:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### ឧទាហរណ៍ 7៖ គណនាចម្ងាយ stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate pips allowed
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss Calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

# Usage:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### ឧទាហរណ៍ 8៖ ផ្ទៀងថា symbol មាន

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Check which symbols are valid and available"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nSymbol Validation:")
    print(f"  Valid symbols: {valid}")
    if invalid:
        print(f"  Invalid symbols: {invalid}")

    return result

# Usage:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## លំនាំប្រើញឹកញាប់

### យកតម្លៃ tick សម្រាប់ symbol តែមួយ

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Get tick value for single symbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### គណនាហានិភ័យក្នុងមួយទីតាំង

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Calculate risk amount for position with SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 មើលផងដែរ

* [opened_orders](./opened_orders.md) - យកទីតាំងដែលកំពុងបើក
* [positions_total](./positions_total.md) - យកចំនួនទីតាំងបើក
