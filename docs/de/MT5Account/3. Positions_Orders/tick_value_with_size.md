# Tickwert und Kontraktgröße für Symbole abrufen

> **Anfrage:** Informationen zu Tickwert und Kontraktgröße für mehrere Symbole.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.tick_value_with_size(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `TickValueWithSize` (definiert in `mt5-term-api-account-helper.proto`)
* **Enums in dieser Methode:** 0 Enums (einfache Datenstruktur)

### RPC

* **Dienst:** `mt5_term_api.AccountHelper`
* **Methode:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Was es ist.** Tickwerte und Kontraktgrößen für mehrere Symbole in einem Aufruf abrufen.
* **Warum Sie es brauchen.** Positionswert, Margin-Anforderungen und Gewinn/Verlust in Kontowährung berechnen.
* **Wann verwenden.** Verwenden Sie es vor dem Handel, um Tickwert und Kontraktgröße für die Risikoberechnung zu verstehen.

---

## 🎯 Zweck

Verwenden Sie es, um wichtige Handelsparameter zu erhalten:

* Tickwert abrufen (Wert einer Tick-Bewegung)
* Tickgröße abrufen (minimale Kursänderung)
* Kontraktgröße abrufen (Lotgröße)
* Gewinn/Verlust je Tick berechnen
* Margin-Anforderungen verstehen
* Mehrere Symbole effizient als Paket abfragen

---

## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Methodensignatur

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Anfragenachricht:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Antwortnachricht:**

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

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (erforderlich) | Liste der abzufragenden Symbolnamen                   |
| `deadline`    | `datetime` (optional)   | Frist für den gRPC-Aufruf (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (optional) | Ereignis zum Abbrechen der Operation             |

**Verwendung:**

```python
from datetime import datetime, timedelta, timezone

# Mehrere Symbole abfragen
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Ausgabe - `TickValueWithSizeData`

| Feld                     | Typ                       | Python-Typ             | Beschreibung                             |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Liste der Informationen zu Tickwert/Tickgröße je Symbol |

**Jedes TickSizeSymbol enthält:**

| Feld                   | Typ      | Python-Typ  | Beschreibung                                         |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Index im Ergebnissatz                                |
| `Name`                 | `string` | `str`       | Symbolname                                           |
| `TradeTickValue`       | `double` | `float`     | Tickwert (sowohl für Gewinn als auch Verlust)        |
| `TradeTickValueProfit` | `double` | `float`     | Tickwert für die Gewinnberechnung                    |
| `TradeTickValueLoss`   | `double` | `float`     | Tickwert für die Verlustberechnung                   |
| `TradeTickSize`        | `double` | `float`     | Minimale Kursänderung (Tickgröße)                    |
| `TradeContractSize`    | `double` | `float`     | Kontraktgröße (Lotgröße, z. B. 100000 für EURUSD)    |

---

## 🧩 Hinweise & Tipps

* **Paketabfrage:** Fragen Sie mehrere Symbole in einem Aufruf ab, um effizient zu sein.
* **Tickwert:** Der Wert einer Tick-Bewegung in Kontowährung.
* **Kontraktgröße:** Die Größe eines Standard-Lots (z. B. 100000 Einheiten für EURUSD).
* **Gewinn-/Verlustberechnung:** Verwenden Sie Tickwert und Tickgröße, um Gewinn/Verlust (G/V) je Pip/Tick zu berechnen.
* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler.
* **Verbindung erforderlich:** Rufen Sie zuerst `connect_by_host_port()` oder `connect_by_server_name()` auf.
* **Thread-Sicherheit:** Kann sicher gleichzeitig aus mehreren asyncio-Tasks aufgerufen werden.

---

## 🔗 Anwendungsbeispiele

### 1) Tickwerte für mehrere Symbole abrufen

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
            print(f"  Tick-Wert: ${info.TradeTickValue:.2f}")
            print(f"  Tick-Größe: {info.TradeTickSize}")
            print(f"  Kontraktgröße: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Gewinn je Pip berechnen

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Gewinn je Pip für gegebenes Symbol und Volumen berechnen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Gewinn je Pip berechnen (angenommen 10 Ticks je Pip für die meisten Paare)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Gewinn pro pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Verwendung:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Margin-Anforderung berechnen

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Margin-Anforderung für eine Position berechnen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Kontraktgröße * Lots * Kurs) / Hebel
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margin-Berechnung für {symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Preis: {price}")
    print(f"  Hebel: 1:{leverage}")
    print(f"  Kontraktgröße: {info.TradeContractSize:.0f}")
    print(f"  Erforderliche Margin: ${margin:.2f}")

    return margin

# Verwendung:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Tick-Informationen für alle Hauptpaare abrufen

```python
async def get_major_pairs_info(account: MT5Account):
    """Tickwert-Informationen für die wichtigsten Währungspaare abrufen"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nTick-Informationen der Hauptpaare:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Verwendung:
await get_major_pairs_info(account)
```

### 5) Positionswert berechnen

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Gesamten Positionswert berechnen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Positionswert = Kontraktgröße * Lots * Kurs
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

    print(f"\nPositionswert-Berechnung:")
    print(f"  Symbol: {symbol}")
    print(f"  Volumen: {lots} lots")
    print(f"  Preis: {price}")
    print(f"  Kontraktgröße: {info.TradeContractSize:.0f}")
    print(f"  Positionswert: ${position_value:,.2f}")

    return result

# Verwendung:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Tickwerte zwischen Symbolen vergleichen

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Tickwerte über mehrere Symbole vergleichen"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sortierung nach Tickwert
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbole nach Tick-Wert sortiert:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} pro tick")

    return sorted_infos

# Verwendung:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Stop-Loss-Abstand berechnen

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Maximalen SL-Abstand für gegebenen maximalen Verlust berechnen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Zulässige Anzahl an Pips berechnen
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop-Loss-Berechnung für {symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Max. Verlust: ${max_loss:.2f}")
    print(f"  Gewinn pro pip: ${profit_per_pip:.2f}")
    print(f"  Max. SL-Abstand: {max_pips:.1f} pips")

    return max_pips

# Verwendung:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Existenz von Symbolen prüfen

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Prüfen, welche Symbole gültig und verfügbar sind"""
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

    print(f"\nSymbol-Validierung:")
    print(f"  Gültige Symbole: {valid}")
    if invalid:
        print(f"  Ungültige Symbole: {invalid}")

    return result

# Verwendung:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Typische Muster

### Tickwert für ein einzelnes Symbol abrufen

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Tickwert für ein einzelnes Symbol abrufen"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Risiko je Position berechnen

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Risikobetrag für eine Position mit SL berechnen"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Siehe auch

* [opened_orders](./opened_orders.md) - Aktuell offene Positionen abrufen
* [positions_total](./positions_total.md) - Anzahl offener Positionen abrufen
