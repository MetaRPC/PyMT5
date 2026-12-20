# Posities ophalen per symbool (`get_positions_by_symbol`)

> **Sugar-methode:** retourneert alle posities voor een specifiek symbool.

**API-informatie:**

* **Methode:** `sugar.get_positions_by_symbol(symbol)`
* **Retourneert:** lijst met posities voor het symbool (kan leeg zijn)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `list[PositionInfo]` | Lijst met posities voor het symbool (lege lijst als er geen zijn) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Filtert alle open posities op symbool
- Retourneert een lijst met overeenkomende posities
- Retourneert een lege lijst als er geen overeenkomsten zijn
- Hoofdlettergevoelige symboolvergelijking

**Belangrijkste gedrag:**

- Retourneert een lijst (kan leeg zijn)
- Exacte symboolovereenkomst vereist
- Bevat zowel BUY- als SELL-posities
- Meerdere posities voor hetzelfde symbool worden ondersteund

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_positions_by_symbol()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtert position_infos
    ↓ pos.symbol == symbol
    ↓ retourneert de gefilterde lijst
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan
2. Sugar filtert position_infos op symbool
3. Retourneert een lijst met overeenkomende posities
4. Retourneert een lege lijst als er geen overeenkomsten zijn

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wanneer te gebruiken

**Gebruik `get_positions_by_symbol()` wanneer:**

- Je posities voor een specifiek symbool beheert
- Je de blootstelling per symbool berekent
- Je alle posities voor een symbool sluit
- Voor strategieën gericht op één symbool

**Gebruik het niet wanneer:**

- Je alle posities nodig hebt (gebruik `get_open_positions()`)
- Je alleen een aantal nodig hebt (gebruik `count_open_positions(symbol)`)
- Je alleen het bestaan controleert (gebruik `has_open_position(symbol)`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: EURUSD-posities ophalen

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

    # Haal alle EURUSD-posities op
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Geen EURUSD-posities")
    else:
        print(f"EURUSD-posities: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Uitvoer:
# EURUSD-posities: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Voorbeeld 2: alle posities van een symbool sluiten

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

    # Haal alle GBPUSD-posities op
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{len(positions)} {symbol}-posities sluiten...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Gesloten #{pos.ticket}")

    print(f"{closed}/{len(positions)} posities gesloten")
```

### Voorbeeld 3: analyse van de symboolblootstelling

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
        # Bereken de netto blootstelling
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Bereken de P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} blootstelling:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Veelgemaakte fouten

**Fout 1: hoofdlettergevoeligheid**
```python
# FOUT: hoofdlettergebruik van het symbool is belangrijk
positions = await sugar.get_positions_by_symbol("eurusd")
# Retourneert [] als de posities "EURUSD" zijn
```

**Oplossing:** gebruik symboolnamen in hoofdletters
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# of
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Fout 2: ervan uitgaan dat de lijst nooit leeg is**
```python
# FOUT: crasht als er geen posities zijn
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError als leeg
```

**Oplossing:** controleer of de lijst leeg is
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Geen EURUSD-posities")
```

**Fout 3: wijzigen tijdens het itereren**
```python
# FOUT: posities sluiten tijdens het itereren
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # De lijst wordt tijdens de iteratie niet bijgewerkt
```

**Oplossing:** verzamel eerst de tickets
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Pro-tips

**Tip 1: de nettopositie berekenen**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Bereken de netto blootstelling (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Flat (gehedged)")
```

**Tip 2: de grootste positie vinden**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Grootste positie: #{largest.ticket} ({largest.volume} lots)")
```

**Tip 3: alle symbolen tegelijk controleren**
```python
async def analyze_all_symbols(sugar):
    """Analyseer de blootstelling voor alle verhandelde symbolen."""
    all_positions = await sugar.get_open_positions()

    # Groepeer op symbool
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Zie ook

- [get_open_positions](get_open_positions.md) - Alle posities ophalen
- [get_position_by_ticket](get_position_by_ticket.md) - Specifieke positie ophalen
- [count_open_positions](count_open_positions.md) - Tellen per symbool
- [get_profit_by_symbol](get_profit_by_symbol.md) - Winst per symbool
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alles sluiten voor een symbool
