# Sulje positio kokonaan (`close_position`)

> **Sugar-metodi:** sulkee avoimen position tiketin numerolla yhdellä kutsulla.

**API-tiedot:**

* **Metodi:** `sugar.close_position(ticket: int)`
* **Palauttaa:** `True`, jos sulkeminen onnistui, muuten `False`
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Kyllä | - | Suljettavan position tiketin numero |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos positio suljettiin (return_code == 10009), muuten `False` |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Sulkee koko position tiketin numerolla
- Luo automaattisesti vastakkaisen markkinatoimeksiannon (BUY→SELL, SELL→BUY)
- Palauttaa totuusarvon onnistumisesta
- Tarkistaa terminaalin palautuskoodin

**Keskeinen toiminta:**

- BUY-positiot suljetaan SELL-toimeksiannolla BID-hintaan
- SELL-positiot suljetaan BUY-toimeksiannolla ASK-hintaan
- Palauttaa False, jos sulkeminen epäonnistui (ei poikkeusta)
- Positio poistetaan terminaalista onnistuessa

---

## ⚡ Konepellin alla

```
MT5Sugar.close_position()
    ↓ rakentaa OrderCloseRequest
MT5Service.close_order()
    ↓ kutsuu
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar luo OrderCloseRequest-pyynnön tiketillä
2. Sugar kutsuu Service.close_order()
3. Service välittää kutsun Account.order_close()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Terminaali luo vastakkaisen markkinatoimeksiannon position sulkemiseksi
6. Sugar tarkistaa return_code == 10009 (TRADE_RETCODE_DONE)
7. Palauttaa True onnistuessa, False epäonnistuessa

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Milloin käyttää

**Käytä `close_position()`-metodia, kun:**

- Positio on suljettava kokonaan
- Voitot kotiutetaan tai tappiot katkaistaan manuaalisesti
- Positio on suljettava kiireellisesti
- Kaupankäynti-istunnon lopun siivous

**Älä käytä, kun:**

- Haluat osittaisen sulkemisen (käytä `close_position_partial()`)
- Haluat sulkea kaikki positiot (käytä `close_all_positions()`)
- Positio on jo suljettu

---

## 🔗 Esimerkit

### Esimerkki 1: position perussulkeminen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Positio avattu: #{ticket}")

    # Sulje positio
    success = await sugar.close_position(ticket)

    if success:
        print(f"Positio #{ticket} suljettiin onnistuneesti")
    else:
        print(f"Position #{ticket} sulkeminen epäonnistui")
```

### Esimerkki 2: sulkeminen voiton tarkistuksella

```python
async def close_with_profit_check():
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

    # Seuraa voittoa
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Nykyinen voitto: ${profit:.2f}")

        # Sulje, jos voitto >= $50 tai tappio >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Positio suljettu arvolla ${profit:.2f}")
                break
            else:
                print("Sulkeminen epäonnistui, yritetään uudelleen...")

        await asyncio.sleep(5)
```

### Esimerkki 3: useiden positioiden sulkeminen

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa useita positioita
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Positio {i+1}: #{ticket}")

    # Sulje jokainen positio
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Suljettu #{ticket}")
        else:
            print(f"Epäonnistui #{ticket}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: paluuarvon tarkistamatta jättäminen**
```python
# HUONO: oletetaan, että sulkeminen onnistuu aina
await sugar.close_position(ticket)
# Positio voi olla yhä auki, jos sulkeminen epäonnistui!
```

**Ratkaisu:** tarkista paluuarvo aina
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} sulkeminen epäonnistui")
    # Käsittele epäonnistuminen (yritä uudelleen, hälytä jne.)
```

**Sudenkuoppa 2: jo suljetun position sulkeminen uudelleen**
```python
# Sulje positio
await sugar.close_position(ticket)

# VIRHE: yritetään sulkea uudelleen
await sugar.close_position(ticket)  # Palauttaa False
```

**Ratkaisu:** pidä kirjaa suljetuista positioista
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Myöhemmin: tarkista ennen sulkemista
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Sudenkuoppa 3: markkinatilanteen huomiotta jättäminen**
```python
# Markkina kiinni viikonloppuna
success = await sugar.close_position(ticket)  # Palauttaa False
```

**Ratkaisu:** tarkista markkina-ajat tai käsittele hallitusti
```python
success = await sugar.close_position(ticket)

if not success:
    # Voi johtua suljetusta markkinasta, yhteysongelmasta tms.
    print("Sulkeminen epäonnistui – tarkista markkinan tila")
```

---

## Vinkit

**Vinkki 1: käytä try-except-rakennetta vikasietoisuuden vuoksi**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Positio suljettu")
    else:
        print("Sulkeminen palautti False")

except Exception as e:
    print(f"Poikkeus sulkemisen aikana: {e}")
```

**Vinkki 2: yhdistä position voiton tarkistukseen**
```python
# Hae lopullinen voitto ennen sulkemista
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Suljettu voitolla: ${profit:.2f}")
```

**Vinkki 3: sulje positiot magic number -tunnuksen perusteella**
```python
# Hae kaikki positiot
positions_data = await sugar._service.get_opened_orders()

# Sulje vain positiot, joilla on tietty magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Suljettu magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Katso myös

- [close_all_positions](close_all_positions.md) - Sulje kaikki avoimet positiot
- [close_position_partial](close_position_partial.md) - Sulje positio osittain
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Avaa BUY-positio
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Avaa SELL-positio
