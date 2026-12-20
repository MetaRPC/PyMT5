# Aseta SELL LIMIT SL/TP:llä (`sell_limit_with_sltp`)

> **Sugar-metodi:** asettaa odottavan SELL LIMIT -toimeksiannon Stop Lossilla ja Take Profitilla.

**API-tiedot:**

* **Metodi:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Palauttaa:** toimeksiannon ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `price` | `float` | Kyllä | `0.0` | Limit-hinta (oltava nykyisen BID:n YLÄPUOLELLA) |
| `sl` | `Optional[float]` | Ei | `None` | Stop Loss -hinta (absoluuttinen hinta) |
| `tp` | `Optional[float]` | Ei | `None` | Take Profit -hinta (absoluuttinen hinta) |
| `sl_pips` | `Optional[float]` | Ei | `None` | Stop Loss pipseinä sisäänmenosta (vaihtoehto sl:lle) |
| `tp_pips` | `Optional[float]` | Ei | `None` | Take Profit pipseinä sisäänmenosta (vaihtoehto tp:lle) |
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

- Asettaa SELL LIMIT -toimeksiannon nykyhinnan yläpuolelle
- Asettaa SL/TP:n odottavaan toimeksiantoon
- Kun toimeksianto täyttyy, SL/TP aktivoituu automaattisesti
- Tukee sekä absoluuttisia hintoja että pipsejä sisäänmenosta

**Keskeinen toiminta:**

- SELL LIMIT -hinnan on oltava nykyisen BID:n yläpuolella
- SL/TP lasketaan sisäänmenohinnasta (ei nykyhinnasta)
- SELL: SL sisäänmenon yläpuolella, TP sisäänmenon alapuolella
- Pips-laskenta käyttää sisäänmenohintaa viitteenä
- Toimeksianto pysyy odottavana, kunnes hinta saavutetaan

---

## ⚡ Konepellin alla

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar varmistaa sisäänmenohinta-parametrin
2. Jos sl_pips tai tp_pips annetaan, hakee symbolin tiedot point-arvoa varten
3. Laskee SL/TP:n sisäänmenohinnasta: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_SELL_LIMIT ja SL/TP:llä
5. Lähettää toimeksiannon Service → Account → gRPC -ketjun kautta
6. Palauttaa toimeksiannon ticketin, toimeksianto pysyy odottavana

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `sell_limit_with_sltp()`-metodia, kun:**

- haluat myydä korkeammalla hinnalla automaattisella riskienhallinnalla
- suunnittelet sisäänmenoa ennalta määritetyllä SL/TP:llä
- myy nousu -strategia suojauksella
- asetat toimeksiantoja ennen markkinan liikkeitä

**Älä käytä, kun:**

- tarvitset välittömän sisäänmenon (käytä `sell_market_with_sltp()`)
- haluat muokata SL/TP:tä toimeksiannon täytyttyä
- hinta ei ehkä koskaan saavuta limit-tasoa

---

## 🔗 Esimerkit

### Esimerkki 1: myy nousu pips-suojauksella

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen BID: 1.0850
    # Aseta SELL LIMIT hintaan 1.0870 SL/TP:llä
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips sisäänmenon 1.0870 yläpuolella
        tp_pips=100,  # 100 pips sisäänmenon 1.0870 alapuolella
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT -toimeksianto: #{ticket} hintaan 1.0870")
    print(f"Täyttyessä: SL=1.0920, TP=1.0770")
```

### Esimerkki 2: sisäänmeno vastustasolla

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Vastustaso 1.0900
    resistance = 1.0900

    # Aseta SELL LIMIT vastustasolle absoluuttisella SL/TP:llä
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips vastustason yläpuolella
        tp=resistance - 0.0100,  # TP 100 pips alapuolella
        comment="Resistance rejection"
    )

    print(f"Toimeksianto vastustasolla {resistance}: #{ticket}")
```

### Esimerkki 3: voittotavoitteiden tikapuut

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa ensin SELL-positio
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Aseta sitten SELL LIMIT -toimeksiantoja voittotavoitteiksi
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: sulje 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: sulje 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: sulje 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Voittotavoite #{ticket} hintaan {entry}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: sisäänmenohinta nykyisen BID:n alapuolella**
```python
# VIRHE: SELL LIMIT -hinnan on oltava nykyhinnan YLÄPUOLELLA
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Nykyisen BID:n alapuolella
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Ratkaisu:** varmista, että limit-hinta on nykyisen BID:n yläpuolella
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (yläpuolella)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Sudenkuoppa 2: väärä SL/TP-suunta SELLille**
```python
# VIRHE: SL sisäänmenon alapuolella, TP sisäänmenon yläpuolella (väärinpäin!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # VÄÄRIN: sisäänmenon alapuolella
    tp=1.0900   # VÄÄRIN: sisäänmenon yläpuolella
)
```

**Ratkaisu:** SELL = SL yläpuolella, TP alapuolella
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Sisäänmenon yläpuolella (1.0920)
    tp=entry - 0.0100   # Sisäänmenon alapuolella (1.0770)
)
```

**Sudenkuoppa 3: laskeminen nykyhinnasta sisäänmenon sijaan**
```python
# VÄÄRIN: SL/TP suhteessa nykyhintaan, ei sisäänmenoon
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # VÄÄRIN: nykyhinnasta (1.0900)
    tp=bid - 0.0100   # VÄÄRIN: nykyhinnasta (1.0750)
)
# Kun toimeksianto täyttyy tasolla 1.0870, SL on vain 30 pips päässä!
```

**Ratkaisu:** käytä pipsejä tai laske sisäänmenohinnasta
```python
entry = 1.0870

# Vaihtoehto 1: käytä pipsejä (automaattinen)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips sisäänmenosta
    tp_pips=100   # 100 pips sisäänmenosta
)

# Vaihtoehto 2: laske sisäänmenosta
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Sisäänmenosta
    tp=entry - 0.0100   # Sisäänmenosta
)
```

---

## Vinkit

**Vinkki 1: aseta toimeksiantoja ennakolta avaintasoille**
```python
# Aseta toimeksiantoja ennen kuin markkina saavuttaa vastustason
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Asetettiin {len(tickets)} vastustaso-toimeksiantoa")
```

**Vinkki 2: dynaaminen SL sisäänmenon etäisyyden perusteella**
```python
# Tiukempi SL lähempiä tavoitteita varten
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Lähellä oleva tavoite = tiukka SL
    (1.0880, 40),  # Keskietäisyyden tavoite = keskitason SL
    (1.0900, 50)   # Kaukainen tavoite = leveämpi SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Vinkki 3: yhdistä position skaalaukseen**
```python
# Avaa pieni positio, lisää lisää limit-toimeksiannoilla
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Lisää lisää, jos hinta nousee vastustasolle
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips yläpuolella
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Alkuperäinen: #{initial}, Lisäys: #{add_on}")
```

---

## 📚 Katso myös

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT SL/TP:llä
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL markkinahintaan SL/TP:llä
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT ilman SL/TP:tä
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Muokkaa SL/TP:tä täytön jälkeen
