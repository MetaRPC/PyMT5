# Vereiste marge berekenen (`calculate_required_margin`)

> **Sugar-methode:** berekent de marge die nodig is om een positie met de opgegeven parameters te openen.

**API-informatie:**

* **Methode:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Retourneert:** vereiste marge in de accountvaluta (float)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |
| `volume` | `float` | Ja | - | Positievolume in lots |
| `order_type` | `Optional[int]` | Nee | `None` | Enum met ordertype (standaard BUY) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `float` | Vereiste marge in de accountvaluta (bijv. USD) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Berekent de marge die nodig is om een positie te openen
- Gebruikt de ingebouwde margeberekening van MT5
- Houdt rekening met de hefboom en symboolspecificaties
- Retourneert het bedrag in de accountvaluta

**Belangrijkste gedrag:**

- Standaard een BUY-order als het type niet is opgegeven
- Gebruikt de huidige marktprijs (ASK voor BUY, BID voor SELL)
- Berekening: `margin = (volume × contract_size × price) / leverage`
- Omzeilt de Service-laag en roept Account rechtstreeks aan
- Retourneert de werkelijke margevereiste van MT5

**Formule:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Onder de motorkap

```
MT5Sugar.calculate_required_margin()
    ↓ roept aan
MT5Service.get_symbol_tick(symbol)
    ↓ maakt OrderCalcMarginRequest
    ↓ roept aan
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5-terminal berekent de marge
    ↓ retourneert result.margin
```

**Aanroepketen:**

1. Sugar roept Service.get_symbol_tick() aan voor de huidige prijs
2. Sugar bepaalt de prijs op basis van order_type (ASK voor BUY, BID voor SELL)
3. Sugar maakt OrderCalcMarginRequest met symbol, type, volume, price
4. Sugar haalt de Account-instantie op uit Service
5. Sugar roept Account.order_calc_margin() rechtstreeks aan
6. Account verstuurt een gRPC-margeberekeningsverzoek
7. De terminal berekent de exacte margevereiste
8. Retourneert de margewaarde als float

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Wanneer te gebruiken

**Gebruik `calculate_required_margin()` wanneer:**

- Je controleert of er voldoende marge is vóór het handelen
- Je de maximaal haalbare positiegrootte berekent
- Voor risicobeheerberekeningen
- Voor validatie vóór de trade
- Voor het bewaken van het margeniveau

**Gebruik het niet wanneer:**

- Je geen exacte marge nodig hebt (gebruik een schatting)
- Je de geschatte marge al kent
- Je niet door marge beperkt wordt
- Prestaties kritiek zijn

---

## 🔗 Voorbeelden

### Voorbeeld 1: marge controleren vóór het handelen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Bereken de vereiste marge
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Haal de beschikbare marge op
    free_margin = await sugar.get_free_margin()

    print(f"Vereiste marge: ${margin_needed:.2f}")
    print(f"Beschikbare marge: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Voldoende marge - positie openen")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order geopend: {ticket}")
    else:
        print("Onvoldoende marge")
        shortage = margin_needed - free_margin
        print(f"Tekort: ${shortage:.2f}")

# Uitvoer:
# Vereiste marge: $1084.32
# Beschikbare marge: $5000.00
# Voldoende marge - positie openen
# Order geopend: 123456789
```

### Voorbeeld 2: het maximaal haalbare volume berekenen

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Haal de beschikbare marge op
    free_margin = await sugar.get_free_margin()

    print(f"Beschikbare marge: ${free_margin:.2f}")

    # Binaire zoekactie naar het maximale volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Rond af naar de symboolstap
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maximaal haalbaar volume: {best_volume} lots")
    print(f"Vereiste marge: ${margin_for_best:.2f}")

# Uitvoer:
# Beschikbare marge: $5000.00
# Maximaal haalbaar volume: 4.61 lots
# Vereiste marge: $4998.23
```

### Voorbeeld 3: marge voor verschillende symbolen vergelijken

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Vereiste marge voor {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Haal de beschikbare marge op
    free_margin = await sugar.get_free_margin()
    print(f"\nBeschikbare marge: ${free_margin:.2f}")

    # Vind het goedkoopste symbool
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nGoedkoopst om te verhandelen: {cheapest} (${margins[cheapest]:.2f})")

# Uitvoer:
# Vereiste marge voor 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Beschikbare marge: $5000.00
#
# Goedkoopst om te verhandelen: EURUSD ($1084.32)
```

---

## Veelgemaakte fouten

**Fout 1: geen rekening houden met bestaande posities**
```python
# FOUT: vrije marge houdt al rekening met open posities
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Dit is correct - free_margin is al verlaagd door open posities
if margin_needed <= free_margin:
    # Veilig om te openen
```

**Fout 2: een oude margeberekening gebruiken**
```python
# FOUT: de prijs verandert, de marge verandert
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# De margeberekening is nu verouderd
if margin <= free_margin:  # Oude margewaarde
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Oplossing:** bereken direct vóór het handelen
```python
# Bereken verse marge vlak vóór de trade
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Voer direct uit
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Fout 3: de order_type-parameter negeren**
```python
# In de meeste gevallen is de BUY/SELL-marge gelijk
# Maar sommige symbolen kunnen richtingsafhankelijke margeverschillen hebben

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Standaard BUY
```

**Oplossing:** geef het ordertype op indien nodig
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Voor BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Voor SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Pro-tips

**Tip 1: hulpfunctie om marge te controleren**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Controleer of er voldoende marge is voor een positie."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Onvoldoende marge: nodig ${margin_needed:.2f}, "
            f"beschikbaar ${free_margin:.2f}, tekort ${shortage:.2f}"
        )

    return True

# Gebruik
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Kan niet openen: {e}")
```

**Tip 2: het margeniveau na een trade berekenen**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Toon hoe het margeniveau na een trade zou veranderen."""
    # Huidige staat
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Bereken de extra benodigde marge
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Gesimuleerde staat na de trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Huidige staat:")
    print(f"  Marge: ${margin:.2f}")
    print(f"  Vrije marge: ${free_margin:.2f}")
    print(f"  Margeniveau: {margin_level:.2f}%")

    print(f"\nNa het openen van {volume} lots {symbol}:")
    print(f"  Marge: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Vrije marge: ${new_free_margin:.2f}")
    print(f"  Margeniveau: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nWAARSCHUWING: het margeniveau zou onder 100% zakken!")

# Gebruik
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tip 3: het optimale volume voor een gewenst margeniveau vinden**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Bereken het volume dat het gewenste margeniveau behoudt."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Bereken de maximaal toegestane extra marge
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Al onder het gewenste margeniveau")
        return 0.0

    # Binaire zoekactie naar het volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Rond af naar de symboolstap
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Gebruik
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Veilig volume om een margeniveau van 200% te behouden: {volume} lots")
```

---

## 📚 Zie ook

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Beschikbare marge ophalen
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Margeniveaupercentage ophalen
- [can_open_position](can_open_position.md) - Valideren of een positie kan worden geopend
- [calculate_position_size](calculate_position_size.md) - Positiegrootte berekenen op basis van risico
