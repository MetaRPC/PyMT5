# Sulje positio osittain (`close_position_partial`)

> **Sugar-metodi:** sulkee osan positiosta määritetyn volyymin mukaan.

**API-tiedot:**

* **Metodi:** `sugar.close_position_partial(ticket, volume)`
* **Palauttaa:** `True`, jos osittainen sulkeminen onnistui, muuten `False`
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Kyllä | - | Position tiketin numero |
| `volume` | `float` | Kyllä | - | Suljettava volyymi (oltava pienempi kuin position volyymi) |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos osittainen sulkeminen onnistui (return_code == 10009), muuten `False` |

**Nostaa poikkeuksen:**

- `ValueError`, jos positiota ei löydy
- `ValueError`, jos volume >= position volyymi

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Sulkee avoimen position määritetyn volyymin
- Jäljellä oleva volyymi säilyy alkuperäisenä positiona
- Luo vastakkaisen markkinatoimeksiannon määritetylle volyymille
- Alkuperäisen position tiketti säilyy pienennetyllä volyymilla

**Keskeinen toiminta:**

- Volyymin on oltava pienempi kuin position volyymi
- BUY-positiot: suljetaan SELL-toimeksiannolla BID-hintaan
- SELL-positiot: suljetaan BUY-toimeksiannolla ASK-hintaan
- Jäljellä oleva positio säilyttää saman tiketin numeron
- Käyttää oletuksena 10 pisteen liukumaa

---

## ⚡ Konepellin alla

```
MT5Sugar.close_position_partial()
    ↓ hakee position
MT5Service.get_opened_orders()
    ↓ tarkistaa volume < position.volume
    ↓ määrittää vastakkaisen toimeksiantotyypin
    ↓ hakee nykyisen hinnan
MT5Service.get_symbol_tick()
    ↓ rakentaa OrderSendRequest (vastakkainen suunta)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar hakee kaikki positiot löytääkseen vastaavan tiketin
2. Nostaa ValueError-poikkeuksen, jos positiota ei löydy
3. Tarkistaa volume < position.volume (nostaa poikkeuksen, jos >=)
4. Määrittää vastakkaisen toimeksiantotyypin (BUY→SELL, SELL→BUY)
5. Hakee nykyisen tick-hinnan (BID SELL:lle, ASK BUY:lle)
6. Luo OrderSendRequest-pyynnön vastakkaisella operaatiolla ja osittaisella volyymilla
7. Lähettää toimeksiannon Service.place_order()-metodin kautta
8. Palauttaa True, jos returned_code == 10009

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `close_position_partial()`-metodia, kun:**

- Kotiutat osittaisia voittoja tavoitetasoilla
- Pienennät positioita vähitellen
- Vähennät riskiä pitäen position auki
- Toteutat porrastettuja ulostulostrategioita

**Älä käytä, kun:**

- Haluat sulkea koko position (käytä `close_position()`)
- Volyymi on yhtä suuri tai suurempi kuin position volyymi
- Positio on jo suljettu

---

## 🔗 Esimerkit

### Esimerkki 1: kotiuta puolet voitosta

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa 0.10 lotin positio
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Positio avattu: #{ticket}, 0.10 lotia")

    # Odota voittoa (yksinkertaistettu)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Sulje puolet positiosta
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Suljettu 0.05 lotia, 0.05 lotia jäljellä")
    else:
        print("Osittainen sulkeminen epäonnistui")

```

### Esimerkki 2: porrastettu ulostulostrategia

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa 0.30 lotin positio
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Positio: #{ticket}, 0.30 lotia hintaan {entry_price}")

    # Ulostulo 3 vaiheessa
    targets = [
        (entry_price + 0.0030, 0.10, "Tavoite 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Tavoite 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Tavoite 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Odota, että hinta saavuttaa tavoitteen
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Suljettu {close_volume} lotia")
                    break

            await asyncio.sleep(5)

    print("Kaikki tavoitteet saavutettu, positio suljettu kokonaan")

```

### Esimerkki 3: riskin vähentäminen voiton yhteydessä

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positio
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Sulje 75 %, kun voittoa on 50 pips, anna 25 % jatkaa
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Sulje 0.15 lotia (75 %), pidä 0.05 lotia (25 %)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Suljettu 75 %, 25 % jatkaa trailing stopin kanssa")

                # Siirrä jäljellä olevat 0.05 lotia break-even-tasolle
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: liian suuri volyymi**
```python
# Positiolla on 0.10 lotia
ticket = await sugar.buy_market(volume=0.10)

# VIRHE: ei voi sulkea 0.10 tai enempää
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Ratkaisu:** sulje aina vähemmän kuin position volyymi
```python
# Sulje osa, ei kaikkea
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Sudenkuoppa 2: jäljellä olevaa volyymia ei seurata**
```python
# Avaa 0.10 lotia
ticket = await sugar.buy_market(volume=0.10)

# Sulje 0.05 lotia
await sugar.close_position_partial(ticket, volume=0.05)

# VIRHE: ei voi sulkea 0.06 (vain 0.05 jäljellä)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Ratkaisu:** seuraa tai tarkista jäljellä oleva volyymi
```python
# Tarkista position volyymi ennen sulkemista
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Jäljellä oleva volyymi: {remaining}")

        # Sulje vain se, mitä on jäljellä
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Sudenkuoppa 3: useat osittaiset sulkemiset eivät päivitä volyymia**
```python
# Avaa 0.30 lotia
ticket = await sugar.buy_market(volume=0.30)

# Sulje vaiheittain
await sugar.close_position_partial(ticket, 0.10)  # 0.20 jäljellä
await sugar.close_position_partial(ticket, 0.10)  # 0.10 jäljellä
await sugar.close_position_partial(ticket, 0.10)  # 0.00 jäljellä

# VIRHE: positio suljettu kokonaan, tiketti ei kelpaa enää osittaisiin sulkemisiin
await sugar.close_position_partial(ticket, 0.05)
```

**Ratkaisu:** tarkista, onko positio yhä olemassa
```python
# Jokaisen osittaisen sulkemisen jälkeen varmista, että positio on olemassa
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Tarkista, onko positio yhä olemassa
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Positio suljettu kokonaan")
```

---

## Vinkit

**Vinkki 1: pienennä positiota prosenttiosuuksilla**
```python
# Hae nykyinen position volyymi
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Sulje 50 % positiosta
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Suljettu 50 %: {close_volume} lotia")
```

**Vinkki 2: yhdistä SL:n säätöön**
```python
# Sulje osittain ja siirrä SL break-even-tasolle
entry_price = 1.0850

# Sulje 50 %
await sugar.close_position_partial(ticket, volume=0.05)

# Siirrä SL break-even-tasolle jäljellä olevalle
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Vinkki 3: pyramidiulostulostrategia**
```python
# Ulostulo pyramidimaisesti (suuremmat määrät ensin)
total_volume = 0.30

exits = [
    (0.15, "50 %"),  # Sulje puolet
    (0.10, "33 %"),  # Sulje kolmannes jäljellä olevasta
    (0.05, "17 %")   # Anna pienen määrän jatkaa
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Suljettu {label}: {volume} lotia")

    await asyncio.sleep(60)  # Odota ulostulojen välillä
```

---

## 📚 Katso myös

- [close_position](close_position.md) - Sulje koko positio
- [close_all_positions](close_all_positions.md) - Sulje kaikki positiot
- [modify_position_sltp](modify_position_sltp.md) - Muokkaa SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Avaa BUY-positio
