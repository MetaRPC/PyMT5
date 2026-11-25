# Alle Positionen schließen (`close_all_positions`)

> **Sugar-Methode:** Schließt alle offenen Positionen, optional gefiltert nach Symbol.

**API-Informationen:**

* **Methode:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Gibt zurück:** Anzahl der geschlossenen Positionen (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Falls angegeben, werden nur Positionen für dieses Symbol geschlossen |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Anzahl der erfolgreich geschlossenen Positionen |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft alle offenen Positionen vom Terminal ab
- Schließt jede Position nacheinander
- Filtert optional nach Symbol
- Fährt mit dem Schließen fort, auch wenn einige fehlschlagen

**Wichtige Verhaltensweisen:**

- Gibt die Anzahl der erfolgreich geschlossenen Positionen zurück
- Filtert nach Symbol, falls angegeben
- Fährt bei einzelnen Fehlschlägen fort (Fehler wird protokolliert)
- Sicher bei leerer Positionsliste (gibt 0 zurück)

---

## ⚡ Unter der Haube

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf, um alle Positionen abzurufen
2. Sugar iteriert über die Liste position_infos
3. Falls ein Symbolfilter angegeben ist, werden Positionen übersprungen, die nicht zum Symbol passen
4. Für jede Position wird intern close_position() aufgerufen
5. Zählt die erfolgreichen Schließungen (bei denen close_position True zurückgab)
6. Fährt fort, auch wenn einzelne Schließungen fehlschlagen (protokolliert den Fehler)
7. Gibt die Gesamtzahl der erfolgreichen Schließungen zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## Wann zu verwenden

**Verwenden Sie `close_all_positions()`, wenn:**

- Aufräumen am Ende des Handelstags/der Handelssitzung
- Notausstieg aus allen Positionen
- Zurücksetzen oder Neustart der Strategie
- Kontoweites Risikomanagement

**Nicht verwenden, wenn:**

- Sie eine bestimmte Position schließen möchten (verwenden Sie `close_position()`)
- Sie Teilschließungen benötigen (verwenden Sie `close_position_partial()`)
- Sie einige Positionen offen lassen möchten

---

## 🔗 Beispiele

### Beispiel 1: Alle Positionen schließen (kein Filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mehrere Positionen eröffnen
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Eröffnete Positionen: #{ticket1}, #{ticket2}, #{ticket3}")

    # Alle Positionen schließen
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} Positionen geschlossen")

# Ausgabe:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### Beispiel 2: Positionen für ein bestimmtes Symbol schließen

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Positionen auf verschiedenen Symbolen eröffnen
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Nur EURUSD-Positionen schließen
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} EURUSD-Positionen geschlossen")
    print("GBPUSD-Position noch offen")

# Ausgabe:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### Beispiel 3: Aufräumen am Tagesende

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Handelslogik im Laufe des Tages...
    # (Positionen eröffnen, überwachen usw.)

    # Um 17:00 Uhr alle Positionen schließen
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00 Uhr

        if now >= close_time:
            print("Tagesende - schließe alle Positionen")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} Positionen geschlossen")

            # Endgültigen Kontostand anzeigen
            balance = await sugar.get_balance()
            print(f"Endkontostand: ${balance}")

            break

        await asyncio.sleep(60)  # Jede Minute prüfen
```

---

## Häufige Fallstricke

**Fallstrick 1: Erwarten, dass alle Positionen geschlossen werden**
```python
# Einige Positionen schlagen beim Schließen möglicherweise fehl
closed = await sugar.close_all_positions()

# Wenn Sie 5 Positionen hatten, kann closed 4 oder 3 sein
# (einige schlagen möglicherweise aufgrund von Marktbedingungen usw. fehl)
```

**Lösung:** Rückgabewert prüfen und überprüfen
```python
# Anzahl vor dem Schließen ermitteln
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Alle schließen
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Warnung: Nur {closed_count}/{initial_count} geschlossen")
    # Wiederholen oder untersuchen
```

**Fallstrick 2: Positionen schließen, während Pending-Orders bestehen**
```python
# close_all_positions() schließt nur POSITIONEN, keine PENDING-ORDERS
await sugar.buy_limit(price=1.0840)  # Pending-Order
await sugar.buy_market()              # Offene Position

closed = await sugar.close_all_positions()  # Schließt nur die Position
# Die Pending-Order ist noch aktiv!
```

**Lösung:** Pending-Orders separat stornieren
```python
# Positionen schließen
await sugar.close_all_positions()

# Hinweis: close_all_positions() schließt nur offene Positionen; Pending-Orders
# sind davon nicht betroffen und müssen über die Service-/Account-Schicht storniert werden.
```

**Fallstrick 3: Teilweise Fehlschläge nicht behandeln**
```python
# Wenn 1 von 5 fehlschlägt, bemerken Sie es möglicherweise nicht
closed = await sugar.close_all_positions()
# Fährt stillschweigend fort, gibt 4 statt 5 zurück
```

**Lösung:** Protokollieren und prüfen
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed} Positionen konnten nicht geschlossen werden")

    # Prüfen, welche Positionen verbleiben
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} noch offen")
```

---

## Profi-Tipps

**Tipp 1: Gesamtgewinn vor dem Schließen ermitteln**
```python
# Gesamten Gewinn/Verlust vor dem Schließen aller Positionen prüfen
total_profit = await sugar.get_floating_profit()

print(f"Gesamt-P&L: ${total_profit:.2f}")

# Alle Positionen schließen
closed = await sugar.close_all_positions()

print(f"{closed} Positionen mit ${total_profit:.2f} P&L geschlossen")
```

**Tipp 2: Nach Symbol der Reihe nach schließen**
```python
# Positionen Symbol für Symbol schließen, für bessere Kontrolle
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} Positionen geschlossen")
    total_closed += count

print(f"Gesamt geschlossen: {total_closed}")
```

**Tipp 3: Wiederholung bei teilweisem Fehlschlag**
```python
# Das Schließen der verbleibenden Positionen wiederholen
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Alle Positionen geschlossen")
        break

    print(f"Versuch {attempt + 1}: Schließe {remaining} Positionen")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Alle Positionen geschlossen")
        break

    await asyncio.sleep(2)  # Vor dem erneuten Versuch warten
```

---

## 📚 Siehe auch

- [close_position](close_position.md) - Bestimmte Position per Ticket schließen
- [close_position_partial](close_position_partial.md) - Position teilweise schließen
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Gesamten unrealisierten Gewinn abrufen
