# Hent alle åpne posisjoner (`get_open_positions`)

> **Sugar-metode:** returnerer en liste over alle posisjoner som er åpne nå.

**API-informasjon:**

* **Metode:** `sugar.get_open_positions()`
* **Returverdi:** liste med posisjonsobjekter
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_open_positions(self)
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `list[PositionInfo]` | Liste over alle åpne posisjoner (tom liste hvis ingen) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter alle posisjoner som er åpne nå fra terminalen
- Returnerer dem som en Python-liste
- Hver posisjon inneholder full informasjon (ticket, symbol, volum, gevinst osv.)
- Returnerer tom liste hvis ingen posisjoner er åpne

**Viktig oppførsel:**

- Returnerer faktiske posisjonsobjekter (ikke et sammendrag)
- Listen kan være tom (ingen posisjoner)
- Hver posisjon har: ticket, symbol, type, volume, price_open, profit, sl, tp osv.
- Sortert etter standard sorteringsmodus (0)

---

## ⚡ Under panseret

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders() med sort_mode=0
2. Service sender videre til Account.opened_orders()
3. Account sender en gRPC-forespørsel til terminalen
4. Terminalen returnerer alle åpne posisjoner
5. Sugar konverterer position_infos til en Python-liste
6. Returnerer listen (kan være tom)

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Når du bruker den

**Bruk `get_open_positions()` når:**

- du skal gå gjennom alle posisjoner
- du sjekker posisjonsdetaljer
- du bygger egne posisjonsfiltre
- du overvåker alle aktive handler

**Ikke bruk den når:**

- du bare trenger antall posisjoner (bruk `count_open_positions()`)
- du bare sjekker om posisjoner finnes (bruk `has_open_position()`)
- du bare trenger én bestemt posisjon (bruk `get_position_by_ticket()`)

---

## 🔗 Eksempler

### Eksempel 1: list alle posisjoner

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hent alle posisjoner
    positions = await sugar.get_open_positions()

    if not positions:
        print("Ingen åpne posisjoner")
    else:
        print(f"Åpne posisjoner: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lot, "
                  f"Gevinst: ${pos.profit:.2f}")

# Utdata:
# Åpne posisjoner: 3
# #123456: EURUSD 0.1 lot, Gevinst: $12.50
# #123457: GBPUSD 0.05 lot, Gevinst: -$5.30
# #123458: USDJPY 0.2 lot, Gevinst: $25.80
```

### Eksempel 2: beregn statistikk

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Beregn statistikk
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Totalt antall posisjoner: {len(positions)}")
        print(f"Totalt volum: {total_volume} lot")
        print(f"Total gevinst: ${total_profit:.2f}")
        print(f"I pluss: {profitable}, i minus: {losing}")
```

### Eksempel 3: lukk alle lønnsomme posisjoner

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Lukket #{pos.ticket} med ${pos.profit:.2f} i gevinst")

    print(f"Lukket {closed_count} lønnsomme posisjoner")
```

---

## Vanlige feil

**Feil 1: antar at posisjonslisten aldri er tom**
```python
# FEIL: Krasjer hvis det ikke finnes posisjoner
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError hvis tom
```

**Løsning:** sjekk alltid om listen er tom
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Ingen posisjoner åpne")
```

**Feil 2: endrer listen mens du går gjennom den**
```python
# FEIL: Endrer listen mens den gjennomgås
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Listen kan endre seg under gjennomgangen
```

**Løsning:** gå gjennom en kopi, eller samle ticket-numrene først
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Feil 3: håndterer ikke posisjonstype**
```python
# Behandler alle posisjoner som BUY
for pos in positions:
    # pos.type kan være SELL!
    pass
```

**Løsning:** sjekk posisjonstypen
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY-posisjon: {pos.symbol}")
    else:  # SELL
        print(f"SELL-posisjon: {pos.symbol}")
```

---

## Tips

**Tips 1: filtrer på flere kriterier**
```python
positions = await sugar.get_open_positions()

# Hent store lønnsomme EUR-posisjoner
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Fant {len(eur_profitable)} store lønnsomme EUR-posisjoner")
```

**Tips 2: grupper etter symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Grupper posisjoner etter symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lot, ${total_profit:.2f}")
```

**Tips 3: sorter etter gevinst**

```python
positions = await sugar.get_open_positions()

# Sorter etter gevinst (synkende)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Beste resultater:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Se også

- [get_position_by_ticket](get_position_by_ticket.md) — hent en bestemt posisjon
- [get_positions_by_symbol](get_positions_by_symbol.md) — filtrer etter symbol
- [count_open_positions](count_open_positions.md) — hent antall posisjoner
- [has_open_position](has_open_position.md) — sjekk om posisjoner finnes
