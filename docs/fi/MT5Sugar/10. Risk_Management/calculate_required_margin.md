# Laske vaadittu marginaali (`calculate_required_margin`)

> **Sugar-metodi:** Laskee position avaamiseen vaadittavan marginaalin annetuilla parametreilla.

**API-tiedot:**

* **Metodi:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Palauttaa:** Vaadittu marginaali tilin valuutassa (float)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |
| `volume` | `float` | Kyllä | - | Position volyymi lots-yksiköissä |
| `order_type` | `Optional[int]` | Ei | `None` | Toimeksiantotyypin enum (oletuksena BUY) |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `float` | Vaadittu marginaali tilin valuutassa (esim. USD) |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Laskee position avaamiseen tarvittavan marginaalin
- Käyttää MT5:n sisäänrakennettua marginaalilaskentaa
- Ottaa huomioon vipuvaikutuksen ja symbolin määritykset
- Palauttaa summan tilin valuutassa

**Keskeinen käyttäytyminen:**

- Oletuksena BUY-toimeksianto, jos tyyppiä ei ole määritetty
- Käyttää nykyistä markkinahintaa (ASK BUY:lle, BID SELL:lle)
- Laskenta: `margin = (volume × contract_size × price) / leverage`
- Ohittaa Service-kerroksen, kutsuu Accountia suoraan
- Palauttaa MT5:n todellisen marginaalivaatimuksen

**Kaava:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Konepellin alla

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

**Kutsuketju:**

1. Sugar kutsuu Service.get_symbol_tick() -metodia nykyistä hintaa varten
2. Sugar määrittää hinnan order_typen perusteella (ASK BUY:lle, BID SELL:lle)
3. Sugar luo OrderCalcMarginRequestin symbolilla, tyypillä, volyymillä ja hinnalla
4. Sugar hakee Account-instanssin Servicestä
5. Sugar kutsuu Account.order_calc_margin() -metodia suoraan
6. Account lähettää gRPC-marginaalilaskentapyynnön
7. Terminal laskee tarkan marginaalivaatimuksen
8. Palauttaa marginaaliarvon float-tyyppisenä

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Milloin käyttää

**Käytä `calculate_required_margin()` -metodia, kun:**

- Tarkistat riittävän marginaalin ennen kaupankäyntiä
- Lasket suurinta varaa olevaa position kokoa
- Teet riskienhallintalaskelmia
- Validoit ennen kauppaa
- Seuraat marginaalitasoa

**Älä käytä, kun:**

- Et tarvitse tarkkaa marginaalia (käytä arviota)
- Tiedät jo likimääräisen marginaalin
- Marginaali ei ole rajoittava tekijä
- Suorituskyky on kriittinen

---

## 🔗 Esimerkit

### Esimerkki 1: Tarkista marginaali ennen kaupankäyntiä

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

    # Laske vaadittu marginaali
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Hae käytettävissä oleva marginaali
    free_margin = await sugar.get_free_margin()

    print(f"Vaadittu marginaali: ${margin_needed:.2f}")
    print(f"Käytettävissä oleva marginaali: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Riittävä marginaali - avataan positio")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Positio avattu: {ticket}")
    else:
        print("Riittämätön marginaali")
        shortage = margin_needed - free_margin
        print(f"Vajaa: ${shortage:.2f}")

# Tuloste:
# Vaadittu marginaali: $1084.32
# Käytettävissä oleva marginaali: $5000.00
# Riittävä marginaali - avataan positio
# Positio avattu: 123456789
```

### Esimerkki 2: Laske suurin varaa oleva volyymi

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

    # Hae käytettävissä oleva marginaali
    free_margin = await sugar.get_free_margin()

    print(f"Käytettävissä oleva marginaali: ${free_margin:.2f}")

    # Binäärihaku suurimmalle volyymille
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

    # Pyöristä symbolin askeleeseen
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Suurin varaa oleva volyymi: {best_volume} lots")
    print(f"Vaadittu marginaali: ${margin_for_best:.2f}")

# Tuloste:
# Käytettävissä oleva marginaali: $5000.00
# Suurin varaa oleva volyymi: 4.61 lots
# Vaadittu marginaali: $4998.23
```

