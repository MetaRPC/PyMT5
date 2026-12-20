# Alle open posities ophalen (`get_open_positions`)

> **Sugar-methode:** retourneert een lijst met alle momenteel open posities.

**API-informatie:**

* **Methode:** `sugar.get_open_positions()`
* **Retourneert:** lijst met positie-objecten
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_open_positions(self)
```

---

## 🔽 Invoerparameters

Geen

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `list[PositionInfo]` | Lijst met alle open posities (lege lijst als er geen zijn) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt alle momenteel open posities op uit de terminal
- Retourneert deze als Python-lijst
- Elke positie bevat volledige informatie (ticket, symbol, volume, profit, enz.)
- Retourneert een lege lijst als er geen posities open zijn

**Belangrijkste gedrag:**

- Retourneert echte positie-objecten (geen samenvatting)
- De lijst kan leeg zijn (geen posities)
- Elke positie heeft: ticket, symbol, type, volume, price_open, profit, sl, tp, enz.
- Gesorteerd volgens de standaard sorteermodus (0)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_open_positions()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ roept aan
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5-terminal
    ↓ retourneert de position_infos-lijst
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan met sort_mode=0
2. Service stuurt door naar Account.opened_orders()
3. Account verstuurt een gRPC-verzoek naar de terminal
4. De terminal retourneert alle open posities
5. Sugar converteert position_infos naar een Python-lijst
6. Retourneert de lijst (kan leeg zijn)

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Wanneer te gebruiken

**Gebruik `get_open_positions()` wanneer:**

- Je door alle posities wilt itereren
- Je positiedetails controleert
- Je eigen positiefilters bouwt
- Je alle actieve trades bewaakt

**Gebruik het niet wanneer:**

- Je alleen het aantal posities nodig hebt (gebruik `count_open_positions()`)
- Je alleen controleert of er posities bestaan (gebruik `has_open_position()`)
- Je alleen een specifieke positie nodig hebt (gebruik `get_position_by_ticket()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: alle posities weergeven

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

    # Haal alle posities op
    positions = await sugar.get_open_positions()

    if not positions:
        print("Geen open posities")
    else:
        print(f"Open posities: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Winst: ${pos.profit:.2f}")

# Uitvoer:
# Open posities: 3
# #123456: EURUSD 0.1 lots, Winst: $12.50
# #123457: GBPUSD 0.05 lots, Winst: -$5.30
# #123458: USDJPY 0.2 lots, Winst: $25.80
```

### Voorbeeld 2: statistieken berekenen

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
        # Bereken statistieken
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Totaal aantal posities: {len(positions)}")
        print(f"Totaal volume: {total_volume} lots")
        print(f"Totale winst: ${total_profit:.2f}")
        print(f"Winstgevend: {profitable}, Verlieslatend: {losing}")
```

### Voorbeeld 3: alle winstgevende posities sluiten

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
                print(f"#{pos.ticket} gesloten met ${pos.profit:.2f} winst")

    print(f"{closed_count} winstgevende posities gesloten")
```

---

## Veelgemaakte fouten

**Fout 1: ervan uitgaan dat de positielijst nooit leeg is**
```python
# FOUT: crasht als er geen posities zijn
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError als leeg
```

**Oplossing:** controleer altijd of de lijst leeg is
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Geen posities open")
```

**Fout 2: wijzigen tijdens het itereren**
```python
# FOUT: lijst wijzigen tijdens het itereren
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # De lijst kan tijdens de iteratie veranderen
```

**Oplossing:** itereer over een kopie of verzamel eerst de tickets
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Fout 3: positietypes niet afhandelen**
```python
# Alle posities als BUY behandelen
for pos in positions:
    # pos.type kan SELL zijn!
    pass
```

**Oplossing:** controleer het positietype
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY-positie: {pos.symbol}")
    else:  # SELL
        print(f"SELL-positie: {pos.symbol}")
```

---

## Pro-tips

**Tip 1: filteren op meerdere criteria**
```python
positions = await sugar.get_open_positions()

# Haal grote winstgevende EUR-posities op
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"{len(eur_profitable)} grote winstgevende EUR-posities gevonden")
```

**Tip 2: groeperen op symbool**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Groepeer posities op symbool
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tip 3: sorteren op winst**

```python
positions = await sugar.get_open_positions()

# Sorteer op winst (aflopend)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Beste presteerders:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Zie ook

- [get_position_by_ticket](get_position_by_ticket.md) - Specifieke positie ophalen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filteren op symbool
- [count_open_positions](count_open_positions.md) - Aantal posities ophalen
- [has_open_position](has_open_position.md) - Controleren of er posities bestaan
