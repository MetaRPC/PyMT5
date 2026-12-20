# Hämta positioner efter symbol (`get_positions_by_symbol`)

> **Sugar-metod:** Returnerar alla positioner för en specifik symbol.

**API-information:**

* **Metod:** `sugar.get_positions_by_symbol(symbol)`
* **Returnerar:** Lista med positioner för symbolen (kan vara tom)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Krävs | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (t.ex. "EURUSD") |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `list[PositionInfo]` | Lista med positioner för symbolen (tom lista om inga) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Filtrerar alla öppna positioner efter symbol
- Returnerar en lista med matchande positioner
- Returnerar en tom lista om inga träffar finns
- Skiftlägeskänslig symbolmatchning

**Viktiga beteenden:**

- Returnerar en lista (kan vara tom)
- Exakt symbolmatchning krävs
- Inkluderar både BUY- och SELL-positioner
- Flera positioner för samma symbol stöds

---

## ⚡ Under huven

```
MT5Sugar.get_positions_by_symbol()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtrerar position_infos
    ↓ pos.symbol == symbol
    ↓ returnerar filtrerad lista
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders()
2. Sugar filtrerar position_infos efter symbol
3. Returnerar en lista med matchande positioner
4. Returnerar en tom lista om inga träffar finns

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## När du ska använda den

**Använd `get_positions_by_symbol()` när:**

- Du hanterar positioner för en specifik symbol
- Du beräknar symbolspecifik exponering
- Du stänger alla positioner för en symbol
- Symbolfokuserade strategier

**Använd den inte när:**

- Du behöver alla positioner (använd `get_open_positions()`)
- Du bara behöver antalet (använd `count_open_positions(symbol)`)
- Du bara kontrollerar förekomst (använd `has_open_position(symbol)`)

---

## 🔗 Exempel

### Exempel 1: Hämta EURUSD-positioner

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hämta alla EURUSD-positioner
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Inga EURUSD-positioner")
    else:
        print(f"EURUSD-positioner: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD-positioner: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Exempel 2: Stäng alla positioner för en symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Hämta alla GBPUSD-positioner
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Stänger {len(positions)} {symbol}-positioner...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Stängde #{pos.ticket}")

    print(f"Stängde {closed}/{len(positions)} positioner")
```

### Exempel 3: Analys av symbolexponering

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Beräkna nettoexponering
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Beräkna P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} exponering:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NETTO: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Skiftlägeskänslighet**
```python
# FEL: Symbolens skiftläge spelar roll
positions = await sugar.get_positions_by_symbol("eurusd")
# Returnerar [] om positionerna är "EURUSD"
```

**Lösning:** Använd symbolnamn med versaler
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# eller
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Fallgrop 2: Att anta att listan aldrig är tom**
```python
# FEL: Kraschar om inga positioner finns
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError om tom
```

**Lösning:** Kontrollera om listan är tom
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Inga EURUSD-positioner")
```

**Fallgrop 3: Att ändra under iteration**
```python
# FEL: Att stänga positioner under iteration
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Listan uppdateras inte under iterationen
```

**Lösning:** Samla in ticketnummer först
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Proffstips

**Tips 1: Beräkna nettoposition**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Beräkna nettoexponering (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Flat (hedgad)")
```

**Tips 2: Hitta den största positionen**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Största position: #{largest.ticket} ({largest.volume} lots)")
```

**Tips 3: Kontrollera alla symboler på en gång**
```python
async def analyze_all_symbols(sugar):
    """Analysera exponeringen för alla handlade symboler."""
    all_positions = await sugar.get_open_positions()

    # Gruppera efter symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Se även

- [get_open_positions](get_open_positions.md) - Hämta alla positioner
- [get_position_by_ticket](get_position_by_ticket.md) - Hämta en specifik position
- [count_open_positions](count_open_positions.md) - Räkna efter symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - Vinst per symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Stäng alla för en symbol
