# Hent minimum stop-niveau (`get_min_stop_level`)

> **Sugar-metode:** Returnerer den mindst tilladte afstand for Stop Loss og Take Profit i points.

**API-information:**

* **Metode:** `sugar.get_min_stop_level(symbol)`
* **Returnerer:** Minimum stop-niveau i points (heltal)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Minimum stop-niveau i points (0 betyder ingen begrænsning) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter den mindst tilladte afstand mellem kurs og SL/TP
- Returnerer værdien i points (ikke pips)
- Bruges til at validere placering af SL/TP
- Broker-defineret begrænsning

**Vigtige adfærdstræk:**

- Returnerer 0, hvis der ikke er nogen minimumsbegrænsning
- Værdien er i points (EURUSD: 1 point = 0.00001)
- Samme minimum gælder for både SL og TP
- Måles fra den aktuelle kurs, ikke åbningskursen
- Overtrædelse af dette medfører, at handlen afvises

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_min_stop_level()
    ↓ kalder
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ kalder
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5-terminal
    ↓ returnerer minimum stop-niveau
```

**Kaldkæde:**

1. Sugar kalder Service.get_symbol_integer() med egenskaben SYMBOL_TRADE_STOPS_LEVEL
2. Service videresender til Account.symbol_info_integer()
3. Account sender en gRPC-anmodning med property-enum
4. Terminalen henter minimum stop-niveau for symbolet
5. Returnerer en heltalsværdi i points

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Hvornår skal den bruges

**Brug `get_min_stop_level()`, når du:**

- Validerer SL/TP før placering af en ordre
- Beregner sikre SL/TP-afstande
- Bygger logik til ordrevalidering
- Forebygger fejl i automatiseret handel
- Justerer SL/TP til brokerens krav

**Brug den ikke, når:**

- Brokeren ikke har nogen begrænsninger (returnerer alligevel 0)
- Du allerede kender minimumsniveauet
- Du ikke bruger SL/TP i ordrer
- Du kun laver markedsordrer uden SL/TP

---

## 🔗 Eksempler

### Eksempel 1: Tjek minimum stop-niveau

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Hent minimum stop-niveau
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Ingen begrænsning for minimum stop-niveau")
    else:
        print(f"{symbol}: Minimum stop-niveau = {min_level} points")

        # Hent symbolinformation for at omregne points til kurs
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimum SL/TP-afstand: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop-niveau = 20 points
# Minimum SL/TP-afstand: 0.00020
```

### Eksempel 2: Validér SL/TP før ordre

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Hent aktuel kurs og minimumsniveau
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Ønsket SL 10 points fra kursen
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validér
    if min_level > 0 and desired_sl_points < min_level:
        print(f"FEJL: SL for tæt på kursen")
        print(f"Ønsket: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Justér til minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Justeret SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL-validering bestået")

        # Sikkert at placere ordren
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# FEJL: SL for tæt på kursen
# Ønsket: 10 points
# Minimum: 20 points
# Justeret SL: 1.08412
```

### Eksempel 3: Sikker SL/TP-beregner

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Hent kravene
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Brugeren ønsker 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Tjek mod minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Justeret fra {desired_pips} til {actual_points/10} pips (brokerens minimum)")

    # Beregn SL/TP for BUY-ordre
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Indgang: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Placér ordren
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Ordre placeret: {ticket}")
```

---

## Almindelige faldgruber

**Faldgrube 1: At forveksle points og pips**
```python
# FEJL: min_level er i points, ikke pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Returnerer 20 (points), ikke 2 (pips)

# Sætter SL 20 pips væk i stedet for 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # FORKERT! For langt væk
```

**Løsning:** Brug points direkte
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Korrekt: min_level er allerede i points
sl = bid - (min_level * info.point)
```

**Faldgrube 2: Ikke at tjekke for nul**
```python
# Antager, at der altid findes et minimum
min_level = await sugar.get_min_stop_level("EURUSD")

# Hvis den returnerer 0, kræves der intet minimum
# Din valideringslogik kan fejle
if desired_points < min_level:  # Altid False, hvis min_level=0
    print("For tæt på")
```

**Løsning:** Tjek eksplicit for nul
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"For tæt på, minimum er {min_level} points")
```

**Faldgrube 3: At bruge åbningskursen i stedet for den aktuelle kurs**
```python
# FEJL: Minimum regnes fra den AKTUELLE kurs, ikke åbningskursen
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Hvis den aktuelle kurs er flyttet sig, kan denne SL overtræde minimum
```

**Løsning:** Brug altid den aktuelle markedskurs
```python
# For BUY-position (tjek mod BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# For SELL-position (tjek mod ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Professionelle tips

**Tip 1: Hjælpemetode til SL/TP-validering**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validér, at SL/TP opfylder kravet om minimumsafstand."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Ingen begrænsning

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Tjek SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL for tæt på: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Tjek TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP for tæt på: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Brug
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tip 2: Auto-justering til minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Sørg for, at SL/TP opfylder minimumskravet."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Brug den største af ønsket eller minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Justeret fra {desired_points} til {actual_points} points (brokerens minimum)")

    return actual_points

# Brug
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tip 3: Hjælpemetode til at omregne points til kurs**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Beregn SL/TP-kurser og sikr minimumsafstand."""
    # Hent minimum og justér
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Brug
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Indgang: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) - Hent symbolparametre inklusive point-værdi
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Åbn BUY med SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificér SL/TP på en position
