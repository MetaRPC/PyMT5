# Position per Ticket abrufen (`get_position_by_ticket`)

> **Sugar-Methode:** Gibt eine bestimmte Position per Ticketnummer zurück.

**API-Informationen:**

* **Methode:** `sugar.get_position_by_ticket(ticket)`
* **Gibt zurück:** Positionsobjekt oder `None`, falls nicht gefunden
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Zu suchende Ticketnummer der Position |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `PositionInfo \| None` | Positionsobjekt, falls gefunden, `None`, falls nicht gefunden |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Sucht eine Position mit einer bestimmten Ticketnummer
- Gibt die vollständigen Positionsinformationen zurück, falls gefunden
- Gibt `None` zurück, falls die Position nicht gefunden wird
- Sucht in allen offenen Positionen

**Wichtige Verhaltensweisen:**

- Gibt None zurück (keine Exception), falls nicht gefunden
- Sucht nur in offenen Positionen (nicht in geschlossenen)
- Gibt die erste Übereinstimmung zurück (Tickets sind eindeutig)
- Vollständiges Positionsobjekt mit allen Feldern

---

## ⚡ Unter der Haube

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf
2. Sugar durchläuft die Liste position_infos
3. Vergleicht jedes pos.ticket mit dem Ziel-Ticket
4. Gibt bei Übereinstimmung das Positionsobjekt zurück
5. Gibt None zurück, falls keine Übereinstimmung gefunden wird

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wann zu verwenden

**Verwenden Sie `get_position_by_ticket()`, wenn:**

- Sie Details einer bestimmten Position benötigen
- Sie eine Ticketnummer aus einer vorherigen Operation haben
- Sie prüfen, ob eine bestimmte Position noch offen ist
- Sie einen bestimmten Trade überwachen

**Nicht verwenden, wenn:**

- Sie alle Positionen benötigen (verwenden Sie `get_open_positions()`)
- Sie nur die Existenz prüfen (verwenden Sie `has_open_position()`)
- Sie Positionen nach Symbol benötigen (verwenden Sie `get_positions_by_symbol()`)

---

## 🔗 Beispiele

### Beispiel 1: Positionsstatus prüfen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Position eröffnen
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position eröffnet #{ticket}")

    # Später: Positionsdetails abrufen
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position gefunden:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volumen: {position.volume}")
        print(f"  Gewinn: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} nicht gefunden (bereits geschlossen?)")
```

### Beispiel 2: Position bis zum Ziel überwachen

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Position eröffnen
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Überwache Position #{ticket} bis ${target_profit} Gewinn")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position geschlossen (SL/TP erreicht oder manuell geschlossen)")
            break

        print(f"Aktueller Gewinn: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Ziel erreicht, schließe Position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Beispiel 3: Mehrere Positionen überprüfen

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mehrere Positionen eröffnen
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Später: prüfen, ob alle noch offen sind
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Noch offen: {len(still_open)}")
    print(f"Geschlossen: {len(closed)}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Keine Prüfung auf None**
```python
# FEHLER: stürzt ab, wenn die Position geschlossen ist
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError, wenn None
```

**Lösung:** Prüfen Sie immer auf None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position nicht gefunden")
```

**Fallstrick 2: Verwendung des falschen Tickets**
```python
# Ticket aus der Order-Platzierung (Pending-Order)
order_ticket = await sugar.buy_limit(price=1.0840)

# FEHLER: Ticket der Pending-Order != Ticket der Position
position = await sugar.get_position_by_ticket(order_ticket)
# Gibt None zurück, bis die Order ausgeführt wird
```

**Lösung:** Unterscheiden Sie zwischen Order- und Positions-Tickets
```python
# Wenn die Limit-Order ausgeführt wird, wird sie zur Position mit DEMSELBEN Ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Auf die Ausführung der Order warten...
# Danach wird sie zur Position
position = await sugar.get_position_by_ticket(order_ticket)
```

**Fallstrick 3: Wiederholte Aufrufe in einer engen Schleife**
```python
# Ineffizient: wiederholtes Abrufen aller Positionen
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Ruft bei jeder Iteration ALLE Positionen ab
    await asyncio.sleep(0.1)  # 10-mal pro Sekunde!
```

**Lösung:** Verwenden Sie ein sinnvolles Abfrageintervall
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Einmal alle 5 Sekunden
```

---

## Profi-Tipps

**Tipp 1: Positionsdaten zwischenspeichern**

```python
# Wiederholte Abfragen vermeiden
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Zwischengespeicherte Daten für mehrere Operationen verwenden
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tipp 2: Position über mehrere Operationen hinweg verfolgen**
```python
# Position eröffnen und verfolgen
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Nach einiger Zeit
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"{pips_moved:.1f} pips vom Einstieg bewegt")
```

**Tipp 3: Mehrere Tickets im Batch prüfen**

```python
async def check_tickets(sugar, tickets):
    """Check multiple tickets efficiently."""
    # Alle Positionen einmal abrufen
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Im Speicher filtern
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Verwendung
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(positions)} von {len(tickets)} Positionen gefunden")
```

---

## 📚 Siehe auch

- [get_open_positions](get_open_positions.md) - Alle Positionen abrufen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Nach Symbol filtern
- [has_open_position](has_open_position.md) - Prüfen, ob Positionen existieren
- [close_position](../6.%20Position_Management/close_position.md) - Position schließen
