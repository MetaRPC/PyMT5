# Aseta BUY STOP -toimeksianto (`buy_stop`)

> **Sugar-metodi:** asettaa odottavan BUY STOP -toimeksiannon ostaakseen nykyhinnan yläpuolella (läpimurtosisäänmeno).

**API-tiedot:**

* **Metodi:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Palauttaa:** toimeksiannon ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def buy_stop(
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
| `price` | `float` | Kyllä | `0.0` | Stop-hinta (oltava nykyisen ASK:n YLÄPUOLELLA) |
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

- Luo odottavan BUY STOP -toimeksiannon
- Toimeksianto laukeaa, kun ASK-hinta nousee määritettyyn tasoon
- Muuntuu automaattisesti BUY-positioksi lauetessaan
- Toimeksianto pysyy odottavana, kunnes se laukeaa tai peruutetaan

**Keskeinen toiminta:**

- BUY STOP -hinnan on oltava nykyisen ASK:n yläpuolella
- Käytetään läpimurtokaupankäyntiin (osta, kun hinta murtaa vastustason)
- Toteutuu markkinahintaan, kun stop-hinta saavutetaan (ei täsmälleen määritetyllä hinnalla)
- Hyödyllinen trendinseurantastrategioissa

---

## ⚡ Konepellin alla

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_BUY_STOP
2. Sugar kutsuu Service.place_order()-metodia pyynnöllä
3. Service välittää Account.order_send()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Sugar varmistaa returned_code == 10009 (TRADE_RETCODE_DONE)
6. Palauttaa toimeksiannon ticketin kentästä result.order
7. Toimeksianto pysyy odottavana, kunnes hinta saavuttaa stop-tason

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `buy_stop()`-metodia, kun:**

- käyt kauppaa läpimurroista vastustason yläpuolella
- seuraat nousevaa trendiä (osta momentumia)
- haluat mennä sisään vain, jos hinta vahvistaa suunnan
- toteutat läpimurtostrategioita

**Älä käytä, kun:**

- tarvitset position välittömästi (käytä `buy_market()`)
- haluat ostaa matalammalla hinnalla (käytä `buy_limit()`)
- hinta voi kääntyä ennen stop-tason saavuttamista
- vaihtelevilla markkinoilla (väärät läpimurrot)

---

## 🔗 Esimerkit

### Esimerkki 1: perustason läpimurtosisäänmeno

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen ASK: 1.0850
    # Vastustaso 1.0870
    # Aseta BUY STOP vastustason yläpuolelle
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP -toimeksianto asetettu: #{ticket}")

# Tuloste:
# BUY STOP -toimeksianto asetettu: #123456793
```

### Esimerkki 2: useita läpimurtotasoja

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen hinta: 1.0850
    # Keskeiset vastustasot
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Aseta BUY STOP hieman kunkin vastustason yläpuolelle
        stop_price = resistance + 0.0005  # 5 pips yläpuolella

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP hintaan {stop_price}: #{ticket}")

    print(f"Läpimurtotoimeksiantoja yhteensä: {len(tickets)}")
```

### Esimerkki 3: trendinseuranta BUY STOPilla

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hae nykyinen huippu
    ask = await sugar.get_ask()

    # Aseta BUY STOP 20 pips nykyhinnan yläpuolelle
    # (menee sisään vain, jos nousutrendi jatkuu)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips yläpuolella

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP hintaan {stop_price} (vahvistaa nousutrendin)")
    print(f"Toimeksianto: #{ticket}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: hinta nykyisen ASK:n alapuolella**
```python
# VIRHE: BUY STOP -hinnan on oltava nykyhinnan YLÄPUOLELLA
# Nykyinen ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Nykyhinnan alapuolella
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Ratkaisu:** varmista, että stop-hinta on nykyisen ASK:n yläpuolella
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (nykyhinnan yläpuolella)
ticket = await sugar.buy_stop(price=stop_price)
```

**Sudenkuoppa 2: BUY STOPin ja BUY LIMITin sekoittaminen**
```python
# BUY LIMIT: osta nykyhinnan ALAPUOLELLA (parempi hinta)
# BUY STOP: osta nykyhinnan YLÄPUOLELLA (läpimurto)

# Nykyinen hinta: 1.0850

# LIMIT: osta, jos hinta laskee tasoon 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: osta, jos hinta nousee tasoon 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Sudenkuoppa 3: väärät läpimurrot**
```python
# Hinta koskettaa stop-tasoa ja kääntyy sitten
# Toimeksianto laukeaa tasossa 1.0870, sitten hinta laskee tasoon 1.0850
# Tulos: välitön tappio

# Stop-toimeksianto asetettu tasoon 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Hinta piikittää tasoon 1.0871 (laukaisee toimeksiannon)
# Hinta laskee takaisin tasoon 1.0850 (tappio)
```

**Ratkaisu:** aseta stop merkittävän tason taakse puskurilla
```python
# Lisää puskuri vastustason yläpuolelle
resistance = 1.0870
buffer = 0.0005  # 5 pips puskuri

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Vinkit

**Vinkki 1: yhdistä Stop Lossiin**
```python
# Aseta BUY STOP ja suunnittele SL heti
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips sisäänmenon alapuolella

# Aseta toimeksianto
ticket = await sugar.buy_stop(price=stop_price)

# Kun toimeksianto täyttyy (muuttuu positioksi), lisää SL
# Seuraa ja muokkaa, kun positio avautuu
```

**Vinkki 2: käytä päivän huipun kanssa**
```python
# Läpimurtostrategia: osta eilisen huipun yläpuolella
yesterday_high = 1.0865

# Aseta BUY STOP 5 pips yläpuolelle
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Katso myös

- [sell_stop](sell_stop.md) - Aseta odottava SELL STOP -toimeksianto
- [buy_limit](buy_limit.md) - Aseta odottava BUY LIMIT -toimeksianto
- [buy_market](buy_market.md) - Avaa BUY-positio välittömästi
