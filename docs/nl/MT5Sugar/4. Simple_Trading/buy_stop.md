# BUY STOP-order plaatsen (`buy_stop`)

> **Sugar-methode:** plaatst een BUY STOP pending order om boven de huidige prijs te kopen (uitbraakinstap).

**API-informatie:**

* **Methode:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Geeft terug:** ticketnummer van de order (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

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

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Handelssymbool (gebruikt standaard als niet opgegeven) |
| `volume` | `float` | Nee | `0.01` | Ordervolume in lots |
| `price` | `float` | Ja | `0.0` | Stopprijs (moet BOVEN de huidige ASK liggen) |
| `comment` | `str` | Nee | `""` | Ordercommentaar (zichtbaar in terminal) |
| `magic` | `int` | Nee | `0` | Magic number voor orderidentificatie |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Ticketnummer van de order (unieke identificatie) |

**Gooit:**

- `ValueError` als er geen symbool is opgegeven en geen standaard is ingesteld
- `RuntimeError` als het plaatsen van de order mislukt (returned_code != 10009)

---

## 🏛️ Essentie

**Wat het doet:**

- Maakt een pending BUY STOP-order aan
- De order wordt geactiveerd wanneer de ASK-prijs tot het opgegeven niveau stijgt
- Wordt bij activering automatisch omgezet in een BUY-positie
- De order blijft pending tot deze wordt geactiveerd of geannuleerd

**Belangrijkste gedrag:**

- De BUY STOP-prijs moet BOVEN de huidige ASK liggen
- Gebruikt voor uitbraakhandel (kopen wanneer de prijs door de weerstand breekt)
- Voert uit tegen de markt zodra de stopprijs is bereikt (niet tegen de exacte prijs)
- Nuttig voor trendvolgende strategieën

---

## ⚡ Onder de motorkap

```
MT5Sugar.buy_stop()
    ↓ bouwt OrderSendRequest
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar bouwt OrderSendRequest met TMT5_ORDER_TYPE_BUY_STOP
2. Sugar roept Service.place_order() aan met het verzoek
3. Service stuurt door naar Account.order_send()
4. Account stuurt een gRPC-verzoek naar de terminal
5. Sugar valideert returned_code == 10009 (TRADE_RETCODE_DONE)
6. Geeft het orderticket terug uit result.order
7. De order blijft pending tot de prijs het stopniveau bereikt

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `buy_stop()` wanneer:**

- je uitbraken boven weerstand verhandelt
- je een opwaartse trend volgt (momentum kopen)
- je alleen wilt instappen als de prijs de richting bevestigt
- je uitbraakstrategieën implementeert

**Gebruik het niet wanneer:**

- je direct een positie nodig hebt (gebruik `buy_market()`)
- je tegen een lagere prijs wilt kopen (gebruik `buy_limit()`)
- de prijs kan omkeren voordat de stop wordt bereikt
- in een zijwaartse markt (valse uitbraken)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-uitbraakinstap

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

    # Huidige ASK: 1.0850
    # Weerstand op 1.0870
    # Plaats BUY STOP boven de weerstand
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP-order geplaatst: #{ticket}")

# Uitvoer:
# BUY STOP-order geplaatst: #123456793
```

### Voorbeeld 2: Meerdere uitbraakniveaus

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

    # Huidige prijs: 1.0850
    # Belangrijke weerstandsniveaus
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Plaats BUY STOP net boven elke weerstand
        stop_price = resistance + 0.0005  # 5 pips erboven

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP op {stop_price}: #{ticket}")

    print(f"Totaal uitbraakorders: {len(tickets)}")
```

### Voorbeeld 3: Trendvolgen met BUY STOP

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

    # Haal de huidige high op
    ask = await sugar.get_ask()

    # Plaats BUY STOP 20 pips boven de huidige prijs
    # (stapt alleen in als de opwaartse trend doorzet)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips erboven

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP op {stop_price} (bevestigt opwaartse trend)")
    print(f"Order: #{ticket}")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Prijs onder de huidige ASK**
```python
# ERROR: BUY STOP moet BOVEN de huidige prijs liggen
# Huidige ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Onder de huidige prijs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Oplossing:** zorg dat de stopprijs boven de huidige ASK ligt
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (boven huidige)
ticket = await sugar.buy_stop(price=stop_price)
```

**Valkuil 2: BUY STOP met BUY LIMIT verwarren**
```python
# BUY LIMIT: koop ONDER de huidige prijs (betere prijs)
# BUY STOP: koop BOVEN de huidige prijs (uitbraak)

# Huidige prijs: 1.0850

# LIMIT: koop als de prijs daalt naar 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: koop als de prijs stijgt naar 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Valkuil 3: Valse uitbraken**
```python
# Prijs raakt het stopniveau en keert dan om
# Order wordt geactiveerd op 1.0870, daarna daalt de prijs naar 1.0850
# Resultaat: direct verlies

# Stoporder geplaatst op 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Prijs piekt naar 1.0871 (activeert de order)
# Prijs valt terug naar 1.0850 (verlies)
```

**Oplossing:** plaats de stop voorbij een significant niveau met een buffer
```python
# Voeg een buffer toe boven de weerstand
resistance = 1.0870
buffer = 0.0005  # 5 pips buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Pro-tips

**Tip 1: Combineer met Stop Loss**
```python
# Plaats BUY STOP met een direct SL-plan
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips onder de instap

# Plaats de order
ticket = await sugar.buy_stop(price=stop_price)

# Nadat de order is gevuld (wordt een positie), voeg SL toe
# Bewaak en wijzig zodra de positie opent
```

**Tip 2: Gebruik de dagelijkse high**
```python
# Uitbraakstrategie: koop boven de high van gisteren
yesterday_high = 1.0865

# Plaats BUY STOP 5 pips erboven
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Zie ook

- [sell_stop](sell_stop.md) - plaats een SELL STOP pending order
- [buy_limit](buy_limit.md) - plaats een BUY LIMIT pending order
- [buy_market](buy_market.md) - open direct een BUY-positie
