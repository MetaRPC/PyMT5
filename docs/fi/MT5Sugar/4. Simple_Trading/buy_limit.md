# Aseta BUY LIMIT -toimeksianto (`buy_limit`)

> **Sugar-metodi:** asettaa odottavan BUY LIMIT -toimeksiannon ostaakseen nykyhinnan alapuolella.

**API-tiedot:**

* **Metodi:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Palauttaa:** toimeksiannon ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Trading-symboli (käyttää oletusta, jos ei määritetty) |
| `volume` | `float` | Ei | `0.01` | Toimeksiannon volyymi loteissa |
| `price` | `float` | Kyllä | `0.0` | Limit-hinta (oltava nykyisen ASK:n ALAPUOLELLA) |
| `comment` | `str` | Ei | `""` | Toimeksiannon kommentti (näkyy terminaalissa) |
| `magic` | `int` | Ei | `0` | Magic-numero toimeksiannon tunnistamiseen |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `int` | Toimeksiannon ticket-numero (yksilöllinen tunniste) |

**Nostaa:**

- `ValueError`, jos symbolia ei määritetä eikä oletusta ole asetettu
- `RuntimeError`, jos toimeksiannon asettaminen epäonnistuu (returned_code != 10009)

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Luo odottavan BUY LIMIT -toimeksiannon
- Toimeksianto laukeaa, kun ASK-hinta laskee määritettyyn tasoon
- Muuntuu automaattisesti BUY-positioksi lauetessaan
- Toimeksianto pysyy odottavana, kunnes se laukeaa tai peruutetaan

**Keskeinen toiminta:**

- BUY LIMIT -hinnan on oltava nykyisen ASK:n alapuolella
- Toimeksianto toteutuu vain määritetyllä hinnalla tai paremmalla
- Käytetään ostamiseen matalammalla hinnalla (osta dippi)
- Ei käytä slippagea (limit-toimeksianto täyttyy täsmälleen määritetyllä hinnalla)

---

## ⚡ Konepellin alla

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar kutsuu Service.place_order()-metodia pyynnöllä
3. Service välittää Account.order_send()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Sugar varmistaa returned_code == 10009 (TRADE_RETCODE_DONE)
6. Palauttaa toimeksiannon ticketin kentästä result.order
7. Toimeksianto pysyy odottavana terminaalissa, kunnes hinta saavutetaan

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `buy_limit()`-metodia, kun:**

- haluat ostaa matalammalla hinnalla (odota pullbackia)
- suunnittelet sisäänmenoa ennen kuin hinta saavuttaa tason
- vältät spreadin maksamista välittömässä toteutuksessa
- toteutat osta dippi -strategiaa

**Älä käytä, kun:**

- tarvitset position välittömästi (käytä `buy_market()`)
- haluat ostaa nykyhinnan yläpuolella (käytä `buy_stop()`)
- hinta ei ehkä koskaan saavuta limit-tasoa (harkitse markkinatoimeksiantoa)

---

## 🔗 Esimerkit

### Esimerkki 1: perustason Buy Limit -toimeksianto

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen ASK: 1.0850
    # Aseta BUY LIMIT hintaan 1.0840 (nykyhinnan alapuolella)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT -toimeksianto asetettu: #{ticket}")

# Tuloste:
# BUY LIMIT -toimeksianto asetettu: #123456791
```

### Esimerkki 2: useita limit-toimeksiantoja (grid-kaupankäynti)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen hinta: 1.0850
    # Aseta BUY LIMIT -toimeksiantoja useille tasoille
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Toimeksianto #{ticket} hintaan {price}")

    print(f"Asetettuja toimeksiantoja yhteensä: {len(tickets)}")
```

### Esimerkki 3: ehdollinen limit-toimeksianto

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hae nykyinen hinta
    ask = await sugar.get_ask()

    # Aseta limit 20 pips nykyhinnan alapuolelle
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips alapuolella

    # Varmista, että hinta on järkevä
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT asetettu hintaan {limit_price}")
    else:
        print("Laskettu limit-hinta ei kelpaa")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: hinta nykyisen ASK:n yläpuolella**
```python
# VIRHE: BUY LIMIT -hinnan on oltava nykyhinnan ALAPUOLELLA
# Nykyinen ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Nykyhinnan yläpuolella
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Ratkaisu:** varmista, että limit-hinta on nykyisen ASK:n alapuolella
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (nykyhinnan alapuolella)
ticket = await sugar.buy_limit(price=limit_price)
```

**Sudenkuoppa 2: väärä hintamuoto**
```python
# VIRHE: käytetään pipsejä hinnan sijaan
ticket = await sugar.buy_limit(price=20)  # VÄÄRIN: 20 ei ole hinta
```

**Ratkaisu:** käytä todellista hintaa, ei pipsejä
```python
# Hae ensin nykyinen hinta
ask = await sugar.get_ask()  # 1.0850

# Laske tavoitehinta
target = ask - 0.0020  # 20 pips alapuolella EURUSD:lle

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Vinkit

**Vinkki 1: käytä symbolin digits-arvoa hinnan tarkkuuteen**
```python
# Varmista, että hinnalla on oikea määrä desimaaleja
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Pyöristä limit-hinta symbolin digits-arvon mukaan
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Vinkki 2: seuraa odottavia toimeksiantoja**
```python
# Aseta limit-toimeksianto
ticket = await sugar.buy_limit(price=1.0840)

# Tarkista, onko toimeksianto yhä odottava vai täyttynyt
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Toimeksianto {ticket} yhä odottava")
        break
else:
    print(f"Toimeksianto {ticket} täyttyi (muuttui positioksi)")
```

**Vinkki 3: yhdistä Stop Lossiin**
```python
# Aseta limit-toimeksianto ja lisää SL, kun se on täyttynyt
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Odota, että toimeksianto täyttyy (muuttuu positioksi)
# Lisää sitten stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Toimeksianto ei ole vielä täyttynyt")
```

---

## 📚 Katso myös

- [sell_limit](sell_limit.md) - Aseta odottava SELL LIMIT -toimeksianto
- [buy_stop](buy_stop.md) - Aseta odottava BUY STOP -toimeksianto
- [buy_market](buy_market.md) - Avaa BUY-positio välittömästi
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT SL/TP:llä
