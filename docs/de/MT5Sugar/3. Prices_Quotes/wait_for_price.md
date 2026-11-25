# Auf Kursaktualisierung warten (`wait_for_price`)

> **Sugar-Methode:** Wartet mit konfigurierbarem Timeout auf eine gültige Kursaktualisierung.

**API-Informationen:**

* **Methode:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Rückgabe:** dataclass `PriceInfo` beim Empfang des Kurses
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Symbolname (verwendet den Standardwert, wenn nicht angegeben) |
| `timeout` | `float` | Nein | `5.0` | Maximale Wartezeit in Sekunden |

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

- Versucht, den Kurs innerhalb des Timeout-Zeitraums abzurufen
- Verwendet asyncio.timeout für eine zeitlich begrenzte Operation
- Löst TimeoutError aus, wenn der Kurs nicht rechtzeitig empfangen wird
- Gibt bei Erfolg PriceInfo zurück

**Wichtiges Verhalten:**

- Löst `ValueError` aus, wenn kein Symbol angegeben und kein Standardwert gesetzt ist
- Löst `TimeoutError` aus, wenn der Timeout abläuft, bevor der Kurs empfangen wird
- Der Standard-Timeout beträgt 5 Sekunden
- Ruft intern `get_price_info()` auf

---

## ⚡ Unter der Haube

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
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

1. Sugar umhüllt get_price_info() mit einem asyncio.timeout-Kontext
2. Wird der Kurs innerhalb des Timeouts empfangen, wird PriceInfo zurückgegeben
3. Läuft der Timeout ab, wird TimeoutError mit einer aussagekräftigen Meldung ausgelöst
4. Der Timeout-Mechanismus verhindert unendliches Hängen

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Internal call to get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Wann verwenden

**Verwenden Sie `wait_for_price()`, wenn:**

- Sie starten und die Marktverbindung sicherstellen müssen
- Sie prüfen, ob ein Symbol Live-Kurse hat
- Sie einen Kurs mit Timeout-Garantie benötigen
- Sie robuste Startsequenzen aufbauen

**Nicht verwenden, wenn:**

- Sie wissen, dass der Markt geöffnet ist (verwenden Sie `get_price_info()`)
- Sie Streaming-Aktualisierungen benötigen (verwenden Sie das Streaming des Positionsgewinns)
- der Timeout unwichtig ist (verwenden Sie `get_price_info()`)

---

## 🔗 Beispiele

### Beispiel 1: Sicherer Verbindungsstart

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Bis zu 10 Sekunden auf einen gültigen Kurs warten
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Verbindung validiert! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Preis konnte nicht abgerufen werden: {e}")
        await sugar.disconnect()
        return

    # Mit der Handelslogik fortfahren
    await sugar.disconnect()
```

### Beispiel 2: Prüfung mehrerer Symbole

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Keine Kurse verfügbar")

    await sugar.disconnect()
```

### Beispiel 3: Wiederholung mit exponentieller Verzögerung

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Erfolg bei Versuch {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Versuch {attempt + 1} fehlgeschlagen, erneuter Versuch...")
            timeout *= 2  # Exponentielle Verzögerung

            if attempt == max_attempts - 1:
                print("Alle Versuche fehlgeschlagen")

    await sugar.disconnect()
```

---

## Typische Fehler

**Fehler 1: Zu kurzer Timeout**
```python
# FEHLER: Timeout zu kurz für langsame Verbindungen
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Schlägt selbst bei funktionierender Verbindung fehl
    pass
```

**Lösung:** Verwenden Sie einen angemessenen Timeout (5-10 Sekunden)
```python
# Genug Zeit für Netzwerk und Terminal lassen
price = await sugar.wait_for_price(timeout=10.0)
```

**Fehler 2: Verwendung bei geschlossenem Markt**
```python
# Der Markt ist geschlossen, der Timeout tritt immer ein
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Zu erwarten an Wochenenden/Feiertagen
    pass
```

**Lösung:** Prüfen Sie zuerst die Marktzeiten oder behandeln Sie den Timeout sauber
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Markt könnte geschlossen oder Symbol nicht verfügbar sein")
```

**Fehler 3: TimeoutError nicht behandeln**
```python
# FEHLER: eine unbehandelte Ausnahme beendet das Programm
price = await sugar.wait_for_price(timeout=3.0)  # Kann eine Ausnahme auslösen!
```

**Lösung:** Schließen Sie es stets in try-except ein
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Timeout sauber behandeln
    logger.error(f"Price timeout: {e}")
```

---

## Profi-Tipps

**Tipp 1: Verbindung nach connect überprüfen**
```python
await sugar.quick_connect("YourBroker-Demo")

# Sicherstellen, dass die Verbindung voll funktionsfähig ist
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Verbindung bereit")
except TimeoutError:
    print("Verbindung hergestellt, aber keine Marktdaten")
```

**Tipp 2: Zur Erkennung der Marktzeiten verwenden**
```python
# Schnelle Prüfung der Marktverfügbarkeit
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Markt {'open' if market_open else 'closed'}")
```

**Tipp 3: Mit der Symbolauswahl kombinieren**
```python
# Sicherstellen, dass das Symbol ausgewählt ist und Kurse hat
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Auf einen Kurs warten, um zu bestätigen, dass die Auswahl funktioniert hat
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} ausgewählt und empfängt Kurse")
except TimeoutError:
    print(f"{symbol}-Auswahl fehlgeschlagen oder keine Kurse")
```

---

## 📚 Siehe auch

- [get_price_info](get_price_info.md) - Kurs ohne Timeout abrufen
- [get_bid](get_bid.md) - Nur den BID-Kurs abrufen
- [get_ask](get_ask.md) - Nur den ASK-Kurs abrufen
- [get_spread](get_spread.md) - Nur den Spread abrufen
