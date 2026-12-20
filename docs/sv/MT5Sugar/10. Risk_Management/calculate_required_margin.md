# Beräkna nödvändig marginal (`calculate_required_margin`)

> **Sugar-metod:** Beräknar marginalen som krävs för att öppna en position med angivna parametrar.

**API-information:**

* **Metod:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Returnerar:** Nödvändig marginal i kontovalutan (float)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (t.ex. "EURUSD") |
| `volume` | `float` | Ja | - | Positionsvolym i lots |
| `order_type` | `Optional[int]` | Nej | `None` | Enum för ordertyp (standard är BUY) |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `float` | Nödvändig marginal i kontovalutan (t.ex. USD) |

---

## 🏛️ Grundläggande

**Vad den gör:**

- Beräknar marginalen som behövs för att öppna en position
- Använder MT5:s inbyggda marginalberäkning
- Tar hänsyn till hävstång och symbolspecifikationer
- Returnerar beloppet i kontovalutan

**Viktiga beteenden:**

- Standardvärde är en BUY-order om typ inte anges
- Använder aktuellt marknadspris (ASK för BUY, BID för SELL)
- Beräkning: `margin = (volume × contract_size × price) / leverage`
- Går förbi Service-lagret och anropar Account direkt
- Returnerar det faktiska marginalkravet från MT5

**Formel:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Bakom kulisserna

```
MT5Sugar.calculate_required_margin()
    ↓ anropar
MT5Service.get_symbol_tick(symbol)
    ↓ skapar OrderCalcMarginRequest
    ↓ anropar
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5-terminalen beräknar marginalen
    ↓ returnerar result.margin
```

**Anropskedja:**

1. Sugar anropar Service.get_symbol_tick() för aktuellt pris
2. Sugar bestämmer priset baserat på order_type (ASK för BUY, BID för SELL)
3. Sugar skapar OrderCalcMarginRequest med symbol, type, volume, price
4. Sugar hämtar Account-instansen från Service
5. Sugar anropar Account.order_calc_margin() direkt
6. Account skickar gRPC-begäran om marginalberäkning
7. Terminalen beräknar det exakta marginalkravet
8. Returnerar marginalvärdet som float

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## När du ska använda den

**Använd `calculate_required_margin()` när:**

- Du kontrollerar om det finns tillräcklig marginal före handel
- Du beräknar största möjliga positionsstorlek
- Du gör riskhanteringsberäkningar
- Du validerar före handel
- Du övervakar marginalnivån

**Använd den inte när:**

- Du inte behöver exakt marginal (använd en uppskattning)
- Du redan känner till ungefärlig marginal
- Du inte är marginalbegränsad
- Prestanda är avgörande

---

## 🔗 Exempel

### Exempel 1: Kontrollera marginal före handel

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

    # Beräkna nödvändig marginal
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Hämta tillgänglig marginal
    free_margin = await sugar.get_free_margin()

    print(f"Nödvändig marginal: ${margin_needed:.2f}")
    print(f"Tillgänglig marginal: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Tillräcklig marginal - öppnar position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order öppnad: {ticket}")
    else:
        print("Otillräcklig marginal")
        shortage = margin_needed - free_margin
        print(f"Saknas: ${shortage:.2f}")

# Output:
# Nödvändig marginal: $1084.32
# Tillgänglig marginal: $5000.00
# Tillräcklig marginal - öppnar position
# Order öppnad: 123456789
```

### Exempel 2: Beräkna största volym du har råd med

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

    # Hämta tillgänglig marginal
    free_margin = await sugar.get_free_margin()

    print(f"Tillgänglig marginal: ${free_margin:.2f}")

    # Binärsökning efter största volym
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

    # Avrunda till symbolens steg
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Största volym du har råd med: {best_volume} lots")
    print(f"Nödvändig marginal: ${margin_for_best:.2f}")

# Output:
# Tillgänglig marginal: $5000.00
# Största volym du har råd med: 4.61 lots
# Nödvändig marginal: $4998.23
```

### Exempel 3: Jämför marginal för olika symboler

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

    print(f"Nödvändig marginal för {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Hämta tillgänglig marginal
    free_margin = await sugar.get_free_margin()
    print(f"\nTillgänglig marginal: ${free_margin:.2f}")

    # Hitta billigaste symbolen
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nBilligast att handla: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Nödvändig marginal för 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Tillgänglig marginal: $5000.00
#
# Billigast att handla: EURUSD ($1084.32)
```

---

## Vanliga fallgropar

**Fallgrop 1: Att inte ta hänsyn till befintliga positioner**
```python
# FEL: Fri marginal tar redan hänsyn till öppna positioner
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Detta är korrekt - free_margin är redan minskad av öppna positioner
if margin_needed <= free_margin:
    # Säkert att öppna
```

**Fallgrop 2: Att använda en gammal marginalberäkning**
```python
# FEL: Priset ändras, marginalen ändras
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Marginalberäkningen är nu inaktuell
if margin <= free_margin:  # Gammalt marginalvärde
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Lösning:** Beräkna omedelbart före handel
```python
# Beräkna ny marginal precis före affären
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Utför omedelbart
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Fallgrop 3: Att ignorera parametern order_type**
```python
# I de flesta fall är marginalen för BUY/SELL densamma
# Men vissa symboler kan ha riktningsberoende marginalskillnader

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Standard är BUY
```

**Lösning:** Ange ordertyp vid behov
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# För BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# För SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Proffstips

**Tips 1: Hjälpfunktion för marginalkontroll**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Kontrollera om det finns tillräcklig marginal för positionen."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Otillräcklig marginal: behöver ${margin_needed:.2f}, "
            f"har ${free_margin:.2f}, saknar ${shortage:.2f}"
        )

    return True

# Användning
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Kan inte öppna: {e}")
```

**Tips 2: Beräkna marginalnivån efter affären**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Visa hur marginalnivån skulle ändras efter affären."""
    # Aktuellt tillstånd
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Beräkna ytterligare marginal som behövs
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simulerat tillstånd efter affären
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Aktuellt tillstånd:")
    print(f"  Marginal: ${margin:.2f}")
    print(f"  Fri marginal: ${free_margin:.2f}")
    print(f"  Marginalnivå: {margin_level:.2f}%")

    print(f"\nEfter öppning av {volume} lots {symbol}:")
    print(f"  Marginal: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Fri marginal: ${new_free_margin:.2f}")
    print(f"  Marginalnivå: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nVARNING: Marginalnivån skulle sjunka under 100 %!")

# Användning
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tips 3: Hitta optimal volym för en mål-marginalnivå**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Beräkna en volym som upprätthåller mål-marginalnivån."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Beräkna den största ytterligare marginal som tillåts
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Redan under mål-marginalnivån")
        return 0.0

    # Binärsökning efter volym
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

    # Avrunda till symbolens steg
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Användning
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Säker volym för att upprätthålla 200 % marginalnivå: {volume} lots")
```

---

## 📚 Se även

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Hämta tillgänglig marginal
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Hämta marginalnivå i procent
- [can_open_position](can_open_position.md) - Validera om en position kan öppnas
- [calculate_position_size](calculate_position_size.md) - Beräkna positionsstorlek utifrån risk
