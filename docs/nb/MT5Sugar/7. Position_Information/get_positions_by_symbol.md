# Hent posisjoner etter symbol (`get_positions_by_symbol`)

> **Sugar-metode:** returnerer alle posisjoner for et bestemt symbol.

**API-informasjon:**

* **Metode:** `sugar.get_positions_by_symbol(symbol)`
* **Returverdi:** liste med posisjoner for symbolet (kan være tom)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `list[PositionInfo]` | Liste over posisjoner for symbolet (tom liste hvis ingen) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Filtrerer alle åpne posisjoner etter symbol
- Returnerer en liste med treffende posisjoner
- Returnerer tom liste hvis ingen treff
- Symbolsammenligningen skiller mellom store og små bokstaver

**Viktig oppførsel:**

- Returnerer en liste (kan være tom)
- Krever nøyaktig symboltreff
- Inkluderer både BUY- og SELL-posisjoner
- Flere posisjoner for samme symbol støttes

---

## ⚡ Under panseret

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders()
2. Sugar filtrerer position_infos etter symbol
3. Returnerer listen med treffende posisjoner
4. Returnerer tom liste hvis ingen treff

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Når du bruker den

**Bruk `get_positions_by_symbol()` når:**

- du håndterer posisjoner for et bestemt symbol
- du beregner eksponering for ett symbol
- du lukker alle posisjoner for et symbol
- du bygger strategier rundt ett symbol

**Ikke bruk den når:**

- du trenger alle posisjoner (bruk `get_open_positions()`)
- du bare trenger antall (bruk `count_open_positions(symbol)`)
- du bare sjekker om posisjoner finnes (bruk `has_open_position(symbol)`)

---

## 🔗 Eksempler

### Eksempel 1: hent EURUSD-posisjoner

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

    # Hent alle EURUSD-posisjoner
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Ingen EURUSD-posisjoner")
    else:
        print(f"EURUSD-posisjoner: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lot, "
                  f"${pos.profit:.2f}")

# Utdata:
# EURUSD-posisjoner: 2
#   #123456: BUY 0.1 lot, $12.50
#   #123457: SELL 0.05 lot, -$3.20
```

### Eksempel 2: lukk alle posisjoner for symbolet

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

    # Hent alle GBPUSD-posisjoner
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Lukker {len(positions)} {symbol}-posisjoner...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Lukket #{pos.ticket}")

    print(f"Lukket {closed}/{len(positions)} posisjoner")
```

### Eksempel 3: analyse av symboleksponering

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
        # Beregn netto eksponering
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Beregn resultat
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol}-eksponering:")
        print(f"  BUY: {buy_volume} lot")
        print(f"  SELL: {sell_volume} lot")
        print(f"  NETTO: {net_volume:+.2f} lot")
        print(f"  Resultat: ${total_profit:.2f}")
```

---

## Vanlige feil

**Feil 1: store og små bokstaver**
```python
# FEIL: Store og små bokstaver i symbolet betyr noe
positions = await sugar.get_positions_by_symbol("eurusd")
# Returnerer [] hvis posisjonene er "EURUSD"
```

**Løsning:** bruk symbolnavn med store bokstaver
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# eller
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Feil 2: antar at listen aldri er tom**
```python
# FEIL: Krasjer hvis det ikke finnes posisjoner
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError hvis tom
```

**Løsning:** sjekk om listen er tom
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Ingen EURUSD-posisjoner")
```

**Feil 3: endrer listen mens du går gjennom den**
```python
# FEIL: Lukker posisjoner mens listen gjennomgås
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Listen oppdateres ikke under gjennomgangen
```

**Løsning:** samle ticket-numrene først
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Tips

**Tips 1: beregn nettoposisjon**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Beregn netto eksponering (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lot")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lot")
else:
    print("Flat (sikret)")
```

**Tips 2: finn den største posisjonen**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Største posisjon: #{largest.ticket} ({largest.volume} lot)")
```

**Tips 3: sjekk alle symboler samtidig**
```python
async def analyze_all_symbols(sugar):
    """Analyser eksponering for alle handlede symboler."""
    all_positions = await sugar.get_open_positions()

    # Grupper etter symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lot, ${total_profit:.2f}")
```

---

## 📚 Se også

- [get_open_positions](get_open_positions.md) — hent alle posisjoner
- [get_position_by_ticket](get_position_by_ticket.md) — hent en bestemt posisjon
- [count_open_positions](count_open_positions.md) — tell etter symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) — resultat per symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — lukk alle for symbolet
