# Margin-Raten eines Symbols abrufen

> **Anfrage:** Margin-Raten für ein Symbol und einen Order-Typ abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_margin_rate(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoMarginRate` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Die initiale und die Erhaltungs-Margin-Rate für ein bestimmtes Symbol und einen Order-Typ abrufen.
* **Wozu es dient.** Margin-Anforderungen vor dem Platzieren von Orders berechnen, die Hebelbedingungen verstehen.
* **Wann verwenden.** Vor dem Handel verwenden, um den Margin-Bedarf abzuschätzen, besonders für verschiedene Order-Typen (BUY/SELL).

---

## 🎯 Zweck

Verwenden Sie es, um Margin-Anforderungen abzufragen:

* Erforderliche Margin vor dem Eröffnen von Positionen berechnen
* Margin-Unterschiede zwischen BUY- und SELL-Orders verstehen
* Den Einfluss des Hebels auf die Margin abschätzen
* Verfügbare Margin vor dem Handel prüfen
* Margin-Anforderungen über Symbole hinweg vergleichen
* Die Positionsgröße auf Basis der verfügbaren Margin planen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_margin_rate - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Antwort-Nachricht:**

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

## 🔽 Eingabe

| Parameter    | Typ                     | Beschreibung                          |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (erforderlich)         | Symbolname                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Order-Typ (BUY, SELL usw.)          |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation |

---

## ⬆️ Ausgabe

| Feld                     | Typ     | Python-Typ | Beschreibung                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Initiale Margin-Rate             |
| `maintenance_margin_rate` | `double` | `float`     | Erhaltungs-Margin-Rate         |

**Rückgabewert:** Die Methode gibt ein `SymbolInfoMarginRateData`-Objekt mit den Margin-Raten-Feldern zurück.

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Verwenden Sie im Python-Code den vollständigen Enum-Pfad aus dem Modul market_info.

### `ENUM_ORDER_TYPE`

Definiert in `mt5-term-api-market-info.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Market-Buy-Order |
| `ORDER_TYPE_SELL` | 1 | Market-Sell-Order |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy-Limit-Pending-Order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell-Limit-Pending-Order |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy-Stop-Pending-Order |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell-Stop-Pending-Order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy-Stop-Limit-Pending-Order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell-Stop-Limit-Pending-Order |
| `ORDER_TYPE_CLOSE_BY` | 8 | Schließen durch eine Gegenorder |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Margin-Raten für BUY-Orders abrufen
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial-Margin-Satz: {rates.initial_margin_rate}")
print(f"Maintenance-Margin-Satz: {rates.maintenance_margin_rate}")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Bedeutung der Margin-Raten:**
  - **Initiale Margin-Rate:** Die Rate, die beim Eröffnen einer Position verwendet wird (multipliziert mit dem Kontraktwert)
  - **Erhaltungs-Margin-Rate:** Die Rate, die zum Halten einer offenen Position verwendet wird
* **Unterschiede der Raten:** BUY- und SELL-Orders können für dasselbe Symbol unterschiedliche Margin-Raten haben.
* **Hedge-Konten:** Auf Hedge-Konten sind die Margin-Raten für BUY und SELL üblicherweise gleich.
* **Netting-Konten:** Auf Netting-Konten können die Margin-Berechnungen je nach Positionsrichtung unterschiedlich sein.
* **Berechnung:** Erforderliche Margin = (Kontraktgröße × Volumen × Kurs) × Margin-Rate
* **UUID-Behandlung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, wenn sie nicht angegeben ist.
  Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Margin-Raten für eine BUY-Order abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Margin-Raten für BUY-Order abrufen
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY Order Margin-Sätze:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Maintenance: {rates.maintenance_margin_rate}")
```

### 2) Margin-Raten von BUY und SELL vergleichen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY-Margin-Raten abrufen
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-Margin-Raten abrufen
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Margin-Sätze:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Gleiche Margin-Sätze für beide Richtungen (Hedge-Konto)")
else:
    print("  Unterschiedliche Margin-Sätze (Kontotyp prüfen)")
```

### 3) Erforderliche Margin vor dem Handel berechnen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Erforderliche Margin für das Eröffnen einer Position berechnen"""

    # Margin-Raten abrufen
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Kontraktgröße abrufen
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Aktuellen Kurs abrufen (ASK für BUY, BID für SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Margin berechnen
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Verwendung
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Erforderliche Margin für 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Prüfen, ob genügend Margin verfügbar ist

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Prüfen, ob das Konto genügend Margin zum Eröffnen einer Position hat"""

    # Erforderliche Margin berechnen (aus dem vorherigen Beispiel)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Freie Margin abrufen
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Ausreichend prüfen
    if free_margin >= required_margin:
        print(f"[OK] Ausreichende Margin:")
        print(f"  Erforderlich: ${required_margin:.2f}")
        print(f"  Verfügbar: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Unzureichende Margin:")
        print(f"  Erforderlich: ${required_margin:.2f}")
        print(f"  Verfügbar: ${free_margin:.2f}")
        print(f"  Defizit: ${required_margin - free_margin:.2f}")
        return False

# Verwendung
if await can_open_position(account, "EURUSD", 2.0):
    print("Das Konto hat genügend freie Margin, um die 2.0-lot-Position zu eröffnen (laut dieser Schätzung)")
```

### 5) Margin-Raten mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Deadline setzen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin-Sätze abgerufen: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

### 6) Margin-Anforderungen über Symbole hinweg vergleichen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Margin-Anforderungen für mehrere Symbole vergleichen"""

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
            print(f"{symbol:<10} FEHLER: {e}")

# Verwendung
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Siehe auch

* [symbol_info_double](./symbol_info_double.md) - double-Eigenschaften eines Symbols abrufen (Kontraktgröße, Kurse)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Margin für bestimmte Order-Parameter berechnen
* [account_info_double](../1. Account_Information/account_info_double.md) - Margin-Informationen des Kontos abrufen
