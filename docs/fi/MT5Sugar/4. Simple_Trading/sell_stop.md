# Aseta SELL STOP -toimeksianto (`sell_stop`)

> **Sugar-metodi:** asettaa odottavan SELL STOP -toimeksiannon myydäkseen nykyhinnan alapuolella (alasmurtosisäänmeno).

**API-tiedot:**

* **Metodi:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Palauttaa:** toimeksiannon ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def sell_stop(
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
| `price` | `float` | Kyllä | `0.0` | Stop-hinta (oltava nykyisen BID:n ALAPUOLELLA) |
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

- Luo odottavan SELL STOP -toimeksiannon
- Toimeksianto laukeaa, kun BID-hinta laskee määritettyyn tasoon
- Muuntuu automaattisesti SELL-positioksi lauetessaan
- Toimeksianto pysyy odottavana, kunnes se laukeaa tai peruutetaan

**Keskeinen toiminta:**

- SELL STOP -hinnan on oltava nykyisen BID:n alapuolella
- Käytetään alasmurtokaupankäyntiin (myy, kun hinta murtaa tukitason)
- Toteutuu markkinahintaan, kun stop-hinta saavutetaan (ei täsmälleen määritetyllä hinnalla)
- Hyödyllinen trendinseuranta- ja tuen alasmurtostrategioissa

---

## ⚡ Konepellin alla

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_SELL_STOP
2. Sugar kutsuu Service.place_order()-metodia pyynnöllä
3. Service välittää Account.order_send()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Sugar varmistaa returned_code == 10009 (TRADE_RETCODE_DONE)
6. Palauttaa toimeksiannon ticketin kentästä result.order
7. Toimeksianto pysyy odottavana, kunnes hinta saavuttaa stop-tason

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `sell_stop()`-metodia, kun:**

- käyt kauppaa alasmurroista tukitason alapuolella
- seuraat laskevaa trendiä (myy momentumia)
- haluat mennä sisään vain, jos hinta vahvistaa suunnan
- toteutat alasmurtostrategioita

**Älä käytä, kun:**

- tarvitset position välittömästi (käytä `sell_market()`)
- haluat myydä korkeammalla hinnalla (käytä `sell_limit()`)
- hinta voi kääntyä ennen stop-tason saavuttamista
- vaihtelevilla markkinoilla (väärät alasmurrot)

---

## 🔗 Esimerkit

### Esimerkki 1: perustason alasmurtosisäänmeno

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen BID: 1.0850
    # Tukitaso 1.0830
    # Aseta SELL STOP tukitason alapuolelle
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP -toimeksianto asetettu: #{ticket}")

# Tuloste:
# SELL STOP -toimeksianto asetettu: #123456794
```

### Esimerkki 2: useita tukitasoja

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen hinta: 1.0850
    # Keskeiset tukitasot
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Aseta SELL STOP hieman kunkin tukitason alapuolelle
        stop_price = support - 0.0005  # 5 pips alapuolella

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP hintaan {stop_price}: #{ticket}")

    print(f"Alasmurtotoimeksiantoja yhteensä: {len(tickets)}")
```

### Esimerkki 3: trendinseuranta SELL STOPilla

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hae nykyinen pohja
    bid = await sugar.get_bid()

    # Aseta SELL STOP 20 pips nykyhinnan alapuolelle
    # (menee sisään vain, jos laskutrendi jatkuu)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips alapuolella

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP hintaan {stop_price} (vahvistaa laskutrendin)")
    print(f"Toimeksianto: #{ticket}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: hinta nykyisen BID:n yläpuolella**
```python
# VIRHE: SELL STOP -hinnan on oltava nykyhinnan ALAPUOLELLA
# Nykyinen BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Nykyhinnan yläpuolella
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Ratkaisu:** varmista, että stop-hinta on nykyisen BID:n alapuolella
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (nykyhinnan alapuolella)
ticket = await sugar.sell_stop(price=stop_price)
```

**Sudenkuoppa 2: SELL STOPin ja SELL LIMITin sekoittaminen**
```python
# SELL LIMIT: myy nykyhinnan YLÄPUOLELLA (parempi hinta)
# SELL STOP: myy nykyhinnan ALAPUOLELLA (alasmurto)

# Nykyinen hinta: 1.0850

# LIMIT: myy, jos hinta nousee tasoon 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: myy, jos hinta laskee tasoon 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Sudenkuoppa 3: väärät alasmurrot**
```python
# Hinta koskettaa stop-tasoa ja kääntyy sitten
# Toimeksianto laukeaa tasossa 1.0830, sitten hinta nousee tasoon 1.0850
# Tulos: välitön tappio

# Stop-toimeksianto asetettu tasoon 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Hinta piikittää tasoon 1.0829 (laukaisee toimeksiannon)
# Hinta nousee takaisin tasoon 1.0850 (tappio)
```

**Ratkaisu:** aseta stop merkittävän tason taakse puskurilla
```python
# Lisää puskuri tukitason alapuolelle
support = 1.0830
buffer = 0.0005  # 5 pips puskuri

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Vinkit

**Vinkki 1: käytä päivän pohjan kanssa**
```python
# Alasmurtostrategia: myy eilisen pohjan alapuolella
yesterday_low = 1.0835

# Aseta SELL STOP 5 pips alapuolelle
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Vinkki 2: yhdistä useisiin aikajaksoihin**
```python
# Aseta SELL STOP tukitason alapuolelle useilla aikajaksoilla
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Käytä vahvinta (matalinta) tukitasoa
main_support = min(h4_support, h1_support, m15_support)

# Aseta vahvimman tukitason alapuolelle
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Katso myös

- [buy_stop](buy_stop.md) - Aseta odottava BUY STOP -toimeksianto
- [sell_limit](sell_limit.md) - Aseta odottava SELL LIMIT -toimeksianto
- [sell_market](sell_market.md) - Avaa SELL-positio välittömästi

