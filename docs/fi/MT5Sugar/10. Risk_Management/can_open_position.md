# Voidaanko positio avata (`can_open_position`)

> **Sugar-metodi:** Validoi, voidaanko positio avata annetuilla parametreilla.

**API-tiedot:**

* **Metodi:** `sugar.can_open_position(symbol, volume)`
* **Palauttaa:** Monikko (can_open: bool, reason: str)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |
| `volume` | `float` | Kyllä | - | Position volyymi lots-yksiköissä |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `Tuple[bool, str]` | Ensimmäinen alkio: True, jos voidaan avata, muuten False. Toinen alkio: syymerkkijono ("OK" tai virheen kuvaus) |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Validoi toimeksiannon ennen varsinaista sijoittamista
- Tarkistaa marginaalivaatimukset
- Tarkistaa symbolin saatavuuden
- Tarkistaa volyymirajoitukset
- Palauttaa validointituloksen syineen

**Keskeinen käyttäytyminen:**

- Simuloi BUY-toimeksiantoa nykyisellä ASK-hinnalla
- EI tosiasiassa sijoita toimeksiantoa
- Käyttää MT5:n order_check-funktiota
- Palauttaa monikon (success, message)
- Paluukoodi 0 = OK
- Nollasta poikkeava koodi = validointi epäonnistui

---

## ⚡ Konepellin alla

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_symbol_tick() -metodia nykyistä hintaa varten
2. Sugar luo MrpcMqlTradeRequestin BUY-toimeksiannolla
3. Sugar käärii pyynnön OrderCheckRequestiin
4. Sugar kutsuu Service.check_order() -metodia
5. Service välittää kutsun Account.order_check() -metodille
6. Account lähettää gRPC-toimeksiantotarkistuspyynnön
7. Terminal validoi toimeksiannon parametrit
8. Palauttaa tuloksen koodilla ja kommentilla
9. Sugar palauttaa monikon (success: bool, reason: str)

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Milloin käyttää

**Käytä `can_open_position()` -metodia, kun:**
- Validoit toimeksiantoja ennen sijoittamista
- Tarkistat marginaalin saatavuuden
- Teet esitarkistuksia kaupankäyntijärjestelmissä
- Estät virheitä
- Rakennat turvallisia kaupankäyntisovelluksia

**Älä käytä, kun:**
- Olet jo varma, että toimeksianto onnistuu
- Suorituskyky on kriittinen (lisää ylimääräisen kutsun)
- Toimeksiannon validointi on turhaa
- Testaat demotilillä

---

## 🔗 Esimerkit

### Esimerkki 1: Validoi ennen avaamista

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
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

    # Tarkista, voidaanko avata
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validointi läpäisty: {reason}")

        # Turvallista avata
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Positio avattu: {ticket}")
    else:
        print(f"Positiota ei voida avata: {reason}")

# Tuloste:
# Validointi läpäisty: OK
# Positio avattu: 123456789
```

### Esimerkki 2: Tarkista marginaali ennen kaupankäyntiä

```python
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

    # Halutaan avata suuri positio
    desired_volume = 10.0

    # Tarkista, onko mahdollista
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Ei voida avata {desired_volume} lots: {reason}")

        # Kokeile pienempää kokoa
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Voidaan avata {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Avattu: {ticket}")
                break
    else:
        print(f"Voidaan avata koko {desired_volume} lots")

# Tuloste:
# Ei voida avata 10.0 lots: Check failed: code=1
# Voidaan avata 2.0 lots
# Avattu: 123456789
```

### Esimerkki 3: Validoi useita symboleja

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tarkista useita symboleja
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Tarkistetaan, millä symboleilla voi käydä kauppaa:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nKaupankäyntikelpoiset ({len(tradable)}): {tradable}")
    print(f"Ei kaupankäyntikelpoiset ({len(not_tradable)}): {not_tradable}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Yksityiskohtaisten virheilmoitusten odottaminen**
```python
# VIRHE: Syymerkkijono ei välttämättä ole kovin kuvaava
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Saattaa olla vain "Check failed: code=1"
```

**Ratkaisu:** Tarkista tietyt ehdot erikseen
```python
# Tarkista marginaali erikseen
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Riittämätön marginaali: tarvitaan ${margin_needed:.2f}, on ${free_margin:.2f}")
```

**Sudenkuoppa 2: Oletetaan validoinnin takaavan onnistumisen**
```python
# Validointi läpäistiin, mutta toimeksianto voi silti epäonnistua
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Markkinaolosuhteet voivat muuttua tarkistuksen ja suorituksen välillä
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Voi silti epäonnistua
```

**Ratkaisu:** Käsittele toimeksiantovirheet
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Toimeksianto epäonnistui validoinnista huolimatta: {e}")
```

**Sudenkuoppa 3: Vain BUY-toimeksiantojen validointi**
```python
# can_open_position tarkistaa vain BUY-toimeksiannot
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Mutta saatat haluta avata SELL:n
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Ratkaisu:** Validointi on suunnasta riippumaton marginaalin osalta
```python
# Marginaalin kannalta BUY/SELL-validointi on samanlainen
# Volyymi- ja marginaalivaatimukset ovat samat
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Kumpi tahansa suunta pitäisi toimia
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Ammattilaisvinkit

**Vinkki 1: Turvallinen kaupankäynnin wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Avaa BUY-positio validoinnilla."""
    # Validoi ensin
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Positiota ei voida avata: {reason}")

    # Avaa positio
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Käyttö
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Avattu: {ticket}")
except ValueError as e:
    print(f"Virhe: {e}")
```

**Vinkki 2: Etsi suurin kaupankäyntikelpoinen volyymi**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Etsi suurin avattavissa oleva volyymi."""
    volume = start_volume

    # Binäärihaku suurimmalle
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Kokeile puolta
        volume = volume / 2

    return 0.01  # Vähimmäisarvo

# Käyttö
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Suurin volyymi: {max_vol} lots")
```

**Vinkki 3: Kaupan esitarkistuksen tarkistuslista**
```python
async def validate_trade(sugar, symbol, volume):
    """Täydellinen kaupan validointi."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Tarkistus 1: Symboli on olemassa
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symboli ei ole saatavilla"

    # Tarkistus 2: Positio voidaan avata
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validointi epäonnistui: {reason}"

    # Tarkistus 3: Marginaalin tarkistus
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Riittämätön marginaali: tarvitaan ${margin_needed:.2f}, käytettävissä ${free_margin:.2f}"

    return checks, "Kaikki tarkistukset läpäisty"

# Käyttö
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validointi: {message}")
print(f"Tarkistukset: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Katso myös

- [calculate_required_margin](calculate_required_margin.md) - Laske tarvittava marginaali
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Tarkista käytettävissä oleva marginaali
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Avaa BUY-positio
- [calculate_position_size](calculate_position_size.md) - Laske turvallinen position koko
