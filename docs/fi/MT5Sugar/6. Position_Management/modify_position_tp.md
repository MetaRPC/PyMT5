# Muokkaa vain position Take Profitia (`modify_position_tp`)

> **Sugar-metodi:** kätevä metodi, jolla muokataan vain position Take Profit -arvoa.

**API-tiedot:**

* **Metodi:** `sugar.modify_position_tp(ticket, tp)`
* **Palauttaa:** `True`, jos muokkaus onnistui, muuten `False`
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Kyllä | - | Position tiketin numero |
| `tp` | `float` | Kyllä | - | Uusi Take Profit -hinta |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos muokkaus onnistui (return_code == 10009), muuten `False` |

**Nostaa poikkeuksen:**
- `ValueError`, jos annetulla tiketillä ei löydy positiota

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Muokkaa vain Take Profit -hintaa
- Säilyttää Stop Lossin ennallaan
- Kätevä wrapper `modify_position_sltp()`-metodin ympärillä
- Selkeämpi syntaksi pelkän TP:n muokkauksiin

**Keskeinen toiminta:**

- Stop Loss pysyy ennallaan
- On noudatettava brokerin vähimmäis-stop-tasoa
- TP:n on oltava kelvollinen position suunnalle
- Kutsuu sisäisesti `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Konepellin alla

```
MT5Sugar.modify_position_tp()
    ↓ kutsuu
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ hakee position
MT5Service.get_opened_orders()
    ↓ rakentaa OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar kutsuu modify_position_sltp()-metodia tp-parametrilla ja sl=None
2. Katso koko ketju: [modify_position_sltp](modify_position_sltp.md)
3. Stop Loss -arvo säilytetään nykyisestä positiosta

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Sisäinen kutsu: `src/pymt5/mt5_sugar.py:1196`

---

## Milloin käyttää

**Käytä `modify_position_tp()`-metodia, kun:**

- Haluat muuttaa vain Take Profitia
- Laajennat voittotavoitetta
- Lisäät TP:n positioon, jolla ei ole TP:tä
- Stop Lossin tulee pysyä ennallaan

**Älä käytä, kun:**

- Haluat muokata sekä SL:ää että TP:tä (käytä `modify_position_sltp()`)
- Haluat muokata vain SL:ää (käytä `modify_position_sl()`)

---

## 🔗 Esimerkit

### Esimerkki 1: lisää TP positioon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positio ilman TP:tä
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Ei TP:tä alussa
    )

    print(f"Positio avattu: #{ticket}, vain SL:llä")

    # Myöhemmin lisää Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP lisätty hintaan {tp_price}")

```

### Esimerkki 2: laajenna voittotavoitetta

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa varovaisella TP:llä
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Varovainen 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Alku-TP: {initial_tp} (50 pips)")

    # Jos trendi jatkuu, laajenna TP:tä
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Laajenna TP 100 pipsiin
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP laajennettu arvoon {new_tp} (100 pips)")

```

### Esimerkki 3: dynaaminen TP volatiliteetin perusteella

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positio
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Laske TP viimeaikaisen hintaliikkeen perusteella (yksinkertaistettu)
    # Oikeassa tilanteessa käytä ATR:ää tai muuta volatiliteettimittaria
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Aseta TP 3x nykyinen spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynaaminen TP asetettu hintaan {tp_price}")
        print(f"TP-etäisyys: {tp_distance:.5f}")

```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: unohtaa, että SL pysyy ennallaan**
```python
# Jos positiolla oli SL hinnassa 1.0800, se pysyy arvossa 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL on yhä 1.0800, ei poistettu
```

**Ratkaisu:** muokataksesi myös SL:ää käytä modify_position_sltp()
```python
# Muokkaa molempia
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Sudenkuoppa 2: väärä TP:n suunta**
```python
# BUY-positio hintaan 1.0850
ticket = await sugar.buy_market()

# VIRHE: TP alle entry-hinnan
await sugar.modify_position_tp(ticket, tp=1.0800)  # Väärä suunta
```

**Ratkaisu:** muista BUY: TP entry-hinnan yläpuolella
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Oikein
```

**Sudenkuoppa 3: TP:n asettaminen liian lähelle**
```python
# Broker vaatii vähimmäisetäisyyden
bid = await sugar.get_bid()  # 1.0850

# VIRHE: TP vain 2 pips päässä (brokerin minimi on 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Palauttaa False
```

**Ratkaisu:** noudata brokerin vähimmäis-stop-tasoa
```python
bid = await sugar.get_bid()

# Käytä vähintään brokerin minimiä (esim. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Vinkit

**Vinkki 1: poista TP asettamalla arvoksi 0**
```python
# Poista Take Profit (säilytä SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Vinkki 2: skaalaa TP position koon mukaan**
```python
# Suuremmat positiot = lähempi TP (vähemmän riskiä)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Suuri positio: varovainen TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Pieni positio: aggressiivinen TP (100 pips)
        tp = pos.price_open + 0.0100

    # BUY-positioille
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Vinkki 3: TP:n asteittainen säätö**
```python
# Laajenna TP position mentyä voitolle
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Asteittaiset tavoitteet

for new_tp in tps:
    # Odota, että hinta lähestyy nykyistä TP:tä
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP laajennettu arvoon {new_tp}")
```

---

## 📚 Katso myös

- [modify_position_sl](modify_position_sl.md) - Muokkaa vain Stop Lossia
- [modify_position_sltp](modify_position_sltp.md) - Muokkaa sekä SL:ää että TP:tä
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Avaa SL/TP:llä
- [close_position](close_position.md) - Sulje positio
