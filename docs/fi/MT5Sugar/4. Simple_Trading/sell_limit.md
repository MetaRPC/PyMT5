# Aseta SELL LIMIT -toimeksianto (`sell_limit`)

> **Sugar-metodi:** asettaa odottavan SELL LIMIT -toimeksiannon myydäkseen nykyhinnan yläpuolella.

**API-tiedot:**

* **Metodi:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Palauttaa:** toimeksiannon ticket-numero (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def sell_limit(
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
| `price` | `float` | Kyllä | `0.0` | Limit-hinta (oltava nykyisen BID:n YLÄPUOLELLA) |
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

- Luo odottavan SELL LIMIT -toimeksiannon
- Toimeksianto laukeaa, kun BID-hinta nousee määritettyyn tasoon
- Muuntuu automaattisesti SELL-positioksi lauetessaan
- Toimeksianto pysyy odottavana, kunnes se laukeaa tai peruutetaan

**Keskeinen toiminta:**

- SELL LIMIT -hinnan on oltava nykyisen BID:n yläpuolella
- Toimeksianto toteutuu vain määritetyllä hinnalla tai paremmalla
- Käytetään myymiseen korkeammalla hinnalla (myy nousu)
- Ei käytä slippagea (limit-toimeksianto täyttyy täsmälleen määritetyllä hinnalla)

---

## ⚡ Konepellin alla

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar rakentaa OrderSendRequest-pyynnön arvolla TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar kutsuu Service.place_order()-metodia pyynnöllä
3. Service välittää Account.order_send()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Sugar varmistaa returned_code == 10009 (TRADE_RETCODE_DONE)
6. Palauttaa toimeksiannon ticketin kentästä result.order
7. Toimeksianto pysyy odottavana terminaalissa, kunnes hinta saavutetaan

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Milloin käyttää

**Käytä `sell_limit()`-metodia, kun:**

- haluat myydä korkeammalla hinnalla (odota nousua)
- suunnittelet sisäänmenoa ennen kuin hinta saavuttaa tason
- odotat hinnan nousevan ja sitten laskevan (myy huippu)
- toteutat myy nousu -strategiaa

**Älä käytä, kun:**

- tarvitset position välittömästi (käytä `sell_market()`)
- haluat myydä nykyhinnan alapuolella (käytä `sell_stop()`)
- hinta ei ehkä koskaan saavuta limit-tasoa (harkitse markkinatoimeksiantoa)

---

## 🔗 Esimerkit

### Esimerkki 1: perustason Sell Limit -toimeksianto

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nykyinen BID: 1.0850
    # Aseta SELL LIMIT hintaan 1.0860 (nykyhinnan yläpuolella)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT -toimeksianto asetettu: #{ticket}")

# Tuloste:
# SELL LIMIT -toimeksianto asetettu: #123456792
```

### Esimerkki 2: Take Profit -tavoitteet

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa ensin BUY-positio
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY-positio: #{buy_ticket}")

    # Aseta SELL LIMIT -toimeksiantoja voittotavoitteiksi
    # Nykyinen hinta: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lottia
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lottia
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lottia
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Voittotavoite #{ticket} hintaan {price}")
```

### Esimerkki 3: myynti vastustasolla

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

    # Tunnettu vastustaso
    resistance = 1.0900

    # Nykyinen hinta
    bid = await sugar.get_bid()

    # Aseta toimeksianto vain, jos ollaan vastustason alapuolella
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT vastustasolla {resistance}: #{ticket}")

        # Etäisyys vastustasoon
        pips_away = (resistance - bid) / 0.0001
        print(f"Vastustaso on {pips_away:.1f} pips päässä")
    else:
        print("Jo vastustason yläpuolella")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: hinta nykyisen BID:n alapuolella**
```python
# VIRHE: SELL LIMIT -hinnan on oltava nykyhinnan YLÄPUOLELLA
# Nykyinen BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Nykyhinnan alapuolella
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Ratkaisu:** varmista, että limit-hinta on nykyisen BID:n yläpuolella
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (nykyhinnan yläpuolella)
ticket = await sugar.sell_limit(price=limit_price)
```

**Sudenkuoppa 2: sekoittaminen BUYn sulkemiseen**
```python
# VÄÄRIN: luullaan, että SELL LIMIT sulkee BUY-position
buy_ticket = await sugar.buy_market()

# Tämä EI sulje BUY-positiota
# Se luo UUDEN odottavan SELL LIMIT -toimeksiannon
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY-position sulkemiseen käytä:
await sugar.close_position(buy_ticket)
```

**Sudenkuoppa 3: liian kaukana nykyhinnasta**
```python
# Toimeksianto ei ehkä koskaan täyty, jos hinta on liian kaukana
bid = await sugar.get_bid()  # 1.0850

# Asetetaan 500 pips yläpuolelle (ei ehkä koskaan saavuteta)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Toimeksianto jää odottamaan loputtomasti
```

**Ratkaisu:** käytä realistisia hintatavoitteita
```python
bid = await sugar.get_bid()

# Järkevä tavoite: 20-50 pips yläpuolella
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Vinkit

**Vinkki 1: grid-myyntistrategia**
```python
# Aseta useita SELL LIMIT -toimeksiantoja nykyhinnan yläpuolelle
bid = await sugar.get_bid()

# Luo grid 10 pips välein
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid-taso {i}: {price}")
```

**Vinkki 2: yhdistä tuki-/vastustasoihin**
```python
# Tekninen analyysi: aseta toimeksianto vastustasolle
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Aseta SELL LIMIT lähimmälle yläpuoliselle vastustasolle
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Toimeksianto asetettu vastustasolle: {level}")
        break
```

---

## 📚 Katso myös

- [buy_limit](buy_limit.md) - Aseta odottava BUY LIMIT -toimeksianto
- [sell_stop](sell_stop.md) - Aseta odottava SELL STOP -toimeksianto
- [sell_market](sell_market.md) - Avaa SELL-positio välittömästi
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT SL/TP:llä
