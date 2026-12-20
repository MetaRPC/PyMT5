# SELL-positie openen op de markt (`sell_market`)

> **Sugar-methode:** opent een SELL-positie tegen de huidige marktprijs in één aanroep.

**API-informatie:**

* **Methode:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Geeft terug:** ticketnummer van de positie (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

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

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Handelssymbool (gebruikt standaard als niet opgegeven) |
| `volume` | `float` | Nee | `0.01` | Positievolume in lots |
| `comment` | `str` | Nee | `""` | Ordercommentaar (zichtbaar in terminal) |
| `magic` | `int` | Nee | `0` | Magic number voor orderidentificatie |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Ticketnummer van de positie (unieke identificatie) |

**Gooit:**

- `ValueError` als er geen symbool is opgegeven en geen standaard is ingesteld
- `RuntimeError` als de orderuitvoering mislukt (returned_code != 10009)

---

## 🏛️ Essentie

**Wat het doet:**

- Haalt de huidige BID-prijs op uit de terminal
- Maakt een SELL-marktorderverzoek aan
- Voert de order uit met 10 points slippage-tolerantie
- Geeft het ticketnummer terug bij succes

**Belangrijkste gedrag:**

- SELL = winst wanneer de prijs DAALT
- Gebruikt de BID-prijs (lagere prijs)
- Standaard slippage: 10 points
- Gooit een exception als de order mislukt
- Positie opent direct op de markt

---

## ⚡ Onder de motorkap

```
MT5Sugar.sell_market()
    ↓ haalt de prijs op
MT5Service.get_symbol_tick()
    ↓ bouwt OrderSendRequest
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar haalt de huidige tick op via de Service-laag
2. Sugar bouwt OrderSendRequest met TMT5_ORDER_TYPE_SELL
3. Sugar roept Service.place_order() aan met het verzoek
4. Service stuurt door naar Account.order_send()
5. Account stuurt een gRPC-verzoek naar de terminal
6. Sugar valideert returned_code == 10009 (TRADE_RETCODE_DONE)
7. Geeft het ticketnummer terug uit result.order

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `sell_market()` wanneer:**

- je verwacht dat de prijs OMLAAG gaat
- je directe uitvoering van de positie nodig hebt
- je geen Stop Loss of Take Profit nodig hebt (eenvoudige instap)
- je basis-handelsstrategieën bouwt

**Gebruik het niet wanneer:**

- je SL/TP bij instap nodig hebt (gebruik `sell_market_with_sltp()`)
- je op een specifieke prijs wilt instappen (gebruik `sell_limit()` of `sell_stop()`)
- de markt gesloten of illiquide is
- de prijs te snel beweegt (overweeg pending orders)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-SELL-positie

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

    # Open een SELL-positie met het standaardvolume (0,01 lot)
    ticket = await sugar.sell_market()
    print(f"Positie geopend: #{ticket}")

# Uitvoer:
# Positie geopend: #123456790
```

### Voorbeeld 2: SELL met aangepaste parameters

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

    # Open een SELL-positie van 0,1 lot op GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Voorbeeld 3: Hedgingstrategie (BUY + SELL)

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
        # Open tegengestelde posities om te hedgen
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge geopend: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Bewaak en sluit later de winstgevende kant
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedging mislukt: {e}")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: BUY en SELL verwarren**
```python
# FOUT: denken dat SELL "verkopen om te sluiten" betekent
# SELL opent een NIEUWE positie die profiteert van een dalende prijs
ticket = await sugar.sell_market()  # Opent een nieuwe SELL-positie

# Gebruik in plaats daarvan close_position() om te sluiten
await sugar.close_position(ticket)
```

**Oplossing:** onthoud dat SELL een korte positie opent
```python
# Open een korte (SELL) positie
sell_ticket = await sugar.sell_market()  # Winst als de prijs daalt

# Sluit die positie
await sugar.close_position(sell_ticket)
```

**Valkuil 2: Mentaal ASK gebruiken in plaats van BID**
```python
# SELL gebruikt de BID-prijs (lager)
# Als de huidige prijzen zijn: BID=1.08430, ASK=1.08445
# SELL opent op 1.08430 (BID)
# Winst als de prijs onder 1.08430 daalt
```

**Oplossing:** onthoud: SELL gebruikt BID, BUY gebruikt ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL opent op BID
sell_ticket = await sugar.sell_market()  # Opent op 1.08430
```

**Valkuil 3: Verkeerde verwachtingen over de winstrichting**
```python
# FOUT: winst verwachten als de prijs stijgt
ticket = await sugar.sell_market()
# Prijs gaat van 1.0843 → 1.0850
# Resultaat: VERLIES (geen winst)

# CORRECT: winst wanneer de prijs daalt
ticket = await sugar.sell_market()
# Prijs gaat van 1.0843 → 1.0835
# Resultaat: WINST
```

---

## Pro-tips

**Tip 1: Controleer de trend vóór SELL**
```python
# Eenvoudige voortschrijdend-gemiddelde-kruising voor de trend
current_price = await sugar.get_bid()

# SELL wanneer de prijs onder het voortschrijdend gemiddelde ligt (neerwaartse trend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tip 2: Combineer met positiebewaking**
```python
import asyncio

# Open SELL en bewaak de winst
ticket = await sugar.sell_market(volume=0.1)

# Peil de winst van de positie tot het doel is bereikt
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # positie niet meer open
    print(f"Huidige winst: ${pos.profit:.2f}")

    # Sluit als het winstdoel is bereikt
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tip 3: Gebruik een spreadcontrole vóór SELL**
```python
# Zorg voor een krappe spread vóór het verkopen
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips voor EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread te breed voor SELL: {spread}")
```

---

## 📚 Zie ook

- [buy_market](buy_market.md) - open een BUY-positie op de markt
- [sell_limit](sell_limit.md) - plaats een SELL LIMIT pending order
- [sell_stop](sell_stop.md) - plaats een SELL STOP pending order
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - open SELL met SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - sluit een positie op ticket