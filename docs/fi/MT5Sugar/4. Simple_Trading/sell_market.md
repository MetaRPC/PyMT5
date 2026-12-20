# Avaa SELL-positio markkinahintaan (`sell_market`)

> **Sugar-metodi:** avaa SELL-position nykyiseen markkinahintaan yhdellä kutsulla.

**API-tiedot:**

* **Metodi:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Palauttaa:** position ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def sell_market(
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

- Hakee nykyisen BID-hinnan terminaalista
- Luo SELL-markkinatoimeksiantopyynnön
- Toteuttaa toimeksiannon 10 points slippage-toleranssilla
- Palauttaa ticket-numeron onnistuessa

**Keskeinen toiminta:**

- SELL = voittoa, kun hinta LASKEE
- Käyttää BID-hintaa (matalampi hinta)
- Oletus-slippage: 10 points
- Nostaa poikkeuksen, jos toimeksianto epäonnistuu
- Positio avautuu välittömästi markkinahintaan

---

## ⚡ Konepellin alla

```
MT5Sugar.sell_market()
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
2. Sugar rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_SELL
3. Sugar kutsuu Service.place_order()-metodia pyynnöllä
4. Service välittää Account.order_send()-metodille
5. Account lähettää gRPC-pyynnön terminaaliin
6. Sugar varmistaa returned_code == 10009 (TRADE_RETCODE_DONE)
7. Palauttaa ticket-numeron kentästä result.order

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `sell_market()`-metodia, kun:**

- odotat hinnan LASKEVAN
- tarvitset position välittömän toteutuksen
- et tarvitse Stop Lossia tai Take Profitia (yksinkertainen sisäänmeno)
- rakennat perustason kaupankäyntistrategioita

**Älä käytä, kun:**

- tarvitset SL/TP:n sisäänmenossa (käytä `sell_market_with_sltp()`)
- haluat mennä sisään tietyllä hinnalla (käytä `sell_limit()` tai `sell_stop()`)
- markkina on kiinni tai epälikvidi
- hinta liikkuu liian nopeasti (harkitse odottavia toimeksiantoja)

---

## 🔗 Esimerkit

### Esimerkki 1: perustason SELL-positio

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa SELL-positio oletusvolyymillä (0.01 lottia)
    ticket = await sugar.sell_market()
    print(f"Positio avattu: #{ticket}")

# Tuloste:
# Positio avattu: #123456790
```

### Esimerkki 2: SELL mukautetuilla parametreilla

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa 0.1 lotin SELL-positio GBPUSD:lle
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Esimerkki 3: suojausstrategia (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Avaa vastakkaiset positiot suojataksesi
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Suojaus avattu: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Seuraa ja sulje voitollinen puoli myöhemmin
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Suojauksen avaaminen epäonnistui: {e}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: BUYn ja SELLin sekoittaminen**
```python
# VÄÄRIN: luullaan, että SELL tarkoittaa position "myyntiä kiinni"
# SELL avaa UUDEN position, joka tuottaa voittoa hinnan laskiessa
ticket = await sugar.sell_market()  # Avaa uuden SELL-position

# Position sulkemiseen käytä sen sijaan close_position()-metodia
await sugar.close_position(ticket)
```

**Ratkaisu:** muista, että SELL = avaa lyhyt positio
```python
# Avaa lyhyt (SELL) positio
sell_ticket = await sugar.sell_market()  # Voittoa, jos hinta laskee

# Sulje tämä positio
await sugar.close_position(sell_ticket)
```

**Sudenkuoppa 2: ASK:n ajatteleminen BID:n sijaan**
```python
# SELL käyttää BID-hintaa (matalampi)
# Jos nykyiset hinnat: BID=1.08430, ASK=1.08445
# SELL avautuu tasossa 1.08430 (BID)
# Voittoa, jos hinta laskee alle 1.08430
```

**Ratkaisu:** muista: SELL käyttää BID:ia, BUY käyttää ASK:ia
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL avautuu BID-hintaan
sell_ticket = await sugar.sell_market()  # Avautuu tasossa 1.08430
```

**Sudenkuoppa 3: väärät odotukset voiton suunnasta**
```python
# VÄÄRIN: odotetaan voittoa hinnan noustessa
ticket = await sugar.sell_market()
# Hinta kulkee 1.0843 → 1.0850
# Tulos: TAPPIO (ei voittoa)

# OIKEIN: voittoa hinnan laskiessa
ticket = await sugar.sell_market()
# Hinta kulkee 1.0843 → 1.0835
# Tulos: VOITTO
```

---

## Vinkit

**Vinkki 1: tarkista trendi ennen SELLiä**
```python
# Yksinkertainen liukuvan keskiarvon risteys trendin tunnistamiseen
current_price = await sugar.get_bid()

# SELL, kun hinta on liukuvan keskiarvon alapuolella (laskutrendi)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Vinkki 2: yhdistä position seurantaan**
```python
import asyncio

# Avaa SELL ja seuraa voittoa
ticket = await sugar.sell_market(volume=0.1)

# Kysele position voittoa, kunnes tavoite saavutetaan
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # positio ei ole enää avoinna
    print(f"Nykyinen voitto: ${pos.profit:.2f}")

    # Sulje, jos voittotavoite saavutetaan
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Vinkki 3: tarkista spread ennen SELLiä**
```python
# Varmista tiukka spread ennen myyntiä
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips EURUSD:lle
    ticket = await sugar.sell_market()
else:
    print(f"Spread liian leveä SELLille: {spread}")
```

---

## 📚 Katso myös

- [buy_market](buy_market.md) - Avaa BUY-positio markkinahintaan
- [sell_limit](sell_limit.md) - Aseta odottava SELL LIMIT -toimeksianto
- [sell_stop](sell_stop.md) - Aseta odottava SELL STOP -toimeksianto
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Avaa SELL SL/TP:llä
- [close_position](../6.%20Position_Management/close_position.md) - Sulje positio ticketin perusteella
