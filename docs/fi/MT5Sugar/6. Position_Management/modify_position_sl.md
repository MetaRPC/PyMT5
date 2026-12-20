# Muokkaa vain position Stop Lossia (`modify_position_sl`)

> **Sugar-metodi:** kätevä metodi, jolla muokataan vain position Stop Loss -arvoa.

**API-tiedot:**

* **Metodi:** `sugar.modify_position_sl(ticket, sl)`
* **Palauttaa:** `True`, jos muokkaus onnistui, muuten `False`
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Kyllä | - | Position tiketin numero |
| `sl` | `float` | Kyllä | - | Uusi Stop Loss -hinta |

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

- Muokkaa vain Stop Loss -hintaa
- Säilyttää Take Profitin ennallaan
- Kätevä wrapper `modify_position_sltp()`-metodin ympärillä
- Selkeämpi syntaksi pelkän SL:n muokkauksiin

**Keskeinen toiminta:**

- Take Profit pysyy ennallaan
- On noudatettava brokerin vähimmäis-stop-tasoa
- SL:n on oltava kelvollinen position suunnalle
- Kutsuu sisäisesti `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Konepellin alla

```
MT5Sugar.modify_position_sl()
    ↓ kutsuu
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ hakee position
MT5Service.get_opened_orders()
    ↓ rakentaa OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar kutsuu modify_position_sltp()-metodia sl-parametrilla ja tp=None
2. Katso koko ketju: [modify_position_sltp](modify_position_sltp.md)
3. Take Profit -arvo säilytetään nykyisestä positiosta

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Sisäinen kutsu: `src/pymt5/mt5_sugar.py:1196`

---

## Milloin käyttää

**Käytä `modify_position_sl()`-metodia, kun:**

- Haluat muuttaa vain Stop Lossia
- Toteutat trailing stop -tasoja
- Siirrät SL:n break-even-tasolle
- Take Profitin tulee pysyä ennallaan

**Älä käytä, kun:**

- Haluat muokata sekä SL:ää että TP:tä (käytä `modify_position_sltp()`)
- Haluat muokata vain TP:tä (käytä `modify_position_tp()`)

---

## 🔗 Esimerkit

### Esimerkki 1: siirrä SL break-even-tasolle

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positio hintaan 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Odota 30 pipsin voittoa
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Siirrä SL break-even-tasolle (TP pysyy alkuperäisessä tavoitteessa)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL siirretty break-even-tasolle: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Esimerkki 2: kiristä Stop Lossia

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa 50 pipsin SL:llä
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Alku-SL: {initial_sl}")

    # Jonkin ajan kuluttua kiristä 30 pipsiin
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL kiristetty: {new_sl}")

```

### Esimerkki 3: yksinkertainen trailing stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positio
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Alku-SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Seuraa stopia (trailing)
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Siirrä SL vain ylöspäin
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL siirretty (trailing): {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: unohtaa, että TP pysyy ennallaan**
```python
# Jos positiolla oli TP hinnassa 1.0950, se pysyy arvossa 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP on yhä 1.0950, ei poistettu
```

**Ratkaisu:** muokataksesi myös TP:tä käytä modify_position_sltp()
```python
# Muokkaa molempia
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Sudenkuoppa 2: väärä SL:n suunta**
```python
# BUY-positio hintaan 1.0850
ticket = await sugar.buy_market()

# VIRHE: SL yli entry-hinnan
await sugar.modify_position_sl(ticket, sl=1.0900)  # Väärä suunta
```

**Ratkaisu:** muista BUY: SL entry-hinnan alapuolella
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Oikein
```

**Sudenkuoppa 3: paluuarvon tarkistamatta jättäminen**
```python
# Muokkaus voi epäonnistua (brokerin rajoitukset tms.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL ei ehkä muuttunut, jos se epäonnistui
```

**Ratkaisu:** tarkista paluuarvo
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL:n muokkaus epäonnistui")
```

---

## Vinkit

**Vinkki 1: poista SL asettamalla arvoksi 0**
```python
# Poista Stop Loss (säilytä TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Vinkki 2: muokkaa SL kaikille positioille kerralla**
```python
# Siirrä kaikki positiot break-even-tasolle
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Siirrä SL entry-hintaan
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Positio #{pos.ticket} siirretty break-even-tasolle")
```

**Vinkki 3: SL:n asteittainen kiristäminen**
```python
# Kiristä SL vähitellen hinnan liikkuessa
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Asteittain tiukemmaksi

for new_sl in stops:
    # Odota, että hinta oikeuttaa tiukemman SL:n
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL kiristetty arvoon {new_sl}")
```

---

## 📚 Katso myös

- [modify_position_tp](modify_position_tp.md) - Muokkaa vain Take Profitia
- [modify_position_sltp](modify_position_sltp.md) - Muokkaa sekä SL:ää että TP:tä
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Avaa SL/TP:llä
- [close_position](close_position.md) - Sulje positio
