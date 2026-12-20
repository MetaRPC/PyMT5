# Muokkaa position SL/TP:tä (`modify_position_sltp`)

> **Sugar-metodi:** muokkaa avoimen position Stop Lossia ja/tai Take Profitia.

**API-tiedot:**

* **Metodi:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Palauttaa:** `True`, jos muokkaus onnistui, muuten `False`
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Kyllä | - | Position tiketin numero |
| `sl` | `Optional[float]` | Ei | `None` | Uusi Stop Loss -hinta (None säilyttää nykyisen) |
| `tp` | `Optional[float]` | Ei | `None` | Uusi Take Profit -hinta (None säilyttää nykyisen) |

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

- Hakee nykyisen position tiketin perusteella
- Muokkaa Stop Lossia ja/tai Take Profitia
- Säilyttää muokkaamattomat arvot
- Vahvistaa muokkauksen terminaalilta

**Keskeinen toiminta:**

- Anna `None` säilyttääksesi nykyisen SL:n tai TP:n ennallaan
- On noudatettava brokerin vähimmäis-stop-tasoa
- SL/TP:n on oltava kelvollinen position suunnalle
- Palauttaa False, jos muokkaus epäonnistui

---

## ⚡ Konepellin alla

```
MT5Sugar.modify_position_sltp()
    ↓ hakee position
MT5Service.get_opened_orders()
    ↓ etsii position, säilyttää nykyisen SL/TP:n
    ↓ rakentaa OrderModifyRequest
MT5Service.modify_order()
    ↓ kutsuu
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar hakee kaikki positiot Service.get_opened_orders()-metodilla
2. Sugar etsii positiota, jonka tiketti vastaa
3. Jos ei löydy, nostaa ValueError-poikkeuksen
4. Sugar säilyttää nykyisen SL/TP:n, jos uudet arvot ovat None
5. Sugar luo OrderModifyRequest-pyynnön tiketillä ja uudella SL/TP:llä
6. Sugar kutsuu Service.modify_order()-metodia
7. Service välittää kutsun Account.order_modify()-metodille
8. Palauttaa True, jos returned_code == 10009, muuten False

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Milloin käyttää

**Käytä `modify_position_sltp()`-metodia, kun:**

- Säädät Stop Lossia position mentyä voitolle
- Asetat Take Profitin position avaamisen jälkeen
- Toteutat trailing stop -strategioita
- Teet riskienhallinnan säätöjä

**Älä käytä, kun:**

- Haluat muokata vain SL:ää (käytä selkeyden vuoksi `modify_position_sl()`)
- Haluat muokata vain TP:tä (käytä selkeyden vuoksi `modify_position_tp()`)
- Positio on jo suljettu

---

## 🔗 Esimerkit

### Esimerkki 1: lisää SL/TP olemassa olevaan positioon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positio ilman SL/TP:tä
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Positio avattu: #{ticket}")

    # Lisää SL/TP avaamisen jälkeen
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss hintaan 1.0800
        tp=1.0950   # Take Profit hintaan 1.0950
    )

    if success:
        print("SL/TP lisätty onnistuneesti")
    else:
        print("SL/TP:n lisääminen epäonnistui")

```

### Esimerkki 2: siirrä Stop Loss break-even-tasolle

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa BUY-positio hintaan 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Alku-SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Seuraa positiota
    while True:
        current_price = await sugar.get_bid()

        # Siirrä SL break-even-tasolle, kun voittoa on 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Siirrä SL entry-hintaan (break-even)
                tp=None          # Säilytä TP ennallaan
            )

            if success:
                print("Stop Loss siirretty break-even-tasolle")
                break

        await asyncio.sleep(5)

```

### Esimerkki 3: trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa BUY-positio
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Alku-SL 50 pips

    # Aseta alku-SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Seuraa stopia (trailing)
    while True:
        current_price = await sugar.get_bid()

        # Päivitä paras hinta
        if current_price > best_price:
            best_price = current_price

            # Laske uusi SL
            new_sl = best_price - trailing_distance

            # Siirrä SL vain ylös, ei koskaan alas
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL siirretty (trailing) {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: väärä SL/TP:n suunta**
```python
# BUY-positio avattu hintaan 1.0850
ticket = await sugar.buy_market()

# VIRHE: SL yli entryn, TP alle entryn (väärinpäin!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # VÄÄRIN: SL yli entryn
    tp=1.0800   # VÄÄRIN: TP alle entryn
)
# Muokkaus epäonnistuu todennäköisesti
```

**Ratkaisu:** muista BUY: SL alle, TP yli
```python
# BUY-positio hintaan 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Oikein: SL alle entryn
    tp=1.0950   # Oikein: TP yli entryn
)
```

**Sudenkuoppa 2: 'positiota ei löydy' -tilannetta ei käsitellä**
```python
# Positio jo suljettu tai virheellinen tiketti
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Ratkaisu:** tarkista ensin, että positio on olemassa
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Positiota {ticket} ei löydy")
```

**Sudenkuoppa 3: SL/TP liian lähellä nykyistä hintaa**
```python
# Broker vaatii vähintään 10 pipsin stop-tason
bid = await sugar.get_bid()  # 1.0850

# VIRHE: SL vain 2 pips päässä (brokerin minimi on 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Liian lähellä!
)
# Palauttaa False
```

**Ratkaisu:** noudata brokerin vähimmäis-stop-tasoa
```python
bid = await sugar.get_bid()

# Käytä vähintään brokerin minimiä (esim. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips päässä
)
```

---

## Vinkit

**Vinkki 1: muokkaa vain se, mitä tarvitset**
```python
# Muokkaa vain SL, säilytä TP ennallaan
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Muokkaa vain TP, säilytä SL ennallaan
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Muokkaa molempia
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Vinkki 2: poista SL/TP asettamalla arvoksi 0**
```python
# Poista Stop Loss ja Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Vinkki 3: muokkaa useita positioita kerralla**
```python
# Muokkaa SL kaikille positioille
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Siirrä SL break-even-tasolle kaikille voitollisille positioille
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Entry-hinta
            tp=None
        )
        print(f"Positio #{pos.ticket} siirretty break-even-tasolle")
```

---

## 📚 Katso myös

- [modify_position_sl](modify_position_sl.md) - Muokkaa vain Stop Lossia
- [modify_position_tp](modify_position_tp.md) - Muokkaa vain Take Profitia
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Avaa SL/TP:llä
- [close_position](close_position.md) - Sulje positio kokonaan
