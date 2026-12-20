# Minimaal stop level ophalen (`get_min_stop_level`)

> **Sugar-methode:** retourneert de minimaal toegestane afstand voor Stop Loss en Take Profit in points.

**API-informatie:**

* **Methode:** `sugar.get_min_stop_level(symbol)`
* **Retourneert:** minimaal stop level in points (integer)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Minimaal stop level in points (0 betekent geen beperking) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt de minimaal toegestane afstand op tussen prijs en SL/TP
- Retourneert de waarde in points (niet pips)
- Wordt gebruikt om de plaatsing van SL/TP te valideren
- Door de broker gedefinieerde beperking

**Belangrijkste gedrag:**

- Retourneert 0 als er geen minimumbeperking is
- De waarde is in points (EURUSD: 1 point = 0.00001)
- Hetzelfde minimum geldt voor zowel SL als TP
- Gemeten vanaf de huidige prijs, niet de openingsprijs
- Overtreding hiervan leidt tot afwijzing van de trade

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_min_stop_level()
    ↓ roept aan
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ roept aan
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5-terminal
    ↓ retourneert het minimale stop level
```

**Aanroepketen:**

1. Sugar roept Service.get_symbol_integer() aan met de eigenschap SYMBOL_TRADE_STOPS_LEVEL
2. Service stuurt door naar Account.symbol_info_integer()
3. Account verstuurt een gRPC-verzoek met de eigenschap-enum
4. De terminal haalt het minimale stop level voor het symbool op
5. Retourneert een geheeltallige waarde in points

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Wanneer te gebruiken

**Gebruik `get_min_stop_level()` wanneer:**

- Je SL/TP valideert vóór het plaatsen van een order
- Je veilige SL/TP-afstanden berekent
- Je ordervalidatielogica bouwt
- Voor foutpreventie in geautomatiseerd handelen
- Je SL/TP aanpast aan de eisen van de broker

**Gebruik het niet wanneer:**

- De broker geen beperkingen heeft (retourneert toch 0)
- Je het minimale level al kent
- Je geen SL/TP in orders gebruikt
- Je alleen marktorders zonder SL/TP plaatst

---

## 🔗 Voorbeelden

### Voorbeeld 1: het minimale stop level controleren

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

    # Haal het minimale stop level op
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: geen minimale stop level-beperking")
    else:
        print(f"{symbol}: minimaal stop level = {min_level} points")

        # Haal de symboolinfo op om points naar prijs te converteren
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimale SL/TP-afstand: {min_distance:.{info.digits}f}")

# Uitvoer:
# EURUSD: minimaal stop level = 20 points
# Minimale SL/TP-afstand: 0.00020
```

### Voorbeeld 2: SL/TP valideren vóór een order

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

    # Haal de huidige prijs en het min-level op
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Gewenste SL 10 points van de prijs
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Valideer
    if min_level > 0 and desired_sl_points < min_level:
        print(f"FOUT: SL te dicht bij de prijs")
        print(f"Gewenst: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Pas aan naar het minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Aangepaste SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL-validatie geslaagd")

        # Veilig om de order te plaatsen
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Uitvoer:
# FOUT: SL te dicht bij de prijs
# Gewenst: 10 points
# Minimum: 20 points
# Aangepaste SL: 1.08412
```

### Voorbeeld 3: veilige SL/TP-calculator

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

    # Haal de vereisten op
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Gebruiker wil 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Controleer tegen het minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Aangepast van {desired_pips} naar {actual_points/10} pips (brokerminimum)")

    # Bereken SL/TP voor een BUY-order
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Instap: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Plaats de order
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order geplaatst: {ticket}")
```

---

## Veelgemaakte fouten

**Fout 1: points en pips verwarren**
```python
# FOUT: min_level is in points, niet pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Retourneert 20 (points), niet 2 (pips)

# SL 20 pips verwijderd instellen in plaats van 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # FOUT! Te ver
```

**Oplossing:** gebruik points rechtstreeks
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Correct: min_level is al in points
sl = bid - (min_level * info.point)
```

**Fout 2: niet op nul controleren**
```python
# Ervan uitgaan dat er altijd een minimum is
min_level = await sugar.get_min_stop_level("EURUSD")

# Als 0 wordt geretourneerd, is er geen minimum vereist
# Je validatielogica kan mislukken
if desired_points < min_level:  # Altijd False als min_level=0
    print("Te dichtbij")
```

**Oplossing:** controleer expliciet op nul
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Te dichtbij, minimum is {min_level} points")
```

**Fout 3: de openingsprijs gebruiken in plaats van de huidige prijs**
```python
# FOUT: het minimum geldt vanaf de HUIDIGE prijs, niet de openingsprijs
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Als de huidige prijs is bewogen, kan deze SL het minimum overtreden
```

**Oplossing:** gebruik altijd de huidige marktprijs
```python
# Voor een BUY-positie (controleer tegen BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Voor een SELL-positie (controleer tegen ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Pro-tips

**Tip 1: hulpfunctie voor SL/TP-validatie**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Valideer dat SL/TP voldoen aan de minimale afstandseis."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Geen beperking

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Controleer SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL te dichtbij: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Controleer TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP te dichtbij: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Gebruik
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tip 2: automatisch aanpassen naar het minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Zorg dat SL/TP voldoet aan het minimum."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Gebruik de grootste van gewenst of minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Aangepast van {desired_points} naar {actual_points} points (brokerminimum)")

    return actual_points

# Gebruik
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tip 3: hulpfunctie om points naar prijs te converteren**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Bereken SL/TP-prijzen met behoud van de minimale afstand."""
    # Haal het minimum op en pas aan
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

# Gebruik
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Instap: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Zie ook

- [get_symbol_info](get_symbol_info.md) - Symboolparameters inclusief de point-waarde ophalen
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - BUY openen met SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP van een positie wijzigen
