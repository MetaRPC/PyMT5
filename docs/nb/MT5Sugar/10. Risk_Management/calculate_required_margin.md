# Beregn påkrevd margin (`calculate_required_margin`)

> **Sugar-metode:** beregner margin som trengs for å åpne en posisjon med angitte parametere.

**API-informasjon:**

* **Metode:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Returverdi:** påkrevd margin i kontovaluta (float)
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |
| `volume` | `float` | Ja | - | Posisjonsvolum i lot |
| `order_type` | `Optional[int]` | Nei | `None` | Ordretype-enum (standard er BUY) |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Påkrevd margin i kontovaluta (f.eks. USD) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Beregner margin som trengs for å åpne posisjon
- Bruker MT5s innebygde marginberegning
- Tar hensyn til leverage og symbolspesifikasjoner
- Returnerer beløpet i kontovaluta

**Viktig oppførsel:**

- Bruker BUY-ordre som standard hvis type ikke er angitt
- Bruker gjeldende markedspris (ASK for BUY, BID for SELL)
- Beregning: `margin = (volume × contract_size × price) / leverage`
- Hopper over Service-laget og kaller Account direkte
- Returnerer faktisk marginkrav fra MT5

**Formel:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Under panseret

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**Kallkjede:**

1. Sugar kaller Service.get_symbol_tick() for gjeldende pris
2. Sugar bestemmer pris ut fra order_type (ASK for BUY, BID for SELL)
3. Sugar lager OrderCalcMarginRequest med symbol, type, volum og pris
4. Sugar henter Account-instansen fra Service
5. Sugar kaller Account.order_calc_margin() direkte
6. Account sender en gRPC-forespørsel om marginberegning
7. Terminalen beregner nøyaktig marginkrav
8. Returnerer marginverdien som float

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Når du bruker den

**Bruk `calculate_required_margin()` når:**

- du sjekker om du har nok margin før handel
- du beregner største posisjonsstørrelse du har råd til
- du gjør beregninger for risikostyring
- du validerer før handel
- du overvåker marginnivå

**Ikke bruk den når:**

- du ikke trenger nøyaktig margin (bruk et anslag)
- du allerede kjenner omtrentlig margin
- du ikke er begrenset av margin
- ytelse er kritisk

---

## 🔗 Eksempler

### Eksempel 1: sjekk margin før handel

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

    # Beregn påkrevd margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Hent tilgjengelig margin
    free_margin = await sugar.get_free_margin()

    print(f"Påkrevd margin: ${margin_needed:.2f}")
    print(f"Tilgjengelig margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Nok margin - åpner posisjon")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordre åpnet: {ticket}")
    else:
        print("Utilstrekkelig margin")
        shortage = margin_needed - free_margin
        print(f"Mangler: ${shortage:.2f}")

# Utdata:
# Påkrevd margin: $1084.32
# Tilgjengelig margin: $5000.00
# Nok margin - åpner posisjon
# Ordre åpnet: 123456789
```

### Eksempel 2: beregn største volum du har råd til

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

    # Hent tilgjengelig margin
    free_margin = await sugar.get_free_margin()

    print(f"Tilgjengelig margin: ${free_margin:.2f}")

    # Binærsøk etter største volum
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

    # Avrund til symbolets steg
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Største volum du har råd til: {best_volume} lot")
    print(f"Påkrevd margin: ${margin_for_best:.2f}")

# Utdata:
# Tilgjengelig margin: $5000.00
# Største volum du har råd til: 4.61 lot
# Påkrevd margin: $4998.23
```

### Eksempel 3: sammenlign margin for ulike symboler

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

    print(f"Påkrevd margin for {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Hent tilgjengelig margin
    free_margin = await sugar.get_free_margin()
    print(f"\nTilgjengelig margin: ${free_margin:.2f}")

    # Finn billigste symbol
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nBilligst å handle: {cheapest} (${margins[cheapest]:.2f})")

# Utdata:
# Påkrevd margin for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Tilgjengelig margin: $5000.00
#
# Billigst å handle: EURUSD ($1084.32)
```

---

## Vanlige feil

**Feil 1: ikke ta hensyn til eksisterende posisjoner**
```python
# FEIL: Fri margin tar allerede hensyn til åpne posisjoner
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Dette er riktig - free_margin er allerede redusert av åpne posisjoner
if margin_needed <= free_margin:
    # Trygt å åpne
```

**Feil 2: bruke gammel marginberegning**
```python
# FEIL: Prisen endrer seg, margin endrer seg
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Marginberegningen er utdatert nå
if margin <= free_margin:  # Gammel marginverdi
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Løsning:** beregn rett før handel
```python
# Beregn fersk margin rett før handelen
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Utfør umiddelbart
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Feil 3: ignorere order_type-parameteren**
```python
# I de fleste tilfeller er BUY/SELL-margin den samme
# Men noen symboler kan ha retningsavhengige marginforskjeller

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Standard er BUY
```

**Løsning:** angi ordretype ved behov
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

## Tips

**Tips 1: hjelpefunksjon for marginsjekk**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Sjekk om det er nok margin for posisjonen."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Utilstrekkelig margin: trenger ${margin_needed:.2f}, "
            f"har ${free_margin:.2f}, mangler ${shortage:.2f}"
        )

    return True

# Bruk
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Kan ikke åpne: {e}")
```

**Tips 2: beregn marginnivå etter handel**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Vis hvordan marginnivået ville endret seg etter handel."""
    # Gjeldende tilstand
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Beregn ekstra margin som trengs
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simulert tilstand etter handel
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Gjeldende tilstand:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Fri margin: ${free_margin:.2f}")
    print(f"  Marginnivå: {margin_level:.2f}%")

    print(f"\nEtter å ha åpnet {volume} lot av {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Fri margin: ${new_free_margin:.2f}")
    print(f"  Marginnivå: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nADVARSEL: Marginnivået ville falt under 100 %!")

# Bruk
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tips 3: finn optimalt volum for mål-marginnivå**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Beregn volum som holder mål-marginnivået."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Beregn største tillatte ekstra margin
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Allerede under mål-marginnivået")
        return 0.0

    # Binærsøk etter volum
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

    # Avrund til symbolets steg
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Bruk
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Trygt volum for å holde 200 % marginnivå: {volume} lot")
```

---

## 📚 Se også

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) — hent tilgjengelig margin
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) — hent marginnivå i prosent
- [can_open_position](can_open_position.md) — valider om posisjonen kan åpnes
- [calculate_position_size](calculate_position_size.md) — beregn posisjonsstørrelse ut fra risiko
