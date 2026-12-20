# Hämta alla öppna positioner (`get_open_positions`)

> **Sugar-metod:** Returnerar en lista med alla för närvarande öppna positioner.

**API-information:**

* **Metod:** `sugar.get_open_positions()`
* **Returnerar:** Lista med positionsobjekt
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_open_positions(self)
```

---

## 🔽 Indataparametrar

Inga

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `list[PositionInfo]` | Lista med alla öppna positioner (tom lista om inga) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar alla för närvarande öppna positioner från terminalen
- Returnerar dem som en Python-lista
- Varje position innehåller fullständig information (ticket, symbol, volume, profit osv.)
- Returnerar en tom lista om inga positioner är öppna

**Viktiga beteenden:**

- Returnerar faktiska positionsobjekt (inte en sammanfattning)
- Listan kan vara tom (inga positioner)
- Varje position har: ticket, symbol, type, volume, price_open, profit, sl, tp osv.
- Sorterad enligt standardsorteringsläget (0)

---

## ⚡ Under huven

```
MT5Sugar.get_open_positions()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ anropar
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returnerar listan position_infos
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders() med sort_mode=0
2. Service vidarebefordrar till Account.opened_orders()
3. Account skickar en gRPC-begäran till terminalen
4. Terminalen returnerar alla öppna positioner
5. Sugar konverterar till en Python-lista från position_infos
6. Returnerar listan (kan vara tom)

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## När du ska använda den

**Använd `get_open_positions()` när:**

- Du behöver iterera genom alla positioner
- Du kontrollerar positionsdetaljer
- Du bygger egna positionsfilter
- Du övervakar alla aktiva affärer

**Använd den inte när:**

- Du bara behöver positionsantalet (använd `count_open_positions()`)
- Du bara kontrollerar om positioner finns (använd `has_open_position()`)
- Du bara behöver en specifik position (använd `get_position_by_ticket()`)

---

## 🔗 Exempel

### Exempel 1: Lista alla positioner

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

    # Hämta alla positioner
    positions = await sugar.get_open_positions()

    if not positions:
        print("Inga öppna positioner")
    else:
        print(f"Öppna positioner: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Vinst: ${pos.profit:.2f}")

# Output:
# Öppna positioner: 3
# #123456: EURUSD 0.1 lots, Vinst: $12.50
# #123457: GBPUSD 0.05 lots, Vinst: -$5.30
# #123458: USDJPY 0.2 lots, Vinst: $25.80
```

### Exempel 2: Beräkna statistik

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
        # Beräkna statistik
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Totalt antal positioner: {len(positions)}")
        print(f"Total volym: {total_volume} lots")
        print(f"Total vinst: ${total_profit:.2f}")
        print(f"Lönsamma: {profitable}, Förlust: {losing}")
```

### Exempel 3: Stäng alla lönsamma positioner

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
                print(f"Stängde #{pos.ticket} med ${pos.profit:.2f} vinst")

    print(f"Stängde {closed_count} lönsamma positioner")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att anta att positionslistan aldrig är tom**
```python
# FEL: Kraschar om inga positioner finns
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError om tom
```

**Lösning:** Kontrollera alltid om listan är tom
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Inga positioner öppna")
```

**Fallgrop 2: Att ändra under iteration**
```python
# FEL: Att ändra listan under iteration
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Listan kan ändras under iterationen
```

**Lösning:** Iterera över en kopia eller samla in ticketnummer först
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Fallgrop 3: Att inte hantera positionstyper**
```python
# Att behandla alla positioner som BUY
for pos in positions:
    # pos.type kan vara SELL!
    pass
```

**Lösning:** Kontrollera positionstypen
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY-position: {pos.symbol}")
    else:  # SELL
        print(f"SELL-position: {pos.symbol}")
```

---

## Proffstips

**Tips 1: Filtrera efter flera kriterier**
```python
positions = await sugar.get_open_positions()

# Hämta stora lönsamma EUR-positioner
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Hittade {len(eur_profitable)} stora lönsamma EUR-positioner")
```

**Tips 2: Gruppera efter symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Gruppera positioner efter symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tips 3: Sortera efter vinst**

```python
positions = await sugar.get_open_positions()

# Sortera efter vinst (fallande)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Bäst presterande:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Se även

- [get_position_by_ticket](get_position_by_ticket.md) - Hämta en specifik position
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrera efter symbol
- [count_open_positions](count_open_positions.md) - Hämta positionsantalet
- [has_open_position](has_open_position.md) - Kontrollera om positioner finns
