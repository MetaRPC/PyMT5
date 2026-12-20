# Positiegrootte berekenen (`calculate_position_size`)

> **Sugar-methode:** berekent de optimale positiegrootte op basis van het accountrisicopercentage en de stop loss.

**API-informatie:**

* **Methode:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Retourneert:** positiegrootte in lots (float)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |
| `risk_percent` | `float` | Ja | - | Risico als percentage van het saldo (bijv. 2.0 voor 2%) |
| `sl_pips` | `float` | Ja | - | Stop Loss-afstand in pips |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `float` | Optimale positiegrootte in lots, aangepast aan de symboolbeperkingen |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Berekent de positiegrootte op basis van een vast risicopercentage
- Gebruikt de standaard forex-risicobeheersformule
- Past automatisch aan de volumebeperkingen van het symbool aan
- Retourneert een volume dat klaar is voor gebruik in orders

**Belangrijkste gedrag:**

- Formule: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pipwaarde berekend als: `point × 10 × contract_size`
- Rondt af naar de volume_step van het symbool
- Begrenst tot volume_min en volume_max
- Gebaseerd op het huidige accountsaldo

**Risicobeheersformule:**

1. Bereken het risicobedrag in de accountvaluta
2. Bereken de pipwaarde voor 1 lot
3. Bereken volume = risk_amount / (sl_pips × pip_value)
4. Rond af en begrens tot de symboolbeperkingen

---

## ⚡ Onder de motorkap

```
MT5Sugar.calculate_position_size()
    ↓ roept aan
MT5Sugar.get_balance()
    ↓ roept aan
MT5Sugar.get_symbol_info(symbol)
    ↓ berekent:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rondt af naar volume_step
    ↓ begrenst tot volume_min/volume_max
    ↓ retourneert het aangepaste volume
```

**Aanroepketen:**

1. Sugar roept get_balance() aan om het huidige saldo op te halen
2. Sugar roept get_symbol_info() aan voor de symboolparameters
3. Sugar berekent risk_amount uit balance en risk_percent
4. Sugar berekent pip_value met point en contract_size
5. Sugar berekent het ruwe volume met de formule
6. Sugar rondt het volume af naar volume_step
7. Sugar begrenst tot volume_min en volume_max
8. Retourneert het uiteindelijke volume

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Gebruikt: get_balance (regel 386), get_symbol_info (regel 1615)

---

## Wanneer te gebruiken

**Gebruik `calculate_position_size()` wanneer:**

- Je risicobeheer met een vast percentage toepast
- Je geautomatiseerde handelssystemen bouwt
- Je veilige positiegroottes berekent
- Voor risicogebaseerde positiegrootte
- Je geldbeheerregels volgt

**Gebruik het niet wanneer:**

- Je vaste lotgroottes gebruikt
- Voor handmatige positiegrootte
- Je geen stop loss gebruikt
- Je complexere risicoberekeningen nodig hebt
- De positiegrootte vooraf is bepaald

---

## 🔗 Voorbeelden

### Voorbeeld 1: basis 2% risico per trade

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risico 2% per trade
    sl_pips = 50  # Stop loss van 50 pips

    # Bereken de positiegrootte
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Haal de accountinfo op
    balance = await sugar.get_balance()

    print(f"Accountsaldo: ${balance:.2f}")
    print(f"Risico per trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Positiegrootte: {volume} lots")

    # Plaats een order met de berekende grootte
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order geplaatst: {ticket}")

# Uitvoer:
# Accountsaldo: $10000.00
# Risico per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Positiegrootte: 0.4 lots
# Order geplaatst: 123456789
```

### Voorbeeld 2: verschillende risiconiveaus

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Probeer verschillende risiconiveaus
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Positiegroottes voor {symbol} met {sl_pips} pips SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risico: {volume} lots")

# Uitvoer:
# Positiegroottes voor EURUSD met 30 pips SL:
#   0.5% risico: 0.17 lots
#   1.0% risico: 0.33 lots
#   2.0% risico: 0.67 lots
#   5.0% risico: 1.67 lots
```

### Voorbeeld 3: krappe versus ruime stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Verschillende stop loss-groottes
    stop_losses = [20, 50, 100, 200]

    print(f"Positiegroottes bij {risk_percent}% risico:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pips SL: {volume} lots")

# Uitvoer:
# Positiegroottes bij 2.0% risico:
#   20 pips SL: 1.0 lots
#   50 pips SL: 0.4 lots
#   100 pips SL: 0.2 lots
#   200 pips SL: 0.1 lots
```

---

## Veelgemaakte fouten

**Fout 1: points gebruiken in plaats van pips**
```python
# FOUT: sl_pips verwacht pips, niet points
sl_points = 200  # 200 points = 20 pips voor EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Berekent voor 200 pips in plaats van 20 pips, het volume wordt 10x te klein
```

**Oplossing:** converteer points naar pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Fout 2: het minimumvolume niet controleren**
```python
# Een zeer krappe SL of laag risico kan een volume < minimum geven
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Retourneert volume_min (0.01) zelfs als de berekening 0.001 geeft
```

**Oplossing:** controleer wat je krijgt
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Waarschuwing: minimumvolume {volume} wordt gebruikt")
    print("Overweeg het risico% te verhogen of de stop loss te verruimen")
```

**Fout 3: het saldo verandert tijdens het handelen**
```python
# Volume berekend op basis van het beginsaldo
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Na meerdere trades is het saldo veranderd
# Maar de oude volumeberekening wordt gebruikt
await sugar.buy_market("EURUSD", volume=volume)  # Kan meer/minder dan 2% riskeren
```

**Oplossing:** herbereken vóór elke trade
```python
# Bereken altijd opnieuw vóór elke trade
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Gebruik het direct
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Pro-tips

**Tip 1: veilige positiegrootte-calculator met validatie**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Bereken de positiegrootte met validatie."""
    # Bereken
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Haal de beperkingen op
    info = await sugar.get_symbol_info(symbol)

    # Controleer of het op het minimum zit
    if volume == info.volume_min:
        print(f"WAARSCHUWING: op het minimumvolume {volume}")
        print(f"Het werkelijke risico kan hoger zijn dan {risk_pct}%")

    # Controleer of het op het maximum zit
    if volume == info.volume_max:
        print(f"WAARSCHUWING: op het maximumvolume {volume}")
        print(f"Risico overschrijdt {risk_pct}% - verlaag het risico of verruim de SL")

    return volume

# Gebruik
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tip 2: het werkelijke dollarrisico berekenen**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Bereken en toon het dollarrisico."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Haal de symboolinfo op
    info = await sugar.get_symbol_info(symbol)

    # Bereken de pipwaarde
    pip_value = info.point * 10 * info.contract_size

    # Bereken het dollarrisico
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Risico: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Werkelijk risico: ${dollar_risk:.2f}")

# Gebruik
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tip 3: risicoverdeling over meerdere posities**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Verdeel het totale risico over meerdere posities."""
    # Verdeel het risico gelijkmatig
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Gebruik
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Elke positie riskeert 2% (6% / 3 posities)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Zie ook

- [calculate_required_margin](calculate_required_margin.md) - Marge voor een positie berekenen
- [can_open_position](can_open_position.md) - Controleren of een positie kan worden geopend
- [get_balance](../2.%20Account_Properties/get_balance.md) - Accountsaldo ophalen
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Symboolparameters ophalen
