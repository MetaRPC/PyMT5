# Beregn krævet margin (`calculate_required_margin`)

> **Sugar-metode:** Beregner den margin, der kræves for at åbne en position med angivne parametre.

**API-information:**

* **Metode:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Returnerer:** Krævet margin i kontovaluta (float)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |
| `volume` | `float` | Ja | - | Positionsvolumen i lots |
| `order_type` | `Optional[int]` | Nej | `None` | Order type-enum (standard er BUY) |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Krævet margin i kontovaluta (f.eks. USD) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Beregner den margin, der er nødvendig for at åbne en position
- Bruger MT5's indbyggede marginberegning
- Tager højde for gearing og symbolspecifikationer
- Returnerer beløbet i kontovaluta

**Vigtige adfærdstræk:**

- Standard er en BUY-ordre, hvis typen ikke er angivet
- Bruger den aktuelle markedspris (ASK for BUY, BID for SELL)
- Beregning: `margin = (volume × contract_size × price) / leverage`
- Omgår Service-laget, kalder Account direkte
- Returnerer det faktiske margin-krav fra MT5

**Formel:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Under motorhjelmen

```
MT5Sugar.calculate_required_margin()
    ↓ kalder
MT5Service.get_symbol_tick(symbol)
    ↓ opretter OrderCalcMarginRequest
    ↓ kalder
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5-terminalen beregner margin
    ↓ returnerer result.margin
```

**Kaldekæde:**

1. Sugar kalder Service.get_symbol_tick() for den aktuelle pris
2. Sugar bestemmer prisen ud fra order_type (ASK for BUY, BID for SELL)
3. Sugar opretter OrderCalcMarginRequest med symbol, type, volume, price
4. Sugar henter Account-instansen fra Service
5. Sugar kalder Account.order_calc_margin() direkte
6. Account sender en gRPC-anmodning om marginberegning
7. Terminalen beregner det nøjagtige margin-krav
8. Returnerer margin-værdien som float

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Hvornår skal den bruges

**Brug `calculate_required_margin()`, når:**

- Du tjekker, om der er tilstrækkelig margin før handel
- Du beregner den maksimale position, du har råd til
- Du laver risikostyringsberegninger
- Du validerer før handel
- Du overvåger margin level

**Brug den ikke, når:**

- Du ikke har brug for den nøjagtige margin (brug et estimat)
- Du allerede kender den omtrentlige margin
- Du ikke er margin-begrænset
- Ydelsen er kritisk

---

## 🔗 Eksempler

### Eksempel 1: Tjek margin før handel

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

    # Beregn krævet margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Hent tilgængelig margin
    free_margin = await sugar.get_free_margin()

    print(f"Krævet margin: ${margin_needed:.2f}")
    print(f"Tilgængelig margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Tilstrækkelig margin - åbner position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordre åbnet: {ticket}")
    else:
        print("Utilstrækkelig margin")
        shortage = margin_needed - free_margin
        print(f"Mangler: ${shortage:.2f}")

# Output:
# Krævet margin: $1084.32
# Tilgængelig margin: $5000.00
# Tilstrækkelig margin - åbner position
# Ordre åbnet: 123456789
```

### Eksempel 2: Beregn den maksimale volumen, du har råd til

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

    # Hent tilgængelig margin
    free_margin = await sugar.get_free_margin()

    print(f"Tilgængelig margin: ${free_margin:.2f}")

    # Binær søgning efter den maksimale volumen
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

    # Rund til symbolets step
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maksimal volumen, du har råd til: {best_volume} lots")
    print(f"Krævet margin: ${margin_for_best:.2f}")

# Output:
# Tilgængelig margin: $5000.00
# Maksimal volumen, du har råd til: 4.61 lots
# Krævet margin: $4998.23
```

### Eksempel 3: Sammenlign margin for forskellige symboler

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

    print(f"Krævet margin for {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Hent tilgængelig margin
    free_margin = await sugar.get_free_margin()
    print(f"\nTilgængelig margin: ${free_margin:.2f}")

    # Find det billigste symbol
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nBilligst at handle: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Krævet margin for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Tilgængelig margin: $5000.00
#
# Billigst at handle: EURUSD ($1084.32)
```

---

## Almindelige faldgruber

**Faldgrube 1: Ikke at tage højde for eksisterende positioner**
```python
# FEJL: Fri margin tager allerede højde for åbne positioner
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Dette er korrekt - free_margin er allerede reduceret af åbne positioner
if margin_needed <= free_margin:
    # Sikkert at åbne
```

**Faldgrube 2: At bruge en gammel marginberegning**
```python
# FEJL: Prisen ændrer sig, marginen ændrer sig
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Marginberegningen er nu forældet
if margin <= free_margin:  # Gammel margin-værdi
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Løsning:** Beregn umiddelbart før handel
```python
# Beregn en frisk margin lige før handlen
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Udfør med det samme
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Faldgrube 3: At ignorere order_type-parameteren**
```python
# I de fleste tilfælde er BUY/SELL-marginen den samme
# Men nogle symboler kan have retningsbestemte marginforskelle

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Standard er BUY
```

**Løsning:** Angiv order type, hvis nødvendigt
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# For BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# For SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Pro Tips

**Tip 1: Margin-tjek-hjælper**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Tjek, om der er tilstrækkelig margin til en position."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Utilstrækkelig margin: skal bruge ${margin_needed:.2f}, "
            f"har ${free_margin:.2f}, mangler ${shortage:.2f}"
        )

    return True

# Brug
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Kan ikke åbne: {e}")
```

**Tip 2: Beregn margin level efter handel**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Vis, hvordan margin level ville ændre sig efter en handel."""
    # Aktuel tilstand
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Beregn den ekstra margin, der er nødvendig
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simuleret tilstand efter handel
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Aktuel tilstand:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Fri margin: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nEfter åbning af {volume} lots af {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Fri margin: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nADVARSEL: Margin level ville falde under 100%!")

# Brug
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tip 3: Find den optimale volumen for et mål-margin level**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Beregn den volumen, der opretholder et mål-margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Beregn den maksimale ekstra margin, der er tilladt
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Allerede under mål-margin level")
        return 0.0

    # Binær søgning efter volumen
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

    # Rund til symbolets step
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Brug
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Sikker volumen til at opretholde 200% margin level: {volume} lots")
```

---

## 📚 Se også

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Hent tilgængelig margin
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Hent margin level i procent
- [can_open_position](can_open_position.md) - Valider, om en position kan åbnes
- [calculate_position_size](calculate_position_size.md) - Beregn positionsstørrelse ud fra risiko
