# double-Eigenschaft eines Symbols abrufen

> **Anfrage:** den Wert einer Eigenschaft vom Typ double für ein Symbol abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_double(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoDouble` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Einen einzelnen Wert einer Eigenschaft vom Typ double für ein Symbol abrufen (BID, ASK, VOLUME usw.).
* **Wozu es dient.** Bestimmte numerische Eigenschaften eines Symbols abrufen, ohne alle Symboldaten zu laden.
* **Wann verwenden.** Verwenden Sie `symbol_params_many()` für mehrere Eigenschaften. Verwenden Sie diese Methode für Abfragen einer einzelnen Eigenschaft.

---

## 🎯 Zweck

Verwenden Sie es, um bestimmte double-Eigenschaften eines Symbols abzufragen:

* Aktuelle BID/ASK-Kurse abrufen
* Handelsvolumen prüfen
* Margin-Anforderungen abrufen
* Swap-Raten abrufen
* Tick-Werte und Kontraktgrößen abfragen
* Session-Kurse und -Limits überwachen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_double - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Eingabe

| Parameter   | Typ                            | Beschreibung                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (erforderlich)                | Symbolname                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Abzurufende Eigenschaft (BID, ASK usw.) |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                    |

---

## ⬆️ Ausgabe - `SymbolInfoDoubleData`

| Feld   | Typ     | Python-Typ | Beschreibung                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Der Wert der angeforderten Eigenschaft  |

**Rückgabewert:** Die Methode gibt ein `SymbolInfoDoubleData`-Objekt zurück. Der Zugriff auf den numerischen Wert erfolgt über das Attribut `.value`.

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Verwenden Sie im Python-Code den vollständigen Enum-Pfad aus dem Modul market_info.

### `SymbolInfoDoubleProperty`

Definiert in `mt5-term-api-market-info.proto`.

### Kurs-Eigenschaften

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Aktueller Bid-Kurs |
| `SYMBOL_BIDHIGH` | 1 | Maximaler Bid des Tages |
| `SYMBOL_BIDLOW` | 2 | Minimaler Bid des Tages |
| `SYMBOL_ASK` | 3 | Aktueller Ask-Kurs |
| `SYMBOL_ASKHIGH` | 4 | Maximaler Ask des Tages |
| `SYMBOL_ASKLOW` | 5 | Minimaler Ask des Tages |
| `SYMBOL_LAST` | 6 | Kurs des letzten Deals |
| `SYMBOL_LASTHIGH` | 7 | Maximaler Last des Tages |
| `SYMBOL_LASTLOW` | 8 | Minimaler Last des Tages |

### Volumen-Eigenschaften

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Reales Volumen des Tages |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Maximales reales Volumen des Tages |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Minimales reales Volumen des Tages |
| `SYMBOL_VOLUME_MIN` | 22 | Minimales Volumen für einen Deal |
| `SYMBOL_VOLUME_MAX` | 23 | Maximales Volumen für einen Deal |
| `SYMBOL_VOLUME_STEP` | 24 | Minimaler Schritt der Volumenänderung |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maximal zulässiges aggregiertes Volumen |

### Handels-Eigenschaften

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Point-Wert des Symbols |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Berechneter Tick-Wert für eine Position |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Berechneter Tick-Wert für Gewinn |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Berechneter Tick-Wert für Verlust |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minimale Kursänderung |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Handelskontraktgröße |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Aufgelaufene Zinsen |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nennwert |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Liquiditätsrate |

### Swap-Raten

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Swap-Wert für Long-Position |
| `SYMBOL_SWAP_SHORT` | 27 | Swap-Wert für Short-Position |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap-Wert für Sonntag |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap-Wert für Montag |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap-Wert für Dienstag |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap-Wert für Mittwoch |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap-Wert für Donnerstag |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap-Wert für Freitag |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap-Wert für Samstag |

### Margin-Anforderungen

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Initiale Margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Erhaltungsmargin |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged Margin |

### Session-Eigenschaften

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Gesamtvolumen der aktuellen Session |
| `SYMBOL_SESSION_TURNOVER` | 38 | Gesamtumsatz der aktuellen Session |
| `SYMBOL_SESSION_INTEREST` | 39 | Gesamter Open Interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Aktuelles Volumen der Buy-Orders |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Aktuelles Volumen der Sell-Orders |
| `SYMBOL_SESSION_OPEN` | 42 | Eröffnungskurs der aktuellen Session |
| `SYMBOL_SESSION_CLOSE` | 43 | Schlusskurs der aktuellen Session |
| `SYMBOL_SESSION_AW` | 44 | Gewichteter Durchschnittskurs |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Abrechnungskurs der aktuellen Session |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Minimalkurs der aktuellen Session |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Maximalkurs der aktuellen Session |

### Kursanalyse & Optionen

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Strike-Kurs der Option |
| `SYMBOL_PRICE_CHANGE` | 49 | Kursänderung in % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Kursvolatilität in % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Theoretischer Optionskurs |
| `SYMBOL_PRICE_DELTA` | 52 | Delta der Option/des Warrants |
| `SYMBOL_PRICE_THETA` | 53 | Theta der Option/des Warrants |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma der Option/des Warrants |
| `SYMBOL_PRICE_VEGA` | 55 | Vega der Option/des Warrants |
| `SYMBOL_PRICE_RHO` | 56 | Rho der Option/des Warrants |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega der Option/des Warrants |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensitivität der Option/des Warrants |
| `SYMBOL_COUNT` | 59 | Gesamtanzahl der Eigenschaften |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Zugriff auf Kurs-Konstanten
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Verwendung im Methodenaufruf
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Verfügbarkeit von Eigenschaften:** Nicht alle Eigenschaften sind für alle Symbole verfügbar. Prüfen Sie die Broker-Dokumentation für symbolspezifische Eigenschaften.
* **Tick-Werte:** Verwenden Sie die `SYMBOL_TRADE_TICK_VALUE`-Eigenschaften für genaue Gewinn-/Verlustberechnungen.
* **Volumen-Limits:** Prüfen Sie immer `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` und `SYMBOL_VOLUME_STEP`, bevor Sie Orders platzieren.

---

## 🔗 Anwendungsbeispiele

### 1) BID- und ASK-Kurse abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID-Kurs abrufen (kurzes Format - empfohlen)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK-Kurs abrufen
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Spread berechnen
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Volumen-Limits für den Handel abrufen

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Get volume constraints for a symbol"""

    # Minimales Volumen abrufen
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Maximales Volumen abrufen
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Volumen-Schritt abrufen
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volumen-Grenzen für {symbol}:")
    print(f"  Min.: {min_vol_data.value:.2f} lots")
    print(f"  Max.: {max_vol_data.value:.2f} lots")
    print(f"  Schritt: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Verwendung:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Swap-Raten abrufen

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Get long and short swap rates"""

    # Swap für Long-Position abrufen
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Swap für Short-Position abrufen
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap für {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Verwendung:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Tick-Größe und Kontraktgröße abrufen

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Get tick size and contract size for precise calculations"""

    # Tick-Größe abrufen (minimale Kursänderung)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Kontraktgröße abrufen
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Point-Wert abrufen
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Handelsspezifikationen für {symbol}:")
    print(f"  Tick-Größe: {tick_size_data.value}")
    print(f"  Kontraktgröße: {contract_size_data.value}")
    print(f"  Point-Wert: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Verwendung:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Prüfen, ob der Kurs innerhalb der Session-Limits liegt

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Check if price is within current session limits"""

    # Kurs-Limits der Session abrufen
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Preis {price} liegt innerhalb der Grenzen [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Preis {price} liegt außerhalb der Grenzen [{min_price}, {max_price}]")
        return False

# Verwendung:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Gängige Muster

### Volumen vor der Order validieren

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Validate volume meets symbol requirements"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Bereich prüfen
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volumen {volume} außerhalb des Bereichs [{min_vol}, {max_vol}]")
        return False

    # Schritt prüfen
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volumen {volume} passt nicht zu Schritt {step}")
        return False

    return True
```

### Aktuellen Marktkurs abrufen

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Get current market price for buy or sell"""

    if side.upper() == "BUY":
        # Für Buy-Orders den ASK-Kurs verwenden
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Für Sell-Orders den BID-Kurs verwenden
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Siehe auch

* [symbol_info_integer](./symbol_info_integer.md) - Integer-Eigenschaften abrufen
* [symbol_info_string](./symbol_info_string.md) - String-Eigenschaften abrufen
* [symbol_params_many](./symbol_params_many.md) - Alle Symbol-Parameter auf einmal abrufen
