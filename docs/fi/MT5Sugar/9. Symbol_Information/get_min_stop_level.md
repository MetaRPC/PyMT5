# Hae stop-tason vähimmäisetäisyys (`get_min_stop_level`)

> **Sugar-metodi:** Palauttaa Stop Lossille ja Take Profitille sallitun vähimmäisetäisyyden points-yksiköissä.

**API-tiedot:**

* **Metodi:** `sugar.get_min_stop_level(symbol)`
* **Palauttaa:** Vähimmäis-stop-tason points-yksiköissä (kokonaisluku)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `int` | Vähimmäis-stop-taso points-yksiköissä (0 tarkoittaa ei rajoitusta) |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Hakee hinnan ja SL/TP:n välisen sallitun vähimmäisetäisyyden
- Palauttaa arvon points-yksiköissä (ei pips)
- Käytetään SL/TP:n sijoittelun validointiin
- Brokerin määrittämä rajoitus

**Keskeinen käyttäytyminen:**

- Palauttaa 0, jos vähimmäisrajoitusta ei ole
- Arvo on points-yksiköissä (EURUSD: 1 point = 0.00001)
- Sama vähimmäisarvo koskee sekä SL:ää että TP:tä
- Mitataan nykyisestä hinnasta, ei avaushinnasta
- Tämän rikkominen aiheuttaa kaupan hylkäämisen

---

## ⚡ Konepellin alla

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

**Kutsuketju:**

1. Sugar kutsuu Service.get_symbol_integer() -metodia SYMBOL_TRADE_STOPS_LEVEL-ominaisuudella
2. Service välittää kutsun Account.symbol_info_integer() -metodille
3. Account lähettää gRPC-pyynnön ominaisuus-enumin kanssa
4. Terminal hakee symbolin vähimmäis-stop-tason
5. Palauttaa kokonaislukuarvon points-yksiköissä

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Milloin käyttää

**Käytä `get_min_stop_level()` -metodia, kun:**

- Validoit SL/TP:tä ennen toimeksiannon sijoittamista
- Lasket turvallisia SL/TP-etäisyyksiä
- Rakennat toimeksiantojen validointilogiikkaa
- Estät virheitä automatisoidussa kaupankäynnissä
- Säädät SL/TP:tä brokerin vaatimuksiin

**Älä käytä, kun:**

- Brokerilla ei ole rajoituksia (palauttaa joka tapauksessa 0)
- Tiedät jo vähimmäistason
- Et käytä SL/TP:tä toimeksiannoissa
- Teet vain MARKET-toimeksiantoja ilman SL/TP:tä

---

## 🔗 Esimerkit

### Esimerkki 1: Tarkista vähimmäis-stop-taso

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

    # Hae vähimmäis-stop-taso
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Ei vähimmäis-stop-tason rajoitusta")
    else:
        print(f"{symbol}: Vähimmäis-stop-taso = {min_level} points")

        # Hae symbolin tiedot points-arvon muuntamiseksi hinnaksi
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"SL/TP:n vähimmäisetäisyys: {min_distance:.{info.digits}f}")

# Tuloste:
# EURUSD: Vähimmäis-stop-taso = 20 points
# SL/TP:n vähimmäisetäisyys: 0.00020
```

### Esimerkki 2: Validoi SL/TP ennen toimeksiantoa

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

    # Hae nykyinen hinta ja vähimmäistaso
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Haluttu SL 10 points hinnasta
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validoi
    if min_level > 0 and desired_sl_points < min_level:
        print(f"VIRHE: SL liian lähellä hintaa")
        print(f"Haluttu: {desired_sl_points} points")
        print(f"Vähimmäisarvo: {min_level} points")

        # Säädä vähimmäisarvoon
        adjusted_sl = bid - (min_level * info.point)
        print(f"Säädetty SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL-validointi läpäisty")

        # Turvallista sijoittaa toimeksianto
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Tuloste:
# VIRHE: SL liian lähellä hintaa
# Haluttu: 10 points
# Vähimmäisarvo: 20 points
# Säädetty SL: 1.08412
```

### Esimerkki 3: Turvallinen SL/TP-laskuri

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

    # Hae vaatimukset
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Käyttäjä haluaa 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Tarkista vähimmäisarvoa vasten
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Säädetty {desired_pips} pipsistä arvoon {actual_points/10} pips (brokerin vähimmäisarvo)")

    # Laske SL/TP BUY-toimeksiannolle
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Sijoita toimeksianto
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Toimeksianto sijoitettu: {ticket}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Points ja pips menevät sekaisin**
```python
# VIRHE: min_level on points-yksiköissä, ei pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Palauttaa 20 (points), ei 2 (pips)

# SL asetetaan 20 pipsin päähän 20 pointsin sijaan
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # VÄÄRIN! Liian kaukana
```

**Ratkaisu:** Käytä points-arvoa suoraan
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Oikein: min_level on jo points-yksiköissä
sl = bid - (min_level * info.point)
```

**Sudenkuoppa 2: Nollan tarkistamatta jättäminen**
```python
# Oletetaan, että vähimmäisarvo on aina olemassa
min_level = await sugar.get_min_stop_level("EURUSD")

# Jos palauttaa 0, vähimmäisarvoa ei vaadita
# Validointilogiikkasi saattaa epäonnistua
if desired_points < min_level:  # Aina False, jos min_level=0
    print("Liian lähellä")
```

**Ratkaisu:** Tarkista nolla erikseen
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Liian lähellä, vähimmäisarvo on {min_level} points")
```

**Sudenkuoppa 3: Avaushinnan käyttö nykyisen hinnan sijaan**
```python
# VIRHE: Vähimmäisarvo mitataan NYKYISESTÄ hinnasta, ei avaushinnasta
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Jos nykyinen hinta liikkui, tämä SL saattaa rikkoa vähimmäisarvon
```

**Ratkaisu:** Käytä aina nykyistä markkinahintaa
```python
# BUY-positiolle (tarkista BIDiä vasten)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL-positiolle (tarkista ASKia vasten)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Ammattilaisvinkit

**Vinkki 1: SL/TP-validoinnin apufunktio**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validoi, että SL/TP täyttää vähimmäisetäisyysvaatimuksen."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Ei rajoitusta

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Tarkista SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL liian lähellä: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Tarkista TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP liian lähellä: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Käyttö
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Vinkki 2: Automaattinen säätö vähimmäisarvoon**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Varmista, että SL/TP täyttää vähimmäisvaatimuksen."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Käytä suurempaa arvoa halutusta tai vähimmäisarvosta
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Säädetty {desired_points} pointsista arvoon {actual_points} points (brokerin vähimmäisarvo)")

    return actual_points

# Käyttö
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Vinkki 3: Points-arvon hinnaksi muuntava apufunktio**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Laske SL/TP-hinnat vähimmäisetäisyyden varmistaen."""
    # Hae vähimmäisarvo ja säädä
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

# Käyttö
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Katso myös

- [get_symbol_info](get_symbol_info.md) - Hae symbolin parametrit, mukaan lukien point-arvo
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Avaa BUY SL/TP:llä
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Muokkaa position SL/TP:tä
