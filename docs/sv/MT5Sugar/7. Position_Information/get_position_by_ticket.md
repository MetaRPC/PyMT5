# Hämta position efter ticket (`get_position_by_ticket`)

> **Sugar-metod:** Returnerar en specifik position efter ticketnummer.

**API-information:**

* **Metod:** `sugar.get_position_by_ticket(ticket)`
* **Returnerar:** Positionsobjekt eller `None` om det inte hittas
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Krävs | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer att söka efter |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `PositionInfo \| None` | Positionsobjekt om det hittas, `None` om det inte hittas |

---

## 🏛️ Grunderna

**Vad den gör:**

- Söker efter positionen med ett specifikt ticketnummer
- Returnerar fullständig positionsinformation om den hittas
- Returnerar `None` om positionen inte hittas
- Söker genom alla öppna positioner

**Viktiga beteenden:**

- Returnerar None (inte ett undantag) om den inte hittas
- Söker endast bland öppna positioner (inte stängda)
- Returnerar första träffen (ticketnummer är unika)
- Fullständigt positionsobjekt med alla fält

---

## ⚡ Under huven

```
MT5Sugar.get_position_by_ticket()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ itererar position_infos
    ↓ matchar ticket
    ↓ returnerar position eller None
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders()
2. Sugar itererar genom listan position_infos
3. Jämför varje pos.ticket med mål-ticketnumret
4. Returnerar positionsobjektet vid träff
5. Returnerar None om ingen träff hittas

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## När du ska använda den

**Använd `get_position_by_ticket()` när:**

- Du behöver detaljer om en specifik position
- Du har ett ticketnummer från en tidigare operation
- Du kontrollerar om en specifik position fortfarande är öppen
- Du övervakar en specifik affär

**Använd den inte när:**

- Du behöver alla positioner (använd `get_open_positions()`)
- Du bara kontrollerar förekomst (använd `has_open_position()`)
- Du behöver positioner efter symbol (använd `get_positions_by_symbol()`)

---

## 🔗 Exempel

### Exempel 1: Kontrollera positionsstatus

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

    # Öppna en position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Öppnade position #{ticket}")

    # Senare: hämta positionsdetaljer
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position hittad:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volym: {position.volume}")
        print(f"  Vinst: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} hittades inte (redan stängd?)")
```

### Exempel 2: Övervaka positionen tills ett mål nås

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

    # Öppna en position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Övervakar position #{ticket} tills ${target_profit} vinst")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Positionen stängd (SL/TP träffad eller manuellt stängd)")
            break

        print(f"Aktuell vinst: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Mål uppnått, stänger positionen")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Exempel 3: Verifiera flera positioner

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

    # Öppna flera positioner
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Senare: verifiera att alla fortfarande är öppna
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Fortfarande öppna: {len(still_open)}")
    print(f"Stängda: {len(closed)}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att inte kontrollera för None**
```python
# FEL: Kraschar om positionen är stängd
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError om None
```

**Lösning:** Kontrollera alltid för None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position hittades inte")
```

**Fallgrop 2: Att använda fel ticket**
```python
# Ticket från orderläggning (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# FEL: Ticket för pending order != positionens ticket
position = await sugar.get_position_by_ticket(order_ticket)
# Returnerar None tills ordern fylls
```

**Lösning:** Skilj mellan order- och positionsticket
```python
# När en limit-order fylls blir den en position med SAMMA ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Vänta på att ordern fylls...
# Sedan blir den en position
position = await sugar.get_position_by_ticket(order_ticket)
```

**Fallgrop 3: Upprepade anrop i en tät loop**
```python
# Ineffektivt: hämtar alla positioner upprepade gånger
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Hämtar ALLA positioner vid varje iteration
    await asyncio.sleep(0.1)  # 10 gånger per sekund!
```

**Lösning:** Använd ett rimligt pollningsintervall
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # En gång var 5:e sekund
```

---

## Proffstips

**Tips 1: Cacha positionsdata**

```python
# Undvik upprepade uppslagningar
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Använd cachad data för flera operationer
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tips 2: Spåra en position över flera operationer**
```python
# Öppna och spåra en position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Efter en tid
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Rörde sig {pips_moved:.1f} pips från ingång")
```

**Tips 3: Batch-kontrollera flera ticketnummer**

```python
async def check_tickets(sugar, tickets):
    """Kontrollera flera ticketnummer effektivt."""
    # Hämta alla positioner en gång
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtrera i minnet
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Användning
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Hittade {len(positions)} av {len(tickets)} positioner")
```

---

## 📚 Se även

- [get_open_positions](get_open_positions.md) - Hämta alla positioner
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrera efter symbol
- [has_open_position](has_open_position.md) - Kontrollera om positioner finns
- [close_position](../6.%20Position_Management/close_position.md) - Stäng en position