### Esimerkki 3: Vertaa eri symbolien marginaalia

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

    print(f"Vaadittu marginaali {volume} lotille:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Hae käytettävissä oleva marginaali
    free_margin = await sugar.get_free_margin()
    print(f"\nKäytettävissä oleva marginaali: ${free_margin:.2f}")

    # Etsi edullisin symboli
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nEdullisin käydä kauppaa: {cheapest} (${margins[cheapest]:.2f})")

# Tuloste:
# Vaadittu marginaali 1.0 lotille:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Käytettävissä oleva marginaali: $5000.00
#
# Edullisin käydä kauppaa: EURUSD ($1084.32)
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Olemassa olevia positioita ei oteta huomioon**
```python
# VIRHE: Vapaa marginaali ottaa jo huomioon avoimet positiot
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Tämä on oikein - free_margin on jo vähennetty avoimilla positioilla
if margin_needed <= free_margin:
    # Turvallista avata
```

**Sudenkuoppa 2: Vanhan marginaalilaskelman käyttö**
```python
# VIRHE: Hinta muuttuu, marginaali muuttuu
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Marginaalilaskelma on nyt vanhentunut
if margin <= free_margin:  # Vanha marginaaliarvo
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Ratkaisu:** Laske heti ennen kaupankäyntiä
```python
# Laske tuore marginaali juuri ennen kauppaa
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Suorita heti
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Sudenkuoppa 3: order_type-parametrin sivuuttaminen**
```python
# Useimmissa tapauksissa BUY/SELL-marginaali on sama
# Mutta joillakin symboleilla voi olla suuntakohtaisia marginaalieroja

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Oletuksena BUY
```

**Ratkaisu:** Määritä toimeksiantotyyppi tarvittaessa
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY:lle
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL:lle
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Ammattilaisvinkit

**Vinkki 1: Marginaalin tarkistuksen apufunktio**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Tarkista, onko positiolle riittävä marginaali."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Riittämätön marginaali: tarvitaan ${margin_needed:.2f}, "
            f"on ${free_margin:.2f}, vajaa ${shortage:.2f}"
        )

    return True

# Käyttö
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Ei voida avata: {e}")
```

**Vinkki 2: Laske marginaalitaso kaupan jälkeen**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Näytä, miten marginaalitaso muuttuisi kaupan jälkeen."""
    # Nykytila
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Laske lisämarginaalin tarve
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simuloitu tila kaupan jälkeen
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Nykytila:")
    print(f"  Marginaali: ${margin:.2f}")
    print(f"  Vapaa marginaali: ${free_margin:.2f}")
    print(f"  Marginaalitaso: {margin_level:.2f}%")

    print(f"\n{volume} lotin avaamisen jälkeen symbolille {symbol}:")
    print(f"  Marginaali: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Vapaa marginaali: ${new_free_margin:.2f}")
    print(f"  Marginaalitaso: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nVAROITUS: Marginaalitaso putoaisi alle 100 %:n!")

# Käyttö
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Vinkki 3: Etsi optimaalinen volyymi tavoitemarginaalitasolle**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Laske volyymi, joka ylläpitää tavoitemarginaalitason."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Laske suurin sallittu lisämarginaali
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Jo alle tavoitemarginaalitason")
        return 0.0

    # Binäärihaku volyymille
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

    # Pyöristä symbolin askeleeseen
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Käyttö
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Turvallinen volyymi 200 %:n marginaalitason ylläpitämiseksi: {volume} lots")
```

---

## 📚 Katso myös

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Hae käytettävissä oleva marginaali
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Hae marginaalitaso prosentteina
- [can_open_position](can_open_position.md) - Validoi, voidaanko positio avata
- [calculate_position_size](calculate_position_size.md) - Laske position koko riskin mukaan
