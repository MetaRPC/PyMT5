# Vollständige Kursinformationen abrufen (`get_price_info`)

> **Sugar-Methode:** Gibt vollständige Kursdaten (BID, ASK, Spread, Zeitstempel) in einem Aufruf zurück.

**API-Informationen:**

* **Methode:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Rückgabe:** dataclass `PriceInfo` mit den Feldern bid, ask, spread, time, symbol
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Symbolname (verwendet den Standardwert, wenn nicht angegeben) |

---

## Rückgabewert

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `symbol` | `str` | Symbolname |
| `bid` | `float` | Aktueller BID-Kurs (Verkaufskurs) |
| `ask` | `float` | Aktueller ASK-Kurs (Kaufkurs) |
| `spread` | `float` | Aktueller Spread (ask - bid) |
| `time` | `datetime` | Zeitstempel des Kurses |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Ruft vollständige Tick-Daten vom MT5-Terminal ab
- Berechnet den Spread automatisch
- Gibt eine strukturierte PriceInfo-dataclass zurück
- Verwendet das Standardsymbol, wenn keines angegeben ist

**Wichtiges Verhalten:**

- Löst `ValueError` aus, wenn kein Symbol angegeben und kein Standardwert gesetzt ist
- Gibt Marktdaten in Echtzeit zurück
- Der Spread wird berechnet (nicht aus dem Spread-Feld des Terminals übernommen)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar prüft das Symbol (verwendet den Standardwert oder löst einen Fehler aus)
2. Service ruft den Tick über die Account-Schicht ab
3. Account sendet die gRPC-Anfrage an das Terminal
4. Sugar verpackt das Ergebnis in eine PriceInfo-dataclass mit berechnetem Spread

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Wann verwenden

**Verwenden Sie `get_price_info()`, wenn:**

- Sie eine vollständige Kurs-Momentaufnahme mit Zeitstempel benötigen
- Sie Systeme zur Kursüberwachung aufbauen
- Sie Kursdaten mit exakter Zeit protokollieren müssen
- Sie strukturierte Daten statt separater Aufrufe wünschen

**Nicht verwenden, wenn:**

- Sie nur den BID- oder ASK-Kurs benötigen (verwenden Sie `get_bid()` oder `get_ask()`)
- Sie nur den Spread benötigen (verwenden Sie `get_spread()`)
- Sie Streaming-Aktualisierungen benötigen (verwenden Sie stattdessen das Streaming des Positionsgewinns)

---

## 🔗 Beispiele

### Beispiel 1: Einfache Kursinformationen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Vollständige Kursinformationen abrufen
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Zeit: {price.time}")

    await sugar.disconnect()

# Ausgabe:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### Beispiel 2: Kurs für ein bestimmtes Symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Kurse für mehrere Symbole abrufen
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD Spread: {eurusd.spread:.5f}")
    print(f"GBPUSD Spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Beispiel 3: System zur Kursprotokollierung

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kurse alle 5 Sekunden protokollieren
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Typische Fehler

**Fehler 1: Kein Standardsymbol gesetzt**
```python
# FEHLER: kein Symbol angegeben
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Löst ValueError aus
```

**Lösung:** Geben Sie stets ein Symbol an oder setzen Sie einen Standardwert
```python
# Option 1: Standardwert setzen
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Option 2: explizit übergeben
price = await sugar.get_price_info("EURUSD")
```

**Fehler 2: Veraltete Kursdaten verwenden**
```python
# Der Kurs ist eine Momentaufnahme, er aktualisiert sich nicht live
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Zeigt den alten Kurs von vor 60 Sekunden
```

**Lösung:** Rufen Sie vor der Verwendung stets frische Daten ab
```python
# Eine neue Momentaufnahme abrufen, wenn nötig
price = await sugar.get_price_info()
print(price.bid)  # Aktueller Kurs
```

---

## Profi-Tipps

**Tipp 1: Strukturierte Daten für einfachen Zugriff**

```python
price = await sugar.get_price_info()

# Sauberer Zugriff auf alle Felder
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tipp 2: Zur Kursprüfung verwenden**

```python
price = await sugar.get_price_info()

# Prüfen, ob der Spread zu breit ist
if price.spread > 0.0005:  # 5 Pips für EURUSD
    print(f"Warnung: Weiter Spread erkannt ({price.spread})")
```

**Tipp 3: Mit Symbolinformationen kombinieren**

```python
# Kurs abrufen und in der Kontowährung berechnen
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Den Kurs mit den Nachkommastellen des Symbols zur korrekten Formatierung verwenden
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Siehe auch

- [get_bid](get_bid.md) - Nur den BID-Kurs abrufen
- [get_ask](get_ask.md) - Nur den ASK-Kurs abrufen
- [get_spread](get_spread.md) - Nur den Spread abrufen
- [wait_for_price](wait_for_price.md) - Mit Timeout auf eine Kursaktualisierung warten
