# Kunin ang Margin Rate ng Symbol

> **Request:** kunin ang margin rate para sa symbol at uri ng order.

**Impormasyon sa API:**

* **Low-level API:** `MT5Account.symbol_info_margin_rate(...)` (tinukoy sa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Definisyon ng proto:** `SymbolInfoMarginRate` (tinukoy sa `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Low-level client (generated):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Ang mahalaga lang

* **Ano ito.** Retrieve initial and maintenance margin rates for a specific symbol and order type.
* **Bakit mo kailangan ito.** Calculate margin requirements before placing orders, understand leverage conditions.
* **Kailan gamitin.** Use before trading to estimate margin needs, especially for different order types (BUY/SELL).

---

## 🎯 Layunin

Gamitin para mag-query ng margin requirement:

* Kalkulahin ang margin bago magbukas ng posisyon
* Unawain ang pagkakaiba ng margin sa BUY at SELL
* Tasahin ang epekto ng leverage sa margin
* I-validate ang available margin bago mag-trade
* Paghambingin ang margin requirement sa iba't ibang symbol
* Magplano ng position size ayon sa available na margin

---

## 📚 Tutorial

Para sa detalyadong paliwanag nang linya-linya kasama ang mga halimbawa, tingnan:
**-> [symbol_info_margin_rate - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Signature ng Metode

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Request message:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Reply message:**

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

## 🔽 Input

| Parameter    | Type                     | Deskripsyon                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (kinakailangan)         | Symbol name                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Order type (BUY, SELL, etc.)          |
| `deadline`    | `datetime` (opsyonal)   | Deadline para sa gRPC call (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (opsyonal) | Event para kanselahin ang operasyon |

---

## ⬆️ Output

| Field                     | Type     | Python Type | Deskripsyon                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Initial margin rate             |
| `maintenance_margin_rate` | `double` | `float`     | Maintenance margin rate         |

**Return value:** The method returns `SymbolInfoMarginRateData` object with margin rate fields.

---

## 🧱 Kaugnay na enum (mula sa proto)

> **Paalala:** In Python code, use the full enum path from the market_info module.

### `ENUM_ORDER_TYPE`

Tinukoy sa `mt5-term-api-market-info.proto`.

| Constant | Value | Deskripsyon |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buy market order |
| `ORDER_TYPE_SELL` | 1 | Sell market order |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending order |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending order |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit pending order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit pending order |
| `ORDER_TYPE_CLOSE_BY` | 8 | Close by opposite order |

**Paggamit sa Python:**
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

## 🧩 Mga tala at tip

* **Automatic reconnection:** Built-in protection against transient gRPC errors with automatic reconnection via `execute_with_reconnect`.
* **Default na timeout:** Kung ang `deadline` ay `None`, maghihintay ang method nang walang hanggan (o hanggang sa timeout ng server).
* **Margin rates meaning:**
  - **Initial margin rate:** The rate used when opening a position (multiplied by contract value)
  - **Maintenance margin rate:** The rate used for maintaining an open position
* **Rate differences:** BUY and SELL orders may have different margin rates for the same symbol.
* **Hedge accounts:** On hedge accounts, margin rates are typically the same for BUY and SELL.
* **Netting accounts:** On netting accounts, margin calculations may differ based on position direction.
* **Calculation:** Required margin = (Contract Size × Volume × Price) × Margin Rate
* **UUID handling:** The terminal instance UUID is auto-generated by the server if not provided. 
  For explicit control (e.g., in streaming scenarios), pass `id_=uuid4()` to constructor.
  
---

## 🔗 Mga halimbawa ng paggamit

### 1) Get margin rates for BUY order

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

### 2) Compare BUY vs SELL margin rates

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

### 3) Calculate required margin before trading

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

### 4) Check if sufficient margin available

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

### 5) Get margin rates with timeout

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

### 6) Compare margin requirements across symbols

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

## 📚 Tingnan din

* [symbol_info_double](./symbol_info_double.md) - Get symbol double properties (contract size, prices)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Calculate margin for specific order parameters
* [account_info_double](../1. Account_Information/account_info_double.md) - Get account margin information
