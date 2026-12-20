# Lukk posisjon helt (`close_position`)

> **Sugar-metode:** lukker åpen posisjon etter ticket-nummer i ett kall.

**API-informasjon:**

* **Metode:** `sugar.close_position(ticket: int)`
* **Returverdi:** `True` hvis lukkingen lyktes, ellers `False`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `ticket` | `int` | Ja | - | Ticket-nummeret til posisjonen som skal lukkes |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis posisjonen ble lukket (return_code == 10009), ellers `False` |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Lukker hele posisjonen etter ticket-nummer
- Lager automatisk en motsatt markedsordre (BUY→SELL, SELL→BUY)
- Returnerer boolsk suksessstatus
- Validerer returkoden fra terminalen

**Viktig oppførsel:**

- BUY-posisjoner lukkes med SELL til BID-pris
- SELL-posisjoner lukkes med BUY til ASK-pris
- Returnerer False hvis lukkingen feilet (ingen unntak)
- Posisjonen fjernes fra terminalen ved suksess

---

## ⚡ Under panseret

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar lager OrderCloseRequest med ticket
2. Sugar kaller Service.close_order()
3. Service sender videre til Account.order_close()
4. Account sender en gRPC-forespørsel til terminalen
5. Terminalen lager en motsatt markedsordre for å lukke posisjonen
6. Sugar sjekker return_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerer True ved suksess, False ved feil

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Når du bruker den

**Bruk `close_position()` når:**

- du skal gå ut av posisjonen helt
- du tar gevinst eller kutter tap manuelt
- du trenger nødavslutning av en posisjon
- du rydder opp ved slutten av handelsøkten

**Ikke bruk den når:**

- du vil lukke delvis (bruk `close_position_partial()`)
- du vil lukke alle posisjoner (bruk `close_all_positions()`)
- posisjonen allerede er lukket

---

## 🔗 Eksempler

### Eksempel 1: enkel lukking av posisjon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne posisjon
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posisjon åpnet: #{ticket}")

    # Lukk posisjon
    success = await sugar.close_position(ticket)

    if success:
        print(f"Posisjon #{ticket} lukket")
    else:
        print(f"Kunne ikke lukke posisjon #{ticket}")
```

### Eksempel 2: lukk med gevinstsjekk

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne posisjon
    ticket = await sugar.buy_market(volume=0.1)

    # Overvåk gevinst
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Gjeldende gevinst: ${profit:.2f}")

        # Lukk hvis gevinst >= $50 eller tap >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Posisjon lukket ved ${profit:.2f}")
                break
            else:
                print("Lukking feilet, prøver på nytt...")

        await asyncio.sleep(5)
```

### Eksempel 3: lukk flere posisjoner

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne flere posisjoner
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Posisjon {i+1}: #{ticket}")

    # Lukk hver posisjon
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Lukket #{ticket}")
        else:
            print(f"Feilet #{ticket}")
```

---

## Vanlige feil

**Feil 1: returverdien sjekkes ikke**
```python
# DÅRLIG: Antar at lukking alltid lykkes
await sugar.close_position(ticket)
# Posisjonen kan fortsatt være åpen hvis lukkingen feilet!
```

**Løsning:** sjekk alltid returverdien
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Posisjon {ticket} kunne ikke lukkes")
    # Håndter feil (prøv på nytt, varsle, osv.)
```

**Feil 2: prøver å lukke en allerede lukket posisjon**
```python
# Lukk posisjon
await sugar.close_position(ticket)

# FEIL: Prøver å lukke på nytt
await sugar.close_position(ticket)  # Returnerer False
```

**Løsning:** hold oversikt over lukkede posisjoner
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Senere: sjekk før lukking
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Feil 3: markedsforhold ignoreres**
```python
# Markedet er stengt i helgen
success = await sugar.close_position(ticket)  # Returnerer False
```

**Løsning:** sjekk markedstidene, eller håndter feilen pent
```python
success = await sugar.close_position(ticket)

if not success:
    # Kan være stengt marked, tilkoblingsproblem, osv.
    print("Lukking feilet — sjekk markedsstatus")
```

---

## Tips

**Tips 1: bruk try-except for mer robust kode**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Posisjon lukket")
    else:
        print("Lukking returnerte False")

except Exception as e:
    print(f"Unntak under lukking: {e}")
```

**Tips 2: kombiner med sjekk av posisjonsgevinst**
```python
# Hent endelig gevinst før lukking
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Lukket med gevinst: ${profit:.2f}")
```

**Tips 3: lukk posisjoner etter magic-nummer**
```python
# Hent alle posisjoner
positions_data = await sugar._service.get_opened_orders()

# Lukk bare posisjoner med et bestemt magic-nummer
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Lukket magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Se også

- [close_all_positions](close_all_positions.md) — lukk alle åpne posisjoner
- [close_position_partial](close_position_partial.md) — lukk posisjon delvis
- [buy_market](../4.%20Simple_Trading/buy_market.md) — åpne BUY-posisjon
- [sell_market](../4.%20Simple_Trading/sell_market.md) — åpne SELL-posisjon
