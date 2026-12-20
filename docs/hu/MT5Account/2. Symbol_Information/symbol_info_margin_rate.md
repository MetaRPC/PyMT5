# Szimbólum margin ráták lekérése

> **Kérés:** margin ráták lekérése szimbólum és megbízástípus alapján.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_info_margin_rate(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolInfoMarginRate` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Low-level client (generated):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Kezdeti és fenntartási margin ráták egy szimbólumhoz és megbízástípushoz.
* **Miért kell.** Margin igény becslése megbízás előtt, tőkeáttételi feltételek megértése.
* **Mikor használd.** Kereskedés előtt, különösen BUY/SELL különbségeknél.

---

## 🎯 Cél

Margin követelmények lekérdezése:

* Szükséges margin pozíció nyitás előtt
* BUY vs. SELL margin különbségek
* Tőkeáttét hatása a marginra
* Szabad margin validálása
* Margin összehasonlítás szimbólumok között
* Pozícióméret tervezése elérhető margin alapján

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_info_margin_rate – hogyan működik](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Kérés üzenet:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter    | Típus                     | Leírás                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (kötelező)         | Szimbólumnév                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Megbízástípus (BUY, SELL stb.)          |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény |

---

## ⬆️ Kimenet

| Mező                     | Típus     | Python típus | Leírás                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Kezdeti margin ráta             |
| `maintenance_margin_rate` | `double` | `float`     | Fenntartási margin ráta         |

**Visszatérési érték:** `SymbolInfoMarginRateData` objektum a margin rátákkal.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban a teljes enum útvonalat használd a market_info modulból.

### `ENUM_ORDER_TYPE`

Definiálva: `mt5-term-api-market-info.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Vételi piaci megbízás |
| `ORDER_TYPE_SELL` | 1 | Eladási piaci megbízás |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit függő |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit függő |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop függő |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop függő |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit függő |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit függő |
| `ORDER_TYPE_CLOSE_BY` | 8 | Ellentétes megbízással zárás |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY margin ráták
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial margin rate: {rates.initial_margin_rate}")
print(f"Maintenance margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** `execute_with_reconnect` átmeneti gRPC hibákra.
* **Alap timeout:** Ha `deadline` `None`, határozatlan várakozás (vagy szerver timeout).
* **Ráták jelentése:**
  - **Kezdeti margin ráta:** pozíció nyitásakor (szerződés értékével szorozva)
  - **Fenntartási margin ráta:** nyitott pozíció fenntartásához
* **BUY vs. SELL:** Ugyanannál a szimbólumnál eltérhetnek.
* **Hedge számlák:** Általában azonos BUY/SELL ráták.
* **Netting számlák:** Iránytól függően eltérő számítás lehet.
* **Számítás:** Szükséges margin = (Contract Size × Volume × Price) × Margin Rate
* **UUID:** A terminál UUID-t a szerver generálja, ha nincs megadva. Streameléshez explicit `id_=uuid4()` a konstruktorban.

---

## 🔗 Használati példák

### 1) Margin ráták BUY megbízásra

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY Order Margin Rates:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Maintenance: {rates.maintenance_margin_rate}")
```

### 2) BUY vs. SELL összehasonlítás

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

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

### 3) Szükséges margin számítása kereskedés előtt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Margin igény pozíció nyitásához"""

    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Használat
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Required margin for 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Van-e elég szabad margin

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Elég-e a szabad margin a pozícióhoz"""

    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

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

# Használat
if await can_open_position(account, "EURUSD", 2.0):
    print("The account has enough free margin to open the 2.0 lot position (per this estimate)")
```

### 5) Margin ráták timeout-tal

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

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

### 6) Margin összehasonlítás szimbólumok között

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Margin igény több szimbólumra"""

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

# Használat
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Lásd még

* [symbol_info_double](./symbol_info_double.md) – double tulajdonságok (szerződésméret, árak)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) – margin konkrét megbízás paraméterekkel
* [account_info_double](../1. Account_Information/account_info_double.md) – számla margin információ