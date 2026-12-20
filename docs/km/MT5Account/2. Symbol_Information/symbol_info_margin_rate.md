# យកអត្រា Margin របស់ Symbol

> **សំណើ៖** យកអត្រា margin សម្រាប់ symbol និងប្រភេទ order។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_info_margin_rate(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolInfoMarginRate` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកអត្រា margin ដើម និង margin ថែទាំ សម្រាប់ symbol និងប្រភេទ order ជាក់លាក់។
* **ហេតុអ្វីត្រូវការ។** គណនាតម្រូវការ margin មុនដាក់ order ហើយយល់លក្ខខណ្ឌ leverage។
* **ពេលណាគួរប្រើ។** ប្រើមុនជួញដូរ ដើម្បីប៉ាន់ margin ដែលត្រូវការ ជាពិសេសសម្រាប់ប្រភេទ order ផ្សេងគ្នា (BUY/SELL)។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីសួរតម្រូវការ margin៖

* គណនា margin ដែលត្រូវការ មុនបើកទីតាំង
* យល់ភាពខុសគ្នានៃ margin រវាង order BUY និង SELL
* ប៉ាន់ឥទ្ធិពល leverage លើ margin
* ផ្ទៀង margin ដែលមាន មុនជួញដូរ
* ប្រៀបតម្រូវការ margin រវាង symbol
* រៀបទំហំទីតាំងតាម margin ដែលមាន

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_info_margin_rate - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**សារស្នើ៖**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | ប្រភេទ order (BUY, SELL ។ល។) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate` | `double` | `float` | អត្រា margin ដើម |
| `maintenance_margin_rate` | `double` | `float` | អត្រា margin ថែទាំ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolInfoMarginRateData` ជាមួយវាលអត្រា margin។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** ក្នុងកូដ Python ប្រើផ្លូវ enum ពេញពីម៉ូឌុល market_info។

### `ENUM_ORDER_TYPE`

កំណត់ក្នុង `mt5-term-api-market-info.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | order BUY តាមទីផ្សារ |
| `ORDER_TYPE_SELL` | 1 | order SELL តាមទីផ្សារ |
| `ORDER_TYPE_BUY_LIMIT` | 2 | order BUY LIMIT រង់ចាំ |
| `ORDER_TYPE_SELL_LIMIT` | 3 | order SELL LIMIT រង់ចាំ |
| `ORDER_TYPE_BUY_STOP` | 4 | order BUY STOP រង់ចាំ |
| `ORDER_TYPE_SELL_STOP` | 5 | order SELL STOP រង់ចាំ |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order BUY STOP LIMIT រង់ចាំ |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order SELL STOP LIMIT រង់ចាំ |
| `ORDER_TYPE_CLOSE_BY` | 8 | បិទដោយ order ផ្ទុយ |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get margin rates for BUY orders
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial margin rate: {rates.initial_margin_rate}")
print(f"Maintenance margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **អត្ថន័យអត្រា margin៖**
  - **អត្រា margin ដើម៖** អត្រាដែលប្រើពេលបើកទីតាំង (គុណនឹងតម្លៃកិច្ចសន្យា)
  - **អត្រា margin ថែទាំ៖** អត្រាដែលប្រើដើម្បីរក្សាទីតាំងបើក
* **ភាពខុសគ្នានៃអត្រា៖** order BUY និង SELL អាចមានអត្រា margin ខុសគ្នា សម្រាប់ symbol តែមួយ។
* **គណនី hedge៖** លើគណនី hedge អត្រា margin ជាធម្មតាដូចគ្នាសម្រាប់ BUY និង SELL។
* **គណនី netting៖** លើគណនី netting ការគណនា margin អាចខុសគ្នាតាមទិសទីតាំង។
* **ការគណនា៖** margin ដែលត្រូវការ = (ទំហំកិច្ចសន្យា × volume × តម្លៃ) × អត្រា margin
* **ការដោះស្រាយ UUID៖** UUID របស់ instance terminal ត្រូវបាន server បង្កើតស្វ័យប្រវត្តិ បើមិនបានផ្តល់។
  បើចង់គ្រប់គ្រងច្បាស់ (ឧ. ពេល stream) ដាក់ `id_=uuid4()` ទៅ constructor។

---

## 🔗 ឧទាហរណ៍

### 1) យកអត្រា margin សម្រាប់ order BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get margin rates for BUY order
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY Order Margin Rates:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Maintenance: {rates.maintenance_margin_rate}")
```

### 2) ប្រៀបអត្រា margin BUY និង SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get BUY margin rates
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Get SELL margin rates
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Margin Rates:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Same margin rates for both directions (hedge account)")
else:
    print("  Different margin rates (check account type)")
```

### 3) គណនា margin ដែលត្រូវការ មុនជួញដូរ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Calculate required margin for opening a position"""

    # Get margin rates
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Get contract size
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Get current price (ASK for BUY, BID for SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Calculate margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Usage
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Required margin for 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) ពិនិត្យថាមាន margin គ្រប់

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Check if account has sufficient margin to open position"""

    # Calculate required margin (from previous example)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Get free margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Check if sufficient
    if free_margin >= required_margin:
        print(f"[OK] Sufficient margin:")
        print(f"  Required: ${required_margin:.2f}")
        print(f"  Available: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Insufficient margin:")
        print(f"  Required: ${required_margin:.2f}")
        print(f"  Available: ${free_margin:.2f}")
        print(f"  Deficit: ${required_margin - free_margin:.2f}")
        return False

# Usage
if await can_open_position(account, "EURUSD", 2.0):
    print("The account has enough free margin to open the 2.0 lot position (per this estimate)")
```

### 5) យកអត្រា margin ជាមួយ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Set deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin rates retrieved: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 6) ប្រៀបតម្រូវការ margin រវាង symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Compare margin requirements for multiple symbols"""

    print(f"{'Symbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Usage
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 មើលផងដែរ

* [symbol_info_double](./symbol_info_double.md) - យកលក្ខណៈ double របស់ symbol (ទំហំកិច្ចសន្យា, តម្លៃ)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - គណនា margin សម្រាប់ប៉ារ៉ាម៉ែត្រ order ជាក់លាក់
* [account_info_double](../1. Account_Information/account_info_double.md) - យកព័ត៌មាន margin គណនី
