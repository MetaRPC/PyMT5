# Hent positioner efter symbol (`get_positions_by_symbol`)

> **Sugar-metode:** Returnerer alle positioner for et bestemt symbol.

**API-information:**

* **Metode:** `sugar.get_positions_by_symbol(symbol)`
* **Returnerer:** Liste over positioner for symbolet (kan være tom)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `list[PositionInfo]` | Liste over positioner for symbolet (tom liste hvis ingen) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Filtrerer alle åbne positioner efter symbol
- Returnerer en liste over matchende positioner
- Returnerer en tom liste, hvis der ikke er matches
- Symbolmatchning skelner mellem store og små bogstaver

**Nøgleadfærd:**

- Returnerer en liste (kan være tom)
- Kræver et nøjagtigt symbolmatch
- Inkluderer både BUY- og SELL-positioner
- Understøtter flere positioner for samme symbol

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_positions_by_symbol()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtrerer position_infos
    ↓ pos.symbol == symbol
    ↓ returnerer filtreret liste
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders()
2. Sugar filtrerer position_infos efter symbol
3. Returnerer en liste over matchende positioner
4. Returnerer en tom liste, hvis der ikke er matches

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Hvornår skal den bruges

**Brug `get_positions_by_symbol()`, når:**

- Du administrerer positioner for et bestemt symbol
- Du beregner symbolspecifik eksponering
- Du lukker alle positioner for et symbol
- Symbolfokuserede strategier

**Brug den ikke, når:**

- Du har brug for alle positioner (brug `get_open_positions()`)
- Du kun har brug for antallet (brug `count_open_positions(symbol)`)
- Du kun tjekker for eksistens (brug `has_open_position(symbol)`)

---

## 🔗 Eksempler

### Eksempel 1: Hent EURUSD-positioner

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

    # Hent alle EURUSD-positioner
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Ingen EURUSD-positioner")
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

### Eksempel 2: Luk alle positioner for et symbol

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

    # Hent alle GBPUSD-positioner
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Lukker {len(positions)} {symbol}-positioner...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Lukkede #{pos.ticket}")

    print(f"Lukkede {closed}/{len(positions)} positioner")
```

### Eksempel 3: Analyse af symboleksponering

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
        # Beregn nettoeksponering
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Beregn P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol}-eksponering:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NETTO: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Store/små bogstaver**
```python
# FEJL: Store/små bogstaver i symbolet betyder noget
positions = await sugar.get_positions_by_symbol("eurusd")
# Returnerer [], hvis positionerne er "EURUSD"
```

**Løsning:** Brug symbolnavne med store bogstaver
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# eller
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Faldgrube 2: At antage, at listen aldrig er tom**
```python
# FEJL: Går ned, hvis der ikke er nogen positioner
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError hvis tom
```

**Løsning:** Tjek, om listen er tom
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Ingen EURUSD-positioner")
```

**Faldgrube 3: At ændre under iteration**
```python
# FEJL: Lukker positioner under iteration
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Listen opdateres ikke under iterationen
```

**Løsning:** Saml tickets først
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Pro-tips

**Tip 1: Beregn nettoposition**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Beregn nettoeksponering (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Flad (afdækket)")
```

**Tip 2: Find den største position**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Største position: #{largest.ticket} ({largest.volume} lots)")
```

**Tip 3: Tjek alle symboler på én gang**
```python
async def analyze_all_symbols(sugar):
    """Analysér eksponering for alle handlede symboler."""
    all_positions = await sugar.get_open_positions()

    # Gruppér efter symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Se også

- [get_open_positions](get_open_positions.md) - Hent alle positioner
- [get_position_by_ticket](get_position_by_ticket.md) - Hent en bestemt position
- [count_open_positions](count_open_positions.md) - Tæl efter symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - Profit efter symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Luk alle for et symbol
