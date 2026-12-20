# Avaa BUY-positio markkinahintaan (`buy_market`)

> **Sugar-metodi:** avaa BUY-position nykyiseen markkinahintaan yhdellä kutsulla.

**API-tiedot:**

* **Metodi:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Palauttaa:** position ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Trading-symboli (käyttää oletusta, jos ei määritetty) |
| `volume` | `float` | Ei | `0.01` | Position volyymi loteissa |
| `comment` | `str` | Ei | `""` | Toimeksiannon kommentti (näkyy terminaalissa) |
| `magic` | `int` | Ei | `0` | Magic-numero toimeksiannon tunnistamiseen |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `int` | Position ticket-numero (yksilöllinen tunniste) |

**Nostaa:**

- `ValueError`, jos symbolia ei määritetä eikä oletusta ole asetettu
- `RuntimeError`, jos toimeksiannon toteutus epäonnistuu (returned_code != 10009)

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Hakee nykyisen ASK-hinnan terminaalista
- Luo BUY-markkinatoimeksiantopyynnön
- Toteuttaa toimeksiannon 10 points slippage-toleranssilla
- Palauttaa ticket-numeron onnistuessa

**Keskeinen toiminta:**

- BUY = voittoa, kun hinta NOUSEE
- Käyttää ASK-hintaa (korkeampi hinta)
- Oletus-slippage: 10 points
- Nostaa poikkeuksen, jos toimeksianto epäonnistuu
- Positio avautuu välittömästi markkinahintaan

---

## ⚡ Konepellin alla

```
MT5Sugar.buy_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar hakee nykyisen tickin Service-kerroksen kautta
2. Sugar rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_BUY
3. Sugar kutsuu Service.place_order()-metodia pyynnöllä
4. Service välittää Account.order_send()-metodille
5. Account lähettää gRPC-pyynnön terminaaliin
6. Sugar varmistaa returned_code == 10009 (TRADE_RETCODE_DONE)
7. Palauttaa ticket-numeron kentästä result.order

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `buy_market()`-metodia, kun:**

- odotat hinnan NOUSEVAN
- tarvitset position välittömän toteutuksen
- et tarvitse Stop Lossia tai Take Profitia (yksinkertainen sisäänmeno)
- rakennat perustason kaupankäyntistrategioita

**Älä käytä, kun:**

- tarvitset SL/TP:n sisäänmenossa (käytä `buy_market_with_sltp()`)
- haluat mennä sisään tietyllä hinnalla (käytä `buy_limit()` tai `buy_stop()`)
- markkina on kiinni tai epälikvidi
- hinta liikkuu liian nopeasti (harkitse odottavia toimeksiantoja)

---

## 🔗 Esimerkit

### Esimerkki 1: perustason BUY-positio

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa BUY-positio oletusvolyymillä (0.01 lottia)
    ticket = await sugar.buy_market()
    print(f"Positio avattu: #{ticket}")

# Tuloste:
# Positio avattu: #123456789
```

### Esimerkki 2: BUY mukautetuilla parametreilla

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa 0.1 lotin BUY-positio GBPUSD:lle
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Esimerkki 3: virheiden käsittely

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Onnistui! Ticket: {ticket}")

        # Hae nykyinen saldo kaupan jälkeen
        balance = await sugar.get_balance()
        print(f"Uusi saldo: ${balance}")

    except RuntimeError as e:
        print(f"Toimeksianto epäonnistui: {e}")
        # Käsittele epäonnistuminen (esim. riittämätön marginaali, markkina kiinni)
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: symbolia ei määritetty**
```python
# VIRHE: oletussymbolia ei asetettu
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Nostaa ValueError-virheen
```

**Ratkaisu:** aseta aina oletus tai anna symboli eksplisiittisesti
```python
# Vaihtoehto 1: aseta oletus
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Vaihtoehto 2: anna eksplisiittisesti
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Sudenkuoppa 2: riittämätön marginaali**
```python
# VIRHE: yritetään avata positio, joka on suurempi kuin tilin marginaali sallii
try:
    ticket = await sugar.buy_market(volume=10.0)  # Liian suuri
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Ratkaisu:** tarkista vapaa marginaali ennen kaupankäyntiä
```python
free_margin = await sugar.get_free_margin()
# Laske turvallinen volyymi vapaan marginaalin perusteella
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Sudenkuoppa 3: markkina kiinni**
```python
# VIRHE: yritetään käydä kauppaa viikonloppuna tai pyhäpäivinä
try:
    ticket = await sugar.buy_market()  # Markkina kiinni
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Ratkaisu:** tarkista markkina-ajat tai käsittele hallitusti
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Markkina kiinni, yritetään myöhemmin uudelleen")
    else:
        raise
```

---

## Vinkit

**Vinkki 1: tallenna ticket myöhempiä operaatioita varten**
```python
# Avaa positio ja tallenna ticket
ticket = await sugar.buy_market(volume=0.1)

# Myöhemmin: sulje tämä tietty positio
await sugar.close_position(ticket)
```

**Vinkki 2: käytä magic-numeroita kauppojen ryhmittelyyn**
```python
# Strategian 1 kaupat käyttävät magic-numeroa 1000
ticket1 = await sugar.buy_market(magic=1000)

# Strategian 2 kaupat käyttävät magic-numeroa 2000
ticket2 = await sugar.buy_market(magic=2000)

# Sulje vain strategian 1 kaupat suodattamalla magic-numeron mukaan
```

**Vinkki 3: tarkista hinta ennen avaamista**
```python
# Varmista, että sisäänmenohinta on järkevä
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Käy kauppaa vain, jos spread on järkevä
if spread < 0.0005:  # 5 pips EURUSD:lle
    ticket = await sugar.buy_market()
else:
    print(f"Spread liian leveä: {spread}")
```

---

## 📚 Katso myös

- [sell_market](sell_market.md) - Avaa SELL-positio markkinahintaan
- [buy_limit](buy_limit.md) - Aseta odottava BUY LIMIT -toimeksianto
- [buy_stop](buy_stop.md) - Aseta odottava BUY STOP -toimeksianto
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Avaa BUY SL/TP:llä
- [close_position](../6.%20Position_Management/close_position.md) - Sulje positio ticketin perusteella
