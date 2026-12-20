# Avaa SELL-positio SL/TP:llä (`sell_market_with_sltp`)

> **Sugar-metodi:** avaa SELL-position markkinahintaan Stop Lossilla ja Take Profitilla yhdellä kutsulla.

**API-tiedot:**

* **Metodi:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Palauttaa:** position ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Ei | `0.01` | Position volyymi loteissa |
| `sl` | `Optional[float]` | Ei | `None` | Stop Loss -hinta (absoluuttinen hinta) |
| `tp` | `Optional[float]` | Ei | `None` | Take Profit -hinta (absoluuttinen hinta) |
| `sl_pips` | `Optional[float]` | Ei | `None` | Stop Loss pipseinä (vaihtoehto sl:lle) |
| `tp_pips` | `Optional[float]` | Ei | `None` | Take Profit pipseinä (vaihtoehto tp:lle) |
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

- Avaa SELL-position nykyiseen BID-hintaan
- Asettaa Stop Lossin ja Take Profitin automaattisesti
- Tukee sekä absoluuttisia hintoja että pips-merkintää
- Laskee SL/TP:n pipseistä symbolin point-arvon avulla

**Keskeinen toiminta:**

- SELL: SL sisäänmenon yläpuolella, TP sisäänmenon alapuolella
- Voi käyttää absoluuttisia hintoja (sl, tp) TAI pipsejä (sl_pips, tp_pips)
- Pips-laskenta: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Hakee symbolin tiedot, jos pipsejä käytetään
- Oletus-slippage: 10 points

---

## ⚡ Konepellin alla

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar hakee nykyisen tickin (BID-hinta)
2. Jos sl_pips tai tp_pips annetaan, hakee symbolin tiedot point-arvoa varten
3. Laskee SL/TP-hinnat: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Rakentaa OrderSendRequest-pyynnön kentillä stop_loss ja take_profit
5. Lähettää toimeksiannon Service → Account → gRPC -ketjun kautta
6. Palauttaa ticket-numeron onnistuessa

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `sell_market_with_sltp()`-metodia, kun:**

- tarvitset riskienhallinnan sisäänmenosta alkaen (SL/TP vaaditaan)
- haluat asettaa SL/TP:n pipseinä (helpompaa kuin hintojen laskeminen)
- toteutat automatisoituja strategioita kiinteällä riski/tuotto-suhteella
- odotat hinnan laskevan määritellyllä riskillä

**Älä käytä, kun:**

- haluat lisätä SL/TP:n myöhemmin (käytä `sell_market()` ja sitten `modify_position_sltp()`)
- tarvitset monimutkaista toimeksiannon muokkauslogiikkaa
- SL/TP:tä ei vaadita aluksi

---

## 🔗 Esimerkit

### Esimerkki 1: pipsien käyttö (suositeltu)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa SELL 50 pips SL:llä ja 100 pips TP:llä
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips sisäänmenon yläpuolella
        tp_pips=100,  # Take Profit 100 pips sisäänmenon alapuolella
        comment="1:2 risk/reward"
    )

    print(f"SELL-positio avattu: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Tuloste:
# SELL-positio avattu: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Esimerkki 2: absoluuttisten hintojen käyttö

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hae nykyinen hinta
    bid = await sugar.get_bid()  # 1.0850

    # Avaa SELL tietyillä SL/TP-hinnoilla
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss tasolla 1.0900 (sisäänmenon yläpuolella)
        tp=1.0750,  # Take Profit tasolla 1.0750 (sisäänmenon alapuolella)
        comment="Resistance/Support levels"
    )

    print(f"SELL hintaan {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Esimerkki 3: laskutrendistrategia

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Tarkista, ollaanko laskutrendissä (yksinkertaistettu)
    bid = await sugar.get_bid()

    # Avaa SELL jatkoa odottaen
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Tiukka stop
        tp_pips=120,  # 3x tuotto
        comment="Downtrend continuation"
    )

    print(f"SELL-positio: #{ticket}")
    print(f"Riski/tuotto: 1:3")

    # Seuraa positiota
    floating_profit = await sugar.get_floating_profit()
    print(f"Nykyinen P&L: ${floating_profit:.2f}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: väärä SL/TP-suunta SELLille**
```python
# VIRHE: SL sisäänmenon alapuolella, TP sisäänmenon yläpuolella (väärinpäin!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # VÄÄRIN: SL sisäänmenon alapuolella
    tp=1.0900   # VÄÄRIN: TP sisäänmenon yläpuolella
)
# Toimeksianto todennäköisesti epäonnistuu tai laukeaa välittömästi
```

**Ratkaisu:** muista SELL: SL yläpuolella, TP alapuolella
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Oikein: SL sisäänmenon yläpuolella (50 pips)
    tp=1.0750   # Oikein: TP sisäänmenon alapuolella (100 pips)
)
```

**Sudenkuoppa 2: BUYn ja SELLin SL/TP-logiikan sekoittaminen**
```python
# BUY: SL alapuolella, TP yläpuolella
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips sisäänmenon ALAPUOLELLA
    tp_pips=100  # 100 pips sisäänmenon YLÄPUOLELLA
)

# SELL: SL yläpuolella, TP alapuolella (päinvastoin!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips sisäänmenon YLÄPUOLELLA
    tp_pips=100  # 100 pips sisäänmenon ALAPUOLELLA
)
```

**Sudenkuoppa 3: samojen absoluuttisten hintojen käyttö useissa kaupoissa**
```python
# VIRHE: markkina liikkui, vanhat SL/TP-hinnat eivät kelpaa
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 tunnin kuluttua hinta on 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Yhä kelvollinen, mutta hyvin kaukana (100 pips!)
    tp=1.0750   # Jo saavutettu! Toimeksianto epäonnistuu
)
```

**Ratkaisu:** käytä pipsejä yhdenmukaiseen toimintaan
```python
# Toimii nykyhinnasta riippumatta
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Myöhemminkin toimii oikein
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Vinkit

**Vinkki 1: trailing-SELL parantuvalla sisäänmenolla**
```python
# Jos hinta laskee, odota parempaa sisäänmenoa
initial_bid = await sugar.get_bid()  # 1.0850

# Odota 60 sekuntia
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Parempi sisäänmeno (hinta laski)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Vinkki 2: yhdistä vastustasoihin**
```python
# Myy vastustasolla SL:llä vastustason yläpuolella
resistance = 1.0900
bid = await sugar.get_bid()

# Käy kauppaa vain, jos lähellä vastustasoa
if abs(bid - resistance) < 0.0010:  # 10 pips sisällä
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips vastustason yläpuolella
        tp=resistance - 0.0100,  # TP 100 pips alapuolella
        comment="Sell at resistance"
    )
```

**Vinkki 3: skaalaa sisään useilla positioilla**
```python
# Avaa useita SELL-positioita eri TP-tasoilla
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Avattiin {len(tickets)} skaalattua positiota")
```

---

## 📚 Katso myös

- [buy_market_with_sltp](buy_market_with_sltp.md) - Avaa BUY SL/TP:llä
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT SL/TP:llä
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Avaa SELL ilman SL/TP:tä
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Muokkaa SL/TP:tä avaamisen jälkeen
