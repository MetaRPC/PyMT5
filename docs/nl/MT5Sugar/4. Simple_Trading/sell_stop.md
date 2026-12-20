# SELL STOP-order plaatsen (`sell_stop`)

> **Sugar-methode:** plaatst een SELL STOP pending order om onder de huidige prijs te verkopen (instap bij neerwaartse uitbraak).

**API-informatie:**

* **Methode:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Geeft terug:** ticketnummer van de order (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def sell_stop(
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
| `price` | `float` | Ja | `0.0` | Stopprijs (moet ONDER de huidige BID liggen) |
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

- Maakt een pending SELL STOP-order aan
- De order wordt geactiveerd wanneer de BID-prijs tot het opgegeven niveau daalt
- Wordt bij activering automatisch omgezet in een SELL-positie
- De order blijft pending tot deze wordt geactiveerd of geannuleerd

**Belangrijkste gedrag:**

- De SELL STOP-prijs moet ONDER de huidige BID liggen
- Gebruikt voor neerwaartse-uitbraakhandel (verkopen wanneer de prijs door de steun breekt)
- Voert uit tegen de markt zodra de stopprijs is bereikt (niet tegen de exacte prijs)
- Nuttig voor trendvolgende strategieën en strategieën voor steundoorbraken

---

## ⚡ Onder de motorkap

```
MT5Sugar.sell_stop()
    ↓ bouwt OrderSendRequest
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar bouwt OrderSendRequest met TMT5_ORDER_TYPE_SELL_STOP
2. Sugar roept Service.place_order() aan met het verzoek
3. Service stuurt door naar Account.order_send()
4. Account stuurt een gRPC-verzoek naar de terminal
5. Sugar valideert returned_code == 10009 (TRADE_RETCODE_DONE)
6. Geeft het orderticket terug uit result.order
7. De order blijft pending tot de prijs het stopniveau bereikt

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `sell_stop()` wanneer:**

- je neerwaartse uitbraken onder steun verhandelt
- je een neerwaartse trend volgt (momentum verkopen)
- je alleen wilt instappen als de prijs de richting bevestigt
- je neerwaartse-uitbraakstrategieën implementeert

**Gebruik het niet wanneer:**

- je direct een positie nodig hebt (gebruik `sell_market()`)
- je tegen een hogere prijs wilt verkopen (gebruik `sell_limit()`)
- de prijs kan omkeren voordat de stop wordt bereikt
- in een zijwaartse markt (valse uitbraken)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-instap bij neerwaartse uitbraak

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Huidige BID: 1.0850
    # Steun op 1.0830
    # Plaats SELL STOP onder de steun
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP-order geplaatst: #{ticket}")

# Uitvoer:
# SELL STOP-order geplaatst: #123456794
```

### Voorbeeld 2: Meerdere steunniveaus

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Huidige prijs: 1.0850
    # Belangrijke steunniveaus
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Plaats SELL STOP net onder elke steun
        stop_price = support - 0.0005  # 5 pips eronder

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP op {stop_price}: #{ticket}")

    print(f"Totaal neerwaartse-uitbraakorders: {len(tickets)}")
```

### Voorbeeld 3: Trendvolgen met SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Haal de huidige low op
    bid = await sugar.get_bid()

    # Plaats SELL STOP 20 pips onder de huidige prijs
    # (stapt alleen in als de neerwaartse trend doorzet)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips eronder

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP op {stop_price} (bevestigt neerwaartse trend)")
    print(f"Order: #{ticket}")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Prijs boven de huidige BID**
```python
# ERROR: SELL STOP moet ONDER de huidige prijs liggen
# Huidige BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Boven de huidige prijs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Oplossing:** zorg dat de stopprijs onder de huidige BID ligt
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (onder huidige)
ticket = await sugar.sell_stop(price=stop_price)
```

**Valkuil 2: SELL STOP met SELL LIMIT verwarren**
```python
# SELL LIMIT: verkoop BOVEN de huidige prijs (betere prijs)
# SELL STOP: verkoop ONDER de huidige prijs (neerwaartse uitbraak)

# Huidige prijs: 1.0850

# LIMIT: verkoop als de prijs stijgt naar 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: verkoop als de prijs daalt naar 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Valkuil 3: Valse uitbraken**
```python
# Prijs raakt het stopniveau en keert dan om
# Order wordt geactiveerd op 1.0830, daarna stijgt de prijs naar 1.0850
# Resultaat: direct verlies

# Stoporder geplaatst op 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Prijs piekt naar 1.0829 (activeert de order)
# Prijs stijgt terug naar 1.0850 (verlies)
```

**Oplossing:** plaats de stop voorbij een significant niveau met een buffer
```python
# Voeg een buffer toe onder de steun
support = 1.0830
buffer = 0.0005  # 5 pips buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Pro-tips

**Tip 1: Gebruik de dagelijkse low**
```python
# Neerwaartse-uitbraakstrategie: verkoop onder de low van gisteren
yesterday_low = 1.0835

# Plaats SELL STOP 5 pips eronder
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tip 2: Combineer met meerdere tijdframes**
```python
# Plaats SELL STOP onder de steun op meerdere tijdframes
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Gebruik de sterkste (laagste) steun
main_support = min(h4_support, h1_support, m15_support)

# Plaats onder de sterkste steun
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Zie ook

- [buy_stop](buy_stop.md) - plaats een BUY STOP pending order
- [sell_limit](sell_limit.md) - plaats een SELL LIMIT pending order
- [sell_market](sell_market.md) - open direct een SELL-positie
