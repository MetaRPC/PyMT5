# Hae enimmäislottikoko (`get_max_lot_size`)

> **Sugar-metodi:** Palauttaa kaupankäyntisymbolin suurimman sallitun position koon.

**API-tiedot:**

* **Metodi:** `sugar.get_max_lot_size(symbol)`
* **Palauttaa:** Enimmäisvolyymi lots-yksiköissä (float)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Enimmäisvolyymi lots-yksiköissä (esim. 100.0 useimmille forex-pareille) |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Hakee brokerin suurimman sallitun lottikoon
- Symbolikohtainen rajoitus
- Olennainen volyymin validoinnissa
- Osa symbolin kaupankäyntiparametreja

**Keskeinen käyttäytyminen:**

- Palauttaa brokerin määrittämän enimmäisarvon
- Tyypillisesti 100.0 lots forex-majoreille
- Voi vaihdella symbolityypin mukaan
- Tämän rajan ylittäminen aiheuttaa toimeksiannon hylkäämisen
- Sama kuin SymbolInfo.volume_max

---

## ⚡ Konepellin alla

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_symbol_double() -metodia SYMBOL_VOLUME_MAX-ominaisuudella
2. Service välittää kutsun Account.symbol_info_double() -metodille
3. Account lähettää gRPC-pyynnön ominaisuus-enumin kanssa
4. Terminal hakee symbolin enimmäisvolyymin
5. Palauttaa float-arvon (enimmäislots)

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Milloin käyttää

**Käytä `get_max_lot_size()` -metodia, kun:**

- Validoit suuria position kokoja
- Rakennat position koon validoijia
- Tarkistat kaupankäyntirajoja
- Rajaat laskettuja volyymejä
- Rakennat riskienhallintajärjestelmiä

**Älä käytä, kun:**

- Sinulla on jo SymbolInfo (käytä info.volume_max)
- Käyt kauppaa pienillä positioilla (epätodennäköisesti osut rajaan)
- Enimmäisarvo on kovakoodattu ja tiedossa
- Et validoi volyymejä

---

## 🔗 Esimerkit

### Esimerkki 1: Tarkista enimmäislottikoko

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Enimmäislottikoot:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Tuloste:
# Enimmäislottikoot:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Esimerkki 2: Validoi volyymi ennen kaupankäyntiä

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Liian suuri

    # Hae enimmäisarvo
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"VIRHE: {desired_volume} lots ylittää enimmäisarvon {max_volume}")
        print(f"Vähennetään enimmäisarvoon: {max_volume}")
        desired_volume = max_volume

    # Nyt turvallista käydä kauppaa
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Toimeksianto sijoitettu: {ticket} ({desired_volume} lots)")

# Tuloste:
# VIRHE: 150.0 lots ylittää enimmäisarvon 100.0
# Vähennetään enimmäisarvoon: 100.0
# Toimeksianto sijoitettu: 123456789 (100.0 lots)
```

### Esimerkki 3: Rajaa laskettu volyymi

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Laske position koko riskin perusteella
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Korkea riski
        sl_pips=10  # Tiukka SL
    )

    print(f"Laskettu volyymi: {calculated_volume} lots")

    # Hae rajat
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Rajaa väliin
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volyymi rajattu arvoon: {final_volume} lots")

    # Käy kauppaa turvallisella volyymillä
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Toimeksianto sijoitettu: {ticket}")

# Tuloste:
# Laskettu volyymi: 200.0 lots
# Volyymi rajattu arvoon: 100.0 lots
# Toimeksianto sijoitettu: 123456789
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Oletetaan sama enimmäisarvo kaikille symboleille**
```python
# VIRHE: Enimmäisarvo vaihtelee symbolin mukaan
max_forex = 100.0  # Kovakoodattu forexille

# Kryptolla voi olla eri enimmäisarvo
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Voi epäonnistua
```

**Ratkaisu:** Hae aina dynaamisesti
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Sudenkuoppa 2: Vähimmäisarvon tarkistamatta jättäminen**
```python
# Tarkistetaan vain enimmäisarvo
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Mutta vähimmäisarvo voi olla 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Epäonnistuu
```

**Ratkaisu:** Tarkista sekä min että max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Sudenkuoppa 3: Ylitys pienen pyöristysvirheen takia**
```python
# Laskelma saattaa hieman ylittää liukulukutarkkuuden vuoksi
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Tiukka vertailu epäonnistuu
if calculated > max_vol:
    # Pyöristää alas tarpeettomasti
```

**Ratkaisu:** Pyöristä ensin volyymin askeleeseen
```python
info = await sugar.get_symbol_info("EURUSD")

# Pyöristä askeleeseen
volume = round(calculated / info.volume_step) * info.volume_step

# Rajaa sitten
volume = min(volume, info.volume_max)
```

---

## Ammattilaisvinkit

**Vinkki 1: Volyymin validoinnin apufunktio**
```python
async def validate_volume(sugar, symbol, volume):
    """Validoi ja säädä volyymi rajoituksiin."""
    info = await sugar.get_symbol_info(symbol)

    # Pyöristä askeleeseen
    volume = round(volume / info.volume_step) * info.volume_step

    # Rajaa väliin
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Käyttö
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Säädetty {desired} arvoon {safe_volume}")
```

**Vinkki 2: Hae kaikki volyymirajoitukset**
```python
async def get_volume_constraints(sugar, symbol):
    """Hae kaikki volyymiin liittyvät rajoitukset."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Käyttö
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volyymiväli: {constraints['range']}")
print(f"Askel: {constraints['step']}")
print(f"Mahdolliset arvot: {constraints['step_count']}")

# Tuloste:
# Volyymiväli: 0.01 - 100.0
# Askel: 0.01
# Mahdolliset arvot: 9991
```

**Vinkki 3: Turvallinen volyymilaskuri**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Laske volyymi kaikki rajoitukset varmistaen."""
    info = await sugar.get_symbol_info(symbol)

    # Pyöristä askeleeseen
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Rajaa väliin
    if volume < info.volume_min:
        print(f"Volyymi {desired_volume} alle vähimmäisarvon {info.volume_min}, käytetään vähimmäisarvoa")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volyymi {desired_volume} yli enimmäisarvon {info.volume_max}, käytetään enimmäisarvoa")
        volume = info.volume_max

    # Lopullinen validointi
    if volume != desired_volume:
        print(f"Säädetty volyymi: {desired_volume} → {volume}")

    return volume

# Käyttö
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Tuloste: Volyymi 150.0 yli enimmäisarvon 100.0, käytetään enimmäisarvoa
# Tuloste: Säädetty volyymi: 150.0 → 100.0
```

---

## 📚 Katso myös

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Hae symbolin täydelliset tiedot (sisältää volume_max)
- [calculate_position_size](calculate_position_size.md) - Laske position koko riskin kanssa
- [can_open_position](can_open_position.md) - Validoi, voidaanko positio avata
