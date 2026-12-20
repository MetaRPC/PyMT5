# Aseta BUY LIMIT SL/TP:llä (`buy_limit_with_sltp`)

> **Sugar-metodi:** asettaa odottavan BUY LIMIT -toimeksiannon Stop Lossilla ja Take Profitilla.

**API-tiedot:**

* **Metodi:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Palauttaa:** toimeksiannon ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Kyllä | `0.0` | Limit-hinta (oltava nykyisen ASK:n ALAPUOLELLA) |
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

- Asettaa BUY LIMIT -toimeksiannon nykyhinnan alapuolelle
- Asettaa SL/TP:n odottavaan toimeksiantoon
- Kun toimeksianto täyttyy, SL/TP aktivoituu automaattisesti
- Tukee sekä absoluuttisia hintoja että pipsejä sisäänmenosta

**Keskeinen toiminta:**

- BUY LIMIT -hinnan on oltava nykyisen ASK:n alapuolella
- SL/TP lasketaan sisäänmenohinnasta (ei nykyhinnasta)
- BUY: SL sisäänmenon alapuolella, TP sisäänmenon yläpuolella
- Pips-laskenta käyttää sisäänmenohintaa viitteenä
- Toimeksianto pysyy odottavana, kunnes hinta saavutetaan

---

## ⚡ Konepellin alla

```
MT5Sugar.buy_limit_with_sltp()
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
3. Laskee SL/TP:n sisäänmenohinnasta: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_BUY_LIMIT ja SL/TP:llä
5. Lähettää toimeksiannon Service → Account → gRPC -ketjun kautta
6. Palauttaa toimeksiannon ticketin, toimeksianto pysyy odottavana

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `buy_limit_with_sltp()`-metodia, kun:**

- haluat ostaa matalammalla hinnalla automaattisella riskienhallinnalla
- suunnittelet sisäänmenoa ennalta määritetyllä SL/TP:llä
- osta dippi -strategia suojauksella
- asetat toimeksiantoja ennen markkinan liikkeitä

**Älä käytä, kun:**

- tarvitset välittömän sisäänmenon (käytä `buy_market_with_sltp()`)
- haluat muokata SL/TP:tä toimeksiannon täytyttyä
- hinta ei ehkä koskaan saavuta limit-tasoa

---

## 🔗 Esimerkit

### Esimerkki 1: osta dippi pips-suojauksella

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen ASK: 1.0850
    # Aseta BUY LIMIT hintaan 1.0840 SL/TP:llä
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips sisäänmenon 1.0840 alapuolella
        tp_pips=100,  # 100 pips sisäänmenon 1.0840 yläpuolella
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT -toimeksianto: #{ticket} hintaan 1.0840")
    print(f"Täyttyessä: SL=1.0790, TP=1.0940")
```

### Esimerkki 2: sisäänmeno tukitasolla

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Tukitaso 1.0820
    support = 1.0820

    # Aseta BUY LIMIT tukitasolle absoluuttisella SL/TP:llä
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips tukitason alapuolella
        tp=support + 0.0100,  # TP 100 pips yläpuolella
        comment="Support bounce"
    )

    print(f"Toimeksianto tukitasolla {support}: #{ticket}")
```

### Esimerkki 3: grid-kaupankäynti suojauksella

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen ASK: 1.0850
    # Aseta grid BUY LIMIT -toimeksiantoja alapuolelle
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid-toimeksianto #{ticket} hintaan {entry_price}")

    print(f"Grid-toimeksiantoja yhteensä: {len(tickets)}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: nykyhinnan käyttö SL/TP-laskennassa**
```python
# VÄÄRIN: lasketaan SL/TP nykyhinnasta
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# VIRHE: SL/TP:n tulisi olla suhteessa sisäänmenoon (1.0840), ei nykyhintaan (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # VÄÄRIN: perustuu nykyhintaan
    tp=ask + 0.0100   # VÄÄRIN: perustuu nykyhintaan
)
```

**Ratkaisu:** laske SL/TP sisäänmenohinnasta tai käytä pipsejä
```python
entry_price = 1.0840

# Vaihtoehto 1: käytä pipsejä (automaattinen laskenta sisäänmenosta)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Vaihtoehto 2: laske sisäänmenohinnasta
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Sisäänmenosta
    tp=entry_price + 0.0100   # Sisäänmenosta
)
```

**Sudenkuoppa 2: sisäänmenohinta nykyisen ASK:n yläpuolella**
```python
# VIRHE: BUY LIMIT -hinnan on oltava nykyhinnan ALAPUOLELLA
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Nykyisen ASK:n yläpuolella
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Ratkaisu:** varmista, että limit-hinta on nykyisen ASK:n alapuolella
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (alapuolella)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Sudenkuoppa 3: SL/TP-suunnan unohtaminen**
```python
# VIRHE: SL sisäänmenon yläpuolella, TP sisäänmenon alapuolella (väärinpäin!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # VÄÄRIN: sisäänmenon yläpuolella
    tp=1.0830   # VÄÄRIN: sisäänmenon alapuolella
)
```

**Ratkaisu:** BUY = SL alapuolella, TP yläpuolella
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Sisäänmenon alapuolella
    tp=entry + 0.0100   # Sisäänmenon yläpuolella
)
```

---

## Vinkit

**Vinkki 1: käytä pipsejä selkeisiin toimeksiantoihin**
```python
# Pipsit laskevat oikean SL/TP:n automaattisesti sisäänmenosta
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # On 1.0790
    tp_pips=100,  # On 1.0940
    comment="Clean setup"
)
```

**Vinkki 2: aseta toimeksiantoja ennen tunnettuja tasoja**
```python
# Talouskalenteri: tukitaso 1.0820
# Aseta toimeksianto ennen kuin markkina saavuttaa tason
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Toimeksianto odottaa, kunnes hinta laskee tasoon 1.0820
```

**Vinkki 3: tarkista toimeksiannon tila myöhemmin**
```python
# Aseta toimeksianto
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Myöhemmin: tarkista, onko täyttynyt
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Toimeksianto #{ticket} täyttyi ja on nyt positio")
        break

if not filled:
    print(f"Toimeksianto #{ticket} yhä odottava")
```

---

## 📚 Katso myös

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT SL/TP:llä
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY markkinahintaan SL/TP:llä
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT ilman SL/TP:tä
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Muokkaa SL/TP:tä täytön jälkeen
