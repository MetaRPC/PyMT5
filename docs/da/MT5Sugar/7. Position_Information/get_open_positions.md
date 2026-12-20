# Hent alle åbne positioner (`get_open_positions`)

> **Sugar-metode:** Returnerer en liste over alle aktuelt åbne positioner.

**API-information:**

* **Metode:** `sugar.get_open_positions()`
* **Returnerer:** Liste over positionsobjekter
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_open_positions(self)
```

---

## 🔽 Inputparametre

Ingen

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `list[PositionInfo]` | Liste over alle åbne positioner (tom liste hvis ingen) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter alle aktuelt åbne positioner fra terminalen
- Returnerer dem som en Python-liste
- Hver position indeholder fuld information (ticket, symbol, volumen, profit osv.)
- Returnerer en tom liste, hvis der ikke er åbne positioner

**Nøgleadfærd:**

- Returnerer egentlige positionsobjekter (ikke et resumé)
- Listen kan være tom (ingen positioner)
- Hver position har: ticket, symbol, type, volumen, price_open, profit, sl, tp osv.
- Sorteret efter standard-sorteringstilstand (0)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_open_positions()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ kalder
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5-terminal
    ↓ returnerer position_infos-liste
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders() med sort_mode=0
2. Service videresender til Account.opened_orders()
3. Account sender gRPC-anmodning til terminalen
4. Terminalen returnerer alle åbne positioner
5. Sugar konverterer til en Python-liste fra position_infos
6. Returnerer listen (kan være tom)

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Hvornår skal den bruges

**Brug `get_open_positions()`, når:**

- Du har brug for at iterere gennem alle positioner
- Du tjekker positionsdetaljer
- Du bygger brugerdefinerede positionsfiltre
- Du overvåger alle aktive handler

**Brug den ikke, når:**

- Du kun har brug for positionsantallet (brug `count_open_positions()`)
- Du kun tjekker, om der findes positioner (brug `has_open_position()`)
- Du kun har brug for en bestemt position (brug `get_position_by_ticket()`)

---

## 🔗 Eksempler

### Eksempel 1: Vis alle positioner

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

    # Hent alle positioner
    positions = await sugar.get_open_positions()

    if not positions:
        print("Ingen åbne positioner")
    else:
        print(f"Åbne positioner: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# Åbne positioner: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### Eksempel 2: Beregn statistik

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
        # Beregn statistik
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Positioner i alt: {len(positions)}")
        print(f"Volumen i alt: {total_volume} lots")
        print(f"Profit i alt: ${total_profit:.2f}")
        print(f"Profitable: {profitable}, Tabsgivende: {losing}")
```

### Eksempel 3: Luk alle profitable positioner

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
                print(f"Lukkede #{pos.ticket} med ${pos.profit:.2f} profit")

    print(f"Lukkede {closed_count} profitable positioner")
```

---

## Almindelige faldgruber

**Faldgrube 1: At antage, at positionslisten aldrig er tom**
```python
# FEJL: Går ned, hvis der ikke er nogen positioner
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError hvis tom
```

**Løsning:** Tjek altid, om listen er tom
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Ingen åbne positioner")
```

**Faldgrube 2: At ændre under iteration**
```python
# FEJL: Ændrer listen under iteration
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Listen kan ændre sig under iterationen
```

**Løsning:** Iterér over en kopi, eller saml tickets først
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Faldgrube 3: Ikke at håndtere positionstyper**
```python
# Behandler alle positioner som BUY
for pos in positions:
    # pos.type kan være SELL!
    pass
```

**Løsning:** Tjek positionstypen
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY-position: {pos.symbol}")
    else:  # SELL
        print(f"SELL-position: {pos.symbol}")
```

---

## Pro-tips

**Tip 1: Filtrér efter flere kriterier**
```python
positions = await sugar.get_open_positions()

# Hent store, profitable EUR-positioner
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Fandt {len(eur_profitable)} store, profitable EUR-positioner")
```

**Tip 2: Gruppér efter symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Gruppér positioner efter symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tip 3: Sortér efter profit**

```python
positions = await sugar.get_open_positions()

# Sortér efter profit (faldende)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Bedste performere:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Se også

- [get_position_by_ticket](get_position_by_ticket.md) - Hent en bestemt position
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrér efter symbol
- [count_open_positions](count_open_positions.md) - Hent positionsantal
- [has_open_position](has_open_position.md) - Tjek om der findes positioner
