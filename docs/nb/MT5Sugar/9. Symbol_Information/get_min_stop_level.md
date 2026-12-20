# Hent minste stoppnivå (`get_min_stop_level`)

> **Sugar-metode:** returnerer minste tillatte avstand for Stop Loss og Take Profit i punkter.

**API-informasjon:**

* **Metode:** `sugar.get_min_stop_level(symbol)`
* **Returverdi:** minste stoppnivå i punkter (heltall)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Minste stoppnivå i punkter (0 betyr ingen begrensning) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter minste tillatte avstand mellom pris og SL/TP
- Returnerer verdien i punkter (ikke pip)
- Brukes til å validere plassering av SL/TP
- Begrensning satt av broker

**Viktig oppførsel:**

- Returnerer 0 hvis det ikke finnes minstebegrensning
- Verdien er i punkter (EURUSD: 1 punkt = 0.00001)
- Samme minimum gjelder både SL og TP
- Måles fra gjeldende pris, ikke åpningspris
- Brudd på dette fører til at handelen avvises

---

## ⚡ Under panseret

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**Kallkjede:**

1. Sugar kaller Service.get_symbol_integer() med egenskapen SYMBOL_TRADE_STOPS_LEVEL
2. Service sender videre til Account.symbol_info_integer()
3. Account sender en gRPC-forespørsel med egenskaps-enum
4. Terminalen henter minste stoppnivå for symbolet
5. Returnerer heltallsverdi i punkter

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Når du bruker den

**Bruk `get_min_stop_level()` når:**

- du validerer SL/TP før ordren legges inn
- du beregner trygge SL/TP-avstander
- du bygger valideringslogikk for ordre
- du vil unngå feil i automatisert handel
- du tilpasser SL/TP til brokerens krav

**Ikke bruk den når:**

- broker ikke har begrensninger (returnerer 0 uansett)
- du allerede kjenner minstenivået
- du ikke bruker SL/TP i ordrene
- du bare legger inn markedsordre uten SL/TP

---

## 🔗 Eksempler

### Eksempel 1: sjekk minste stoppnivå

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

    # Hent minste stoppnivå
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Ingen begrensning på minste stoppnivå")
    else:
        print(f"{symbol}: Minste stoppnivå = {min_level} punkter")

        # Hent symbolinfo for å konvertere punkter til pris
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minste SL/TP-avstand: {min_distance:.{info.digits}f}")

# Utdata:
# EURUSD: Minste stoppnivå = 20 punkter
# Minste SL/TP-avstand: 0.00020
```

### Eksempel 2: valider SL/TP før ordre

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

    # Hent gjeldende pris og minstenivå
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Ønsket SL 10 punkter fra prisen
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Valider
    if min_level > 0 and desired_sl_points < min_level:
        print(f"FEIL: SL er for nær prisen")
        print(f"Ønsket: {desired_sl_points} punkter")
        print(f"Minimum: {min_level} punkter")

        # Juster til minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Justert SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL-validering godkjent")

        # Trygt å legge inn ordre
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Utdata:
# FEIL: SL er for nær prisen
# Ønsket: 10 punkter
# Minimum: 20 punkter
# Justert SL: 1.08412
```

### Eksempel 3: trygg SL/TP-kalkulator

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

    # Hent krav
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Brukeren vil ha 50 pip SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 punkter

    # Sjekk mot minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Justert fra {desired_pips} til {actual_points/10} pip (brokerens minimum)")

    # Beregn SL/TP for BUY-ordre
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Inngang: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} punkter)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} punkter)")

    # Legg inn ordre
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Ordre lagt inn: {ticket}")
```

---

## Vanlige feil

**Feil 1: forveksle punkter og pip**
```python
# FEIL: min_level er i punkter, ikke pip
min_level = await sugar.get_min_stop_level("EURUSD")
# Returnerer 20 (punkter), ikke 2 (pip)

# Setter SL 20 pip unna i stedet for 20 punkter
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # FEIL! For langt unna
```

**Løsning:** bruk punkter direkte
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Riktig: min_level er allerede i punkter
sl = bid - (min_level * info.point)
```

**Feil 2: ikke sjekke for null**
```python
# Antar at minimum alltid finnes
min_level = await sugar.get_min_stop_level("EURUSD")

# Hvis den returnerer 0, kreves ikke noe minimum
# Valideringslogikken din kan feile
if desired_points < min_level:  # Alltid False hvis min_level=0
    print("For nær")
```

**Løsning:** sjekk eksplisitt for null
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"For nær, minimum er {min_level} punkter")
```

**Feil 3: bruke åpningspris i stedet for gjeldende pris**
```python
# FEIL: Minimum måles fra GJELDENDE pris, ikke åpningspris
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Hvis gjeldende pris har flyttet seg, kan denne SL bryte minimum
```

**Løsning:** bruk alltid gjeldende markedspris
```python
# For BUY-posisjon (sjekk mot BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# For SELL-posisjon (sjekk mot ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Tips

**Tips 1: hjelpefunksjon for SL/TP-validering**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Valider at SL/TP oppfyller kravet om minsteavstand."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Ingen begrensning

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Sjekk SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL for nær: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Sjekk TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP for nær: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Bruk
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 punkter

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tips 2: juster automatisk til minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Sørg for at SL/TP oppfyller minimumskravet."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Bruk det største av ønsket og minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Justert fra {desired_points} til {actual_points} punkter (brokerens minimum)")

    return actual_points

# Bruk
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tips 3: hjelpefunksjon for å konvertere punkter til pris**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Beregn SL/TP-priser som sikrer minsteavstand."""
    # Hent minimum og juster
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

# Bruk
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Inngang: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) — hent symbolparametere inkludert punktverdi
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — åpne BUY med SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — endre SL/TP på posisjon
