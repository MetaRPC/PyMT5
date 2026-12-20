# Hent posisjon etter ticket (`get_position_by_ticket`)

> **Sugar-metode:** returnerer en bestemt posisjon ut fra ticket-nummer.

**API-informasjon:**

* **Metode:** `sugar.get_position_by_ticket(ticket)`
* **Returverdi:** posisjonsobjekt, eller `None` hvis den ikke finnes
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `ticket` | `int` | Ja | - | Ticket-nummeret til posisjonen som skal finnes |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `PositionInfo \| None` | Posisjonsobjekt hvis den finnes, `None` hvis den ikke finnes |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Søker etter posisjonen med et bestemt ticket-nummer
- Returnerer full posisjonsinformasjon hvis den finnes
- Returnerer `None` hvis posisjonen ikke finnes
- Søker gjennom alle åpne posisjoner

**Viktig oppførsel:**

- Returnerer None (ikke et unntak) hvis den ikke finnes
- Søker bare blant åpne posisjoner (ikke lukkede)
- Returnerer første treff (ticket-numre er unike)
- Fullt posisjonsobjekt med alle felt

---

## ⚡ Under panseret

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders()
2. Sugar går gjennom listen position_infos
3. Sammenligner hver pos.ticket med mål-ticket
4. Returnerer posisjonsobjektet ved treff
5. Returnerer None hvis ingen treff

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Når du bruker den

**Bruk `get_position_by_ticket()` når:**

- du trenger detaljer om en bestemt posisjon
- du har ticket-nummeret fra en tidligere operasjon
- du sjekker om en bestemt posisjon fortsatt er åpen
- du overvåker en bestemt handel

**Ikke bruk den når:**

- du trenger alle posisjoner (bruk `get_open_positions()`)
- du bare sjekker om posisjoner finnes (bruk `has_open_position()`)
- du trenger posisjoner etter symbol (bruk `get_positions_by_symbol()`)

---

## 🔗 Eksempler

### Eksempel 1: sjekk posisjonsstatus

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

    # Åpne posisjon
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Åpnet posisjon #{ticket}")

    # Senere: hent posisjonsdetaljer
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Posisjon funnet:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volum: {position.volume}")
        print(f"  Gevinst: ${position.profit:.2f}")
    else:
        print(f"Posisjon #{ticket} ble ikke funnet (allerede lukket?)")
```

### Eksempel 2: overvåk posisjonen til målet er nådd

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

    # Åpne posisjon
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Overvåker posisjon #{ticket} til ${target_profit} i gevinst")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Posisjonen er lukket (SL/TP truffet eller lukket manuelt)")
            break

        print(f"Gjeldende gevinst: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Målet er nådd, lukker posisjonen")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Eksempel 3: verifiser flere posisjoner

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

    # Åpne flere posisjoner
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Senere: sjekk at alle fortsatt er åpne
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Fortsatt åpne: {len(still_open)}")
    print(f"Lukket: {len(closed)}")
```

---

## Vanlige feil

**Feil 1: sjekker ikke for None**
```python
# FEIL: Krasjer hvis posisjonen er lukket
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError hvis None
```

**Løsning:** sjekk alltid for None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Posisjonen ble ikke funnet")
```

**Feil 2: bruker feil ticket**
```python
# Ticket fra ordreinnlegging (ventende ordre)
order_ticket = await sugar.buy_limit(price=1.0840)

# FEIL: Ticket for ventende ordre != posisjonens ticket
position = await sugar.get_position_by_ticket(order_ticket)
# Returnerer None til ordren er fylt
```

**Løsning:** skill mellom ordre-ticket og posisjons-ticket
```python
# Når limit-ordren fylles, blir den en posisjon med SAMME ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Vent til ordren fylles...
# Deretter er den en posisjon
position = await sugar.get_position_by_ticket(order_ticket)
```

**Feil 3: gjentatte kall i en tett løkke**
```python
# Ineffektivt: henter alle posisjoner om og om igjen
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Henter ALLE posisjoner ved hver iterasjon
    await asyncio.sleep(0.1)  # 10 ganger i sekundet!
```

**Løsning:** bruk en rimelig pause mellom kall
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Én gang hvert 5. sekund
```

---

## Tips

**Tips 1: mellomlagre posisjonsdata**

```python
# Unngå gjentatte oppslag
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Bruk mellomlagrede data til flere operasjoner
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lot = ${profit:.2f}")
```

**Tips 2: følg posisjonen gjennom operasjoner**
```python
# Åpne og følg posisjonen
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Etter en stund
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Flyttet {pips_moved:.1f} pip fra inngang")
```

**Tips 3: sjekk flere ticket-numre samlet**

```python
async def check_tickets(sugar, tickets):
    """Sjekk flere ticket-numre effektivt."""
    # Hent alle posisjoner én gang
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtrer i minnet
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Bruk
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Fant {len(positions)} av {len(tickets)} posisjoner")
```

---

## 📚 Se også

- [get_open_positions](get_open_positions.md) — hent alle posisjoner
- [get_positions_by_symbol](get_positions_by_symbol.md) — filtrer etter symbol
- [has_open_position](has_open_position.md) — sjekk om posisjoner finnes
- [close_position](../6.%20Position_Management/close_position.md) — lukk posisjon
