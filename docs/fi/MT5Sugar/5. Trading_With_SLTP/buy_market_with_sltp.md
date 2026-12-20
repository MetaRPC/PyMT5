# Avaa BUY-positio SL/TP:llä (`buy_market_with_sltp`)

> **Sugar-metodi:** avaa BUY-position markkinahintaan Stop Lossilla ja Take Profitilla yhdellä kutsulla.

**API-tiedot:**

* **Metodi:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Palauttaa:** position ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def buy_market_with_sltp(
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

- Avaa BUY-position nykyiseen ASK-hintaan
- Asettaa Stop Lossin ja Take Profitin automaattisesti
- Tukee sekä absoluuttisia hintoja että pips-merkintää
- Laskee SL/TP:n pipseistä symbolin point-arvon avulla

**Keskeinen toiminta:**

- BUY: SL sisäänmenon alapuolella, TP sisäänmenon yläpuolella
- Voi käyttää absoluuttisia hintoja (sl, tp) TAI pipsejä (sl_pips, tp_pips)
- Pips-laskenta: `price ± (pips × point × 10)`
- Hakee symbolin tiedot, jos pipsejä käytetään
- Oletus-slippage: 10 points

---

## ⚡ Konepellin alla

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar hakee nykyisen tickin (ASK-hinta)
2. Jos sl_pips tai tp_pips annetaan, hakee symbolin tiedot point-arvoa varten
3. Laskee SL/TP-hinnat: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Rakentaa OrderSendRequest-pyynnön kentillä stop_loss ja take_profit
5. Lähettää toimeksiannon Service → Account → gRPC -ketjun kautta
6. Palauttaa ticket-numeron onnistuessa

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `buy_market_with_sltp()`-metodia, kun:**

- tarvitset riskienhallinnan sisäänmenosta alkaen (SL/TP vaaditaan)
- haluat asettaa SL/TP:n pipseinä (helpompaa kuin hintojen laskeminen)
- toteutat automatisoituja strategioita kiinteällä riski/tuotto-suhteella
- tarvitset position avattuna suojauksella välittömästi

**Älä käytä, kun:**

- haluat lisätä SL/TP:n myöhemmin (käytä `buy_market()` ja sitten `modify_position_sltp()`)
- tarvitset monimutkaista toimeksiannon muokkauslogiikkaa
- SL/TP:tä ei vaadita aluksi

---

## 🔗 Esimerkit

### Esimerkki 1: pipsien käyttö (suositeltu)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa BUY 50 pips SL:llä ja 100 pips TP:llä
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips sisäänmenon alapuolella
        tp_pips=100,  # Take Profit 100 pips sisäänmenon yläpuolella
        comment="1:2 risk/reward"
    )

    print(f"BUY-positio avattu: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Tuloste:
# BUY-positio avattu: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Esimerkki 2: absoluuttisten hintojen käyttö

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hae nykyinen hinta
    ask = await sugar.get_ask()  # 1.0850

    # Avaa BUY tietyillä SL/TP-hinnoilla
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss tasolla 1.0800
        tp=1.0950,  # Take Profit tasolla 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY hintaan {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Esimerkki 3: riskienhallintastrategia

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kiinteä riski: 1 % tilin saldosta
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1 % riski

    # Laske volyymi 50 pip SL:n perusteella
    # EURUSD:lle: 1 pip = $1 per 0.1 lottia
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Yksinkertaistettu

    # Avaa 1:2 riski/tuotto-suhteella
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x tuotto
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Positio: #{ticket}")
    print(f"Riski: ${risk_amount:.2f} (1 % summasta ${balance})")
    print(f"Volyymi: {volume:.2f} lottia")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: pipsien ja hintojen sekoittaminen**
```python
# VIRHE: älä sekoita sl/tp:tä ja sl_pips/tp_pips:iä
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absoluuttinen hinta
    tp_pips=100     # Pipsejä
)
# Molempia käytetään, tp_pips korvaa tp:n
```

**Ratkaisu:** käytä joko absoluuttisia TAI pipsejä, ei molempia
```python
# Vaihtoehto 1: kaikki pipseinä
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Vaihtoehto 2: kaikki absoluuttisina
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Sudenkuoppa 2: väärä SL/TP-suunta BUYlle**
```python
# VIRHE: SL sisäänmenon yläpuolella, TP sisäänmenon alapuolella (väärinpäin!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # VÄÄRIN: SL sisäänmenon yläpuolella
    tp=1.0800   # VÄÄRIN: TP sisäänmenon alapuolella
)
# Toimeksianto todennäköisesti epäonnistuu tai laukeaa välittömästi
```

**Ratkaisu:** muista BUY: SL alapuolella, TP yläpuolella
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Oikein: SL sisäänmenon alapuolella (50 pips)
    tp=1.0950   # Oikein: TP sisäänmenon yläpuolella (100 pips)
)
```

**Sudenkuoppa 3: SL/TP liian lähellä sisäänmenoa**
```python
# VIRHE: brokerin minimistop-tasoa ei noudateta
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Liian lähellä (brokerin minimi on 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Ratkaisu:** tarkista brokerin minimistop-taso
```python
# Käytä järkeviä SL/TP-etäisyyksiä
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Brokerin minimin yläpuolella
    tp_pips=40
)
```

---

## Vinkit

**Vinkki 1: nopea 1:2 riski/tuotto-suhde**
```python
# Aseta TP kaksinkertaiseksi SL:ään nähden 1:2 R/R:ää varten
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Vinkki 2: käytä pipsejä yhdenmukaiseen riskiin eri symboleilla**
```python
# Samat pip-arvot toimivat eri symboleilla
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol}-positio: #{ticket}")
```

**Vinkki 3: laske todellinen riskimäärä**
```python
# Tarkista todellinen dollaririski ennen kaupankäyntiä
sl_pips = 50
volume = 0.1

# EURUSD:lle: 1 pip ≈ $1 per 0.1 lottia
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Riski: ${risk_dollars} volyymillä {volume} lottia ja {sl_pips} pip SL:llä")

if risk_dollars <= 100:  # Enimmäisriskin tarkistus
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Katso myös

- [sell_market_with_sltp](sell_market_with_sltp.md) - Avaa SELL SL/TP:llä
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT SL/TP:llä
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Avaa BUY ilman SL/TP:tä
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Muokkaa SL/TP:tä avaamisen jälkeen
