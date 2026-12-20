# Hent position efter ticket (`get_position_by_ticket`)

> **Sugar-metode:** Returnerer en bestemt position ud fra ticketnummer.

**API-information:**

* **Metode:** `sugar.get_position_by_ticket(ticket)`
* **Returnerer:** Positionsobjekt eller `None`, hvis den ikke findes
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer, der skal findes |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `PositionInfo \| None` | Positionsobjekt hvis fundet, `None` hvis ikke fundet |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Søger efter en position med et bestemt ticketnummer
- Returnerer fuld positionsinformation, hvis den findes
- Returnerer `None`, hvis positionen ikke findes
- Søger gennem alle åbne positioner

**Nøgleadfærd:**

- Returnerer None (ikke en exception), hvis den ikke findes
- Søger kun i åbne positioner (ikke lukkede)
- Returnerer det første match (tickets er unikke)
- Fuldt positionsobjekt med alle felter

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_position_by_ticket()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ itererer position_infos
    ↓ matcher ticket
    ↓ returnerer position eller None
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders()
2. Sugar itererer gennem position_infos-listen
3. Sammenligner hver pos.ticket med mål-ticket
4. Returnerer positionsobjektet ved match
5. Returnerer None, hvis der ikke findes et match

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Hvornår skal den bruges

**Brug `get_position_by_ticket()`, når:**

- Du har brug for detaljer om en bestemt position
- Du har et ticketnummer fra en tidligere operation
- Du tjekker, om en bestemt position stadig er åben
- Du overvåger en bestemt handel

**Brug den ikke, når:**

- Du har brug for alle positioner (brug `get_open_positions()`)
- Du kun tjekker for eksistens (brug `has_open_position()`)
- Du har brug for positioner efter symbol (brug `get_positions_by_symbol()`)

---

## 🔗 Eksempler

### Eksempel 1: Tjek positionsstatus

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

    # Åbn position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Åbnede position #{ticket}")

    # Senere: hent positionsdetaljer
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position fundet:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volumen: {position.volume}")
        print(f"  Profit: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} ikke fundet (allerede lukket?)")
```

### Eksempel 2: Overvåg position indtil mål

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

    # Åbn position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Overvåger position #{ticket} indtil ${target_profit} profit")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position lukket (SL/TP ramt eller lukket manuelt)")
            break

        print(f"Aktuel profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Mål nået, lukker position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Eksempel 3: Verificér flere positioner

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

    # Åbn flere positioner
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Senere: verificér at alle stadig er åbne
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Stadig åbne: {len(still_open)}")
    print(f"Lukkede: {len(closed)}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Ikke at tjekke for None**
```python
# FEJL: Går ned, hvis positionen er lukket
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError hvis None
```

**Løsning:** Tjek altid for None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position ikke fundet")
```

**Faldgrube 2: At bruge forkert ticket**
```python
# Ticket fra ordreplacering (afventende ordre)
order_ticket = await sugar.buy_limit(price=1.0840)

# FEJL: Ticket for afventende ordre != positions-ticket
position = await sugar.get_position_by_ticket(order_ticket)
# Returnerer None, indtil ordren udfyldes
```

**Løsning:** Skeln mellem ordre- og positions-tickets
```python
# Når en limit-ordre udfyldes, bliver den til en position med SAMME ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Vent på, at ordren udfyldes...
# Derefter bliver den til en position
position = await sugar.get_position_by_ticket(order_ticket)
```

**Faldgrube 3: Gentagne kald i en tæt løkke**
```python
# Ineffektivt: henter alle positioner gentagne gange
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Henter ALLE positioner i hver iteration
    await asyncio.sleep(0.1)  # 10 gange i sekundet!
```

**Løsning:** Brug et rimeligt polling-interval
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Én gang hvert 5. sekund
```

---

## Pro-tips

**Tip 1: Cache positionsdata**

```python
# Undgå gentagne opslag
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Brug cachede data til flere operationer
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tip 2: Følg en position på tværs af operationer**
```python
# Åbn og følg en position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Efter et stykke tid
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Bevægede sig {pips_moved:.1f} pips fra indgang")
```

**Tip 3: Batch-tjek flere tickets**

```python
async def check_tickets(sugar, tickets):
    """Tjek flere tickets effektivt."""
    # Hent alle positioner én gang
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtrér i hukommelsen
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Brug
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Fandt {len(positions)} af {len(tickets)} positioner")
```

---

## 📚 Se også

- [get_open_positions](get_open_positions.md) - Hent alle positioner
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrér efter symbol
- [has_open_position](has_open_position.md) - Tjek om der findes positioner
- [close_position](../6.%20Position_Management/close_position.md) - Luk position
