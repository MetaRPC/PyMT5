# Hämta marginalsatser för symbol

> **Begäran:** hämta marginalsatser för symbol och ordertyp.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_margin_rate(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoMarginRate` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta initial och underhållsmarginalsats för en specifik symbol och ordertyp.
* **Varför du behöver det.** Beräkna marginalkrav innan du lägger order och förstå hävstångsvillkoren.
* **När du använder det.** Använd före handel för att uppskatta marginalbehov, särskilt för olika ordertyper (BUY/SELL).

---

## 🎯 Syfte

Använd den för att fråga efter marginalkrav:

* Beräkna krävd marginal innan du öppnar positioner
* Förstå marginalskillnader mellan BUY- och SELL-order
* Uppskatta hävstångens inverkan på marginalen
* Validera tillgänglig marginal före handel
* Jämför marginalkrav mellan symboler
* Planera positionsstorlek utifrån tillgänglig marginal

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_margin_rate - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Metodsignatur

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Begäranmeddelande:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter    | Typ                      | Beskrivning                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (obligatorisk)     | Symbolnamn                            |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Ordertyp (BUY, SELL, osv.)            |
| `deadline`    | `datetime` (valfri)   | Deadline för gRPC-anropet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen |

---

## ⬆️ Utdata

| Field                     | Type     | Python Type | Beskrivning                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Initial marginalsats            |
| `maintenance_margin_rate` | `double` | `float`     | Underhållsmarginalsats          |

**Returvärde:** metoden returnerar ett `SymbolInfoMarginRateData`-objekt med fälten för marginalsatser.

---

## 🧱 Relaterade enums (från proto)

> **Obs!** I Python-kod använder du den fullständiga enum-sökvägen från market_info-modulen.

### `ENUM_ORDER_TYPE`

Definierad i `mt5-term-api-market-info.proto`.

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buy marknadsorder |
| `ORDER_TYPE_SELL` | 1 | Sell marknadsorder |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Väntande Buy Limit-order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Väntande Sell Limit-order |
| `ORDER_TYPE_BUY_STOP` | 4 | Väntande Buy Stop-order |
| `ORDER_TYPE_SELL_STOP` | 5 | Väntande Sell Stop-order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Väntande Buy Stop Limit-order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Väntande Sell Stop Limit-order |
| `ORDER_TYPE_CLOSE_BY` | 8 | Stäng med motsatt order |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta marginalsatser för BUY-order
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial marginalsats: {rates.initial_margin_rate}")
print(f"Underhållsmarginalsats: {rates.maintenance_margin_rate}")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Marginalsatsernas betydelse:**
  - **Initial marginalsats:** Satsen som används när en position öppnas (multiplicerad med kontraktsvärdet)
  - **Underhållsmarginalsats:** Satsen som används för att upprätthålla en öppen position
* **Satsskillnader:** BUY- och SELL-order kan ha olika marginalsatser för samma symbol.
* **Hedge-konton:** På hedge-konton är marginalsatserna vanligtvis desamma för BUY och SELL.
* **Netting-konton:** På netting-konton kan marginalberäkningarna skilja sig åt beroende på positionens riktning.
* **Beräkning:** Krävd marginal = (Kontraktsstorlek × Volym × Pris) × Marginalsats
* **UUID-hantering:** Terminalinstansens UUID genereras automatiskt av servern om det inte anges. 
  För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.
  
---

## 🔗 Användningsexempel

### 1) Hämta marginalsatser för BUY-order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta marginalsatser för BUY-order
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Marginalsatser för BUY-order:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Underhåll: {rates.maintenance_margin_rate}")
```

### 2) Jämför marginalsatser för BUY och SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta BUY-marginalsatser
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hämta SELL-marginalsatser
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Marginalsatser för XAUUSD:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Underhåll: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Underhåll: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samma marginalsatser för båda riktningarna (hedge-konto)")
else:
    print("  Olika marginalsatser (kontrollera kontotyp)")
```

### 3) Beräkna krävd marginal före handel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Beräkna krävd marginal för att öppna en position"""

    # Hämta marginalsatser
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Hämta kontraktsstorlek
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hämta aktuellt pris (ASK för BUY, BID för SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Beräkna marginal
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Användning
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Krävd marginal för 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Kontrollera om tillräcklig marginal finns

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Kontrollera om kontot har tillräcklig marginal för att öppna en position"""

    # Beräkna krävd marginal (från föregående exempel)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Hämta fri marginal
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Kontrollera om tillräckligt
    if free_margin >= required_margin:
        print(f"[OK] Tillräcklig marginal:")
        print(f"  Krävd: ${required_margin:.2f}")
        print(f"  Tillgänglig: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Otillräcklig marginal:")
        print(f"  Krävd: ${required_margin:.2f}")
        print(f"  Tillgänglig: ${free_margin:.2f}")
        print(f"  Underskott: ${required_margin - free_margin:.2f}")
        return False

# Användning
if await can_open_position(account, "EURUSD", 2.0):
    print("Kontot har tillräckligt med fri marginal för att öppna positionen på 2.0 lot (enligt denna uppskattning)")
```

### 5) Hämta marginalsatser med timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Ställ in deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Marginalsatser hämtade: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

### 6) Jämför marginalkrav mellan symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Jämför marginalkrav för flera symboler"""

    print(f"{'Symbol':<10} {'Initial sats':<15} {'Underhållssats':<20}")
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

# Användning
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Se även

* [symbol_info_double](./symbol_info_double.md) - Hämta symbolens double-egenskaper (kontraktsstorlek, priser)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Beräkna marginal för specifika orderparametrar
* [account_info_double](../1. Account_Information/account_info_double.md) - Hämta kontots marginalinformation
