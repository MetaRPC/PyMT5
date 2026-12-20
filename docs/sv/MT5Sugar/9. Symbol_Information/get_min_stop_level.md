# Hämta minsta stop-nivå (`get_min_stop_level`)

> **Sugar-metod:** Returnerar det minsta tillåtna avståndet för Stop Loss och Take Profit i points.

**API-information:**

* **Metod:** `sugar.get_min_stop_level(symbol)`
* **Returnerar:** Minsta stop-nivå i points (heltal)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Trading-symbol (t.ex. "EURUSD") |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Minsta stop-nivå i points (0 betyder ingen begränsning) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar det minsta tillåtna avståndet mellan pris och SL/TP
- Returnerar värdet i points (inte pips)
- Används för att validera placering av SL/TP
- Broker-definierad begränsning

**Viktiga beteenden:**

- Returnerar 0 om det inte finns någon minimibegränsning
- Värdet anges i points (EURUSD: 1 point = 0.00001)
- Samma minimum gäller för både SL och TP
- Mäts från aktuellt pris, inte från öppningspriset
- Att bryta mot detta leder till att ordern avvisas

---

## ⚡ Under huven

```
MT5Sugar.get_min_stop_level()
    ↓ anropar
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ anropar
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returnerar minsta stop-nivå
```

**Anropskedja:**

1. Sugar anropar Service.get_symbol_integer() med egenskapen SYMBOL_TRADE_STOPS_LEVEL
2. Service vidarebefordrar till Account.symbol_info_integer()
3. Account skickar en gRPC-begäran med property-enum
4. Terminalen hämtar minsta stop-nivå för symbolen
5. Returnerar ett heltalsvärde i points

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## När du ska använda den

**Använd `get_min_stop_level()` när du:**

- Validerar SL/TP innan du lägger en order
- Beräknar säkra avstånd för SL/TP
- Bygger logik för ordervalidering
- Förebygger fel i automatiserad trading
- Justerar SL/TP efter brokerns krav

**Undvik den när:**

- Brokern inte har några begränsningar (returnerar ändå 0)
- Du redan känner till miniminivån
- Du inte använder SL/TP i order
- Du bara lägger marknadsorder utan SL/TP

---

## 🔗 Exempel

### Exempel 1: Kontrollera minsta stop-nivå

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

    # Hämta minsta stop-nivå
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Ingen begränsning för minsta stop-nivå")
    else:
        print(f"{symbol}: Minsta stop-nivå = {min_level} points")

        # Hämta symbolinformation för att konvertera points till pris
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minsta SL/TP-avstånd: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minsta stop-nivå = 20 points
# Minsta SL/TP-avstånd: 0.00020
```

### Exempel 2: Validera SL/TP innan ordern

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

    # Hämta aktuellt pris och minsta nivå
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Önskad SL 10 points från priset
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validera
    if min_level > 0 and desired_sl_points < min_level:
        print(f"FEL: SL ligger för nära priset")
        print(f"Önskad: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Justera till minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Justerad SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL-valideringen godkändes")

        # Säkert att lägga ordern
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# FEL: SL ligger för nära priset
# Önskad: 10 points
# Minimum: 20 points
# Justerad SL: 1.08412
```

### Exempel 3: Beräkning av säker SL/TP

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

    # Hämta kraven
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Användaren vill ha 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Kontrollera mot minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Justerad från {desired_pips} till {actual_points/10} pips (brokerns minimum)")

    # Beräkna SL/TP för en BUY-order
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Lägg ordern
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order lagd: {ticket}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att blanda ihop points och pips**
```python
# FEL: min_level anges i points, inte pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Returnerar 20 (points), inte 2 (pips)

# Sätter SL 20 pips bort i stället för 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # FEL! För långt bort
```

**Lösning:** Använd points direkt
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Rätt: min_level anges redan i points
sl = bid - (min_level * info.point)
```

**Fallgrop 2: Att inte kontrollera för noll**
```python
# Antar att ett minimum alltid finns
min_level = await sugar.get_min_stop_level("EURUSD")

# Om den returnerar 0 krävs inget minimum
# Din valideringslogik kan då misslyckas
if desired_points < min_level:  # Alltid False om min_level=0
    print("För nära")
```

**Lösning:** Kontrollera för noll explicit
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"För nära, minimum är {min_level} points")
```

**Fallgrop 3: Att använda öppningspriset i stället för aktuellt pris**
```python
# FEL: Minimum mäts från AKTUELLT pris, inte öppningspriset
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Om priset har rört sig kan denna SL bryta mot minimum
```

**Lösning:** Använd alltid aktuellt marknadspris
```python
# För en BUY-position (kontrollera mot BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# För en SELL-position (kontrollera mot ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Proffstips

**Tips 1: Hjälpfunktion för validering av SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validera att SL/TP uppfyller kravet på minsta avstånd."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Ingen begränsning

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Kontrollera SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL för nära: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Kontrollera TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP för nära: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Användning
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tips 2: Justera automatiskt till minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Säkerställ att SL/TP uppfyller minimikravet."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Använd det större av önskat värde eller minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Justerad från {desired_points} till {actual_points} points (brokerns minimum)")

    return actual_points

# Användning
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tips 3: Hjälpfunktion för att konvertera points till pris**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Beräkna SL/TP-priser och säkerställ minsta avstånd."""
    # Hämta minimum och justera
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

# Användning
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Se även

- [get_symbol_info](get_symbol_info.md) - Hämta symbolparametrar inklusive point-värde
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Öppna BUY med SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ändra SL/TP på en position
