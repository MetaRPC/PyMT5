# Hent margin-satser for symbol

> **Anmodning:** hent margin-satser for symbol og ordretype.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_margin_rate(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoMarginRate` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Low-level-klient (genereret):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent initial og maintenance margin-satser for et bestemt symbol og en bestemt ordretype.
* **Hvorfor du har brug for det.** Beregn margin-krav før placering af ordrer, og forstå gearingsvilkårene.
* **Hvornår det skal bruges.** Brug det før handel for at estimere margin-behov, især for forskellige ordretyper (BUY/SELL).

---

## 🎯 Formål

Brug det til at forespørge margin-krav:

* Beregn den krævede margin før åbning af positioner
* Forstå forskelle i margin mellem BUY- og SELL-ordrer
* Estimér gearingens indvirkning på margin
* Validér tilgængelig margin før handel
* Sammenlign margin-krav på tværs af symboler
* Planlæg positionsstørrelse ud fra tilgængelig margin

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Metodesignatur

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

| Parameter    | Type                     | Beskrivelse                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (påkrævet)         | Symbolnavn                            |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Ordretype (BUY, SELL osv.)            |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kaldet (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen |

---

## ⬆️ Output

| Felt                      | Type     | Python-type | Beskrivelse                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Initial margin-sats             |
| `maintenance_margin_rate` | `double` | `float`     | Maintenance margin-sats         |

**Returværdi:** Metoden returnerer et `SymbolInfoMarginRateData`-objekt med margin-sats-felter.

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode bruges den fulde enum-sti fra market_info-modulet.

### `ENUM_ORDER_TYPE`

Defineret i `mt5-term-api-market-info.proto`.

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buy market-ordre |
| `ORDER_TYPE_SELL` | 1 | Sell market-ordre |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit afventende ordre |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit afventende ordre |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop afventende ordre |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop afventende ordre |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit afventende ordre |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit afventende ordre |
| `ORDER_TYPE_CLOSE_BY` | 8 | Luk via modsatrettet ordre |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent margin-satser for BUY-ordrer
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial margin-sats: {rates.initial_margin_rate}")
print(f"Maintenance margin-sats: {rates.maintenance_margin_rate}")
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Margin-satsernes betydning:**
  - **Initial margin-sats:** Satsen der bruges ved åbning af en position (ganget med kontraktværdien)
  - **Maintenance margin-sats:** Satsen der bruges til at opretholde en åben position
* **Forskelle i satser:** BUY- og SELL-ordrer kan have forskellige margin-satser for samme symbol.
* **Hedge-konti:** På hedge-konti er margin-satserne typisk de samme for BUY og SELL.
* **Netting-konti:** På netting-konti kan margin-beregningerne afvige afhængigt af positionens retning.
* **Beregning:** Krævet margin = (Kontraktstørrelse × Volumen × Pris) × Margin-sats
* **UUID-håndtering:** Terminal-instansens UUID genereres automatisk af serveren, hvis den ikke angives.
  For eksplicit kontrol (f.eks. i streaming-scenarier) sendes `id_=uuid4()` til constructoren.
  
---

## 🔗 Eksempler på brug

### 1) Hent margin-satser for BUY-ordre

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent margin-satser for BUY-ordre
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margin-satser for BUY-ordre:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Maintenance: {rates.maintenance_margin_rate}")
```

### 2) Sammenlign margin-satser for BUY vs SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent margin-satser for BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hent margin-satser for SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin-satser:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samme margin-satser i begge retninger (hedge-konto)")
else:
    print("  Forskellige margin-satser (tjek kontotypen)")
```

### 3) Beregn krævet margin før handel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Beregn krævet margin for åbning af en position"""

    # Hent margin-satser
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Hent kontraktstørrelse
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hent aktuel pris (ASK for BUY, BID for SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Beregn margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Brug
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Krævet margin for 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Tjek om der er tilstrækkelig margin til rådighed

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Tjek om kontoen har tilstrækkelig margin til at åbne en position"""

    # Beregn krævet margin (fra forrige eksempel)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Hent fri margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Tjek om der er tilstrækkeligt
    if free_margin >= required_margin:
        print(f"[OK] Tilstrækkelig margin:")
        print(f"  Krævet: ${required_margin:.2f}")
        print(f"  Til rådighed: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Utilstrækkelig margin:")
        print(f"  Krævet: ${required_margin:.2f}")
        print(f"  Til rådighed: ${free_margin:.2f}")
        print(f"  Underskud: ${required_margin - free_margin:.2f}")
        return False

# Brug
if await can_open_position(account, "EURUSD", 2.0):
    print("Kontoen har nok fri margin til at åbne en 2.0 lot-position (ifølge dette estimat)")
```

### 5) Hent margin-satser med timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Sæt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin-satser hentet: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout eller fejl: {e}")
```

### 6) Sammenlign margin-krav på tværs af symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Sammenlign margin-krav for flere symboler"""

    print(f"{'Symbol':<10} {'Initial-sats':<15} {'Maintenance-sats':<20}")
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

# Brug
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaber for symbol (kontraktstørrelse, priser)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Beregn margin for specifikke ordreparametre
* [account_info_double](../1. Account_Information/account_info_double.md) - Hent kontoens margin-information
