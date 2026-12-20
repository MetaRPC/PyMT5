# Positie ophalen via ticket (`get_position_by_ticket`)

> **Sugar-methode:** retourneert een specifieke positie via het ticketnummer.

**API-informatie:**

* **Methode:** `sugar.get_position_by_ticket(ticket)`
* **Retourneert:** positie-object of `None` als niet gevonden
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer van de te vinden positie |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `PositionInfo \| None` | Positie-object als gevonden, `None` als niet gevonden |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Zoekt naar de positie met het opgegeven ticketnummer
- Retourneert de volledige positie-informatie als gevonden
- Retourneert `None` als de positie niet wordt gevonden
- Doorzoekt alle open posities

**Belangrijkste gedrag:**

- Retourneert None (geen exception) als niet gevonden
- Doorzoekt alleen open posities (geen gesloten)
- Retourneert de eerste overeenkomst (tickets zijn uniek)
- Volledig positie-object met alle velden

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_position_by_ticket()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ doorloopt position_infos
    ↓ zoekt het ticket
    ↓ retourneert de positie of None
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan
2. Sugar doorloopt de position_infos-lijst
3. Vergelijkt elke pos.ticket met het doelticket
4. Retourneert het positie-object bij een overeenkomst
5. Retourneert None als er geen overeenkomst wordt gevonden

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wanneer te gebruiken

**Gebruik `get_position_by_ticket()` wanneer:**

- Je details van een specifieke positie nodig hebt
- Je een ticketnummer uit een eerdere bewerking hebt
- Je controleert of een specifieke positie nog open is
- Je een specifieke trade bewaakt

**Gebruik het niet wanneer:**

- Je alle posities nodig hebt (gebruik `get_open_positions()`)
- Je alleen het bestaan controleert (gebruik `has_open_position()`)
- Je posities per symbool nodig hebt (gebruik `get_positions_by_symbol()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: positiestatus controleren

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

    # Open een positie
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Positie geopend #{ticket}")

    # Later: haal de positiedetails op
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Positie gevonden:")
        print(f"  Symbool: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Winst: ${position.profit:.2f}")
    else:
        print(f"Positie #{ticket} niet gevonden (al gesloten?)")
```

### Voorbeeld 2: positie bewaken tot het doel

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

    # Open een positie
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Positie #{ticket} bewaken tot ${target_profit} winst")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Positie gesloten (SL/TP geraakt of handmatig gesloten)")
            break

        print(f"Huidige winst: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Doel bereikt, positie sluiten")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Voorbeeld 3: meerdere posities verifiëren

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

    # Open meerdere posities
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Later: controleer of ze allemaal nog open zijn
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Nog open: {len(still_open)}")
    print(f"Gesloten: {len(closed)}")
```

---

## Veelgemaakte fouten

**Fout 1: niet controleren op None**
```python
# FOUT: crasht als de positie gesloten is
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError als None
```

**Oplossing:** controleer altijd op None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Positie niet gevonden")
```

**Fout 2: het verkeerde ticket gebruiken**
```python
# Ticket van een orderplaatsing (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# FOUT: pending-order-ticket != positieticket
position = await sugar.get_position_by_ticket(order_ticket)
# Retourneert None tot de order wordt uitgevoerd
```

**Oplossing:** maak onderscheid tussen order- en positietickets
```python
# Wanneer een limit-order wordt uitgevoerd, wordt het een positie met HETZELFDE ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Wacht tot de order wordt uitgevoerd...
# Daarna wordt het een positie
position = await sugar.get_position_by_ticket(order_ticket)
```

**Fout 3: herhaalde aanroepen in een strakke lus**
```python
# Inefficiënt: herhaald alle posities ophalen
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Haalt elke iteratie ALLE posities op
    await asyncio.sleep(0.1)  # 10 keer per seconde!
```

**Oplossing:** gebruik een redelijk polling-interval
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Eén keer per 5 seconden
```

---

## Pro-tips

**Tip 1: positiegegevens cachen**

```python
# Voorkom herhaalde opzoekingen
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Gebruik de gecachete gegevens voor meerdere bewerkingen
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tip 2: een positie volgen tijdens bewerkingen**
```python
# Open en volg een positie
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Na enige tijd
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"{pips_moved:.1f} pips bewogen vanaf de instap")
```

**Tip 3: meerdere tickets in bulk controleren**

```python
async def check_tickets(sugar, tickets):
    """Controleer meerdere tickets efficiënt."""
    # Haal alle posities één keer op
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filter in het geheugen
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Gebruik
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(positions)} van {len(tickets)} posities gevonden")
```

---

## 📚 Zie ook

- [get_open_positions](get_open_positions.md) - Alle posities ophalen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filteren op symbool
- [has_open_position](has_open_position.md) - Controleren of er posities bestaan
- [close_position](../6.%20Position_Management/close_position.md) - Positie sluiten
