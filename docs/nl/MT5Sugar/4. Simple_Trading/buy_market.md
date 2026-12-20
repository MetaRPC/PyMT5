# BUY-positie openen op de markt (`buy_market`)

> **Sugar-methode:** opent een BUY-positie tegen de huidige marktprijs in één aanroep.

**API-informatie:**

* **Methode:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Geeft terug:** ticketnummer van de positie (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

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

- Haalt de huidige ASK-prijs op uit de terminal
- Maakt een BUY-marktorderverzoek aan
- Voert de order uit met 10 points slippage-tolerantie
- Geeft het ticketnummer terug bij succes

**Belangrijkste gedrag:**

- BUY = winst wanneer de prijs STIJGT
- Gebruikt de ASK-prijs (hogere prijs)
- Standaard slippage: 10 points
- Gooit een exception als de order mislukt
- Positie opent direct op de markt

---

## ⚡ Onder de motorkap

```
MT5Sugar.buy_market()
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
2. Sugar bouwt OrderSendRequest met TMT5_ORDER_TYPE_BUY
3. Sugar roept Service.place_order() aan met het verzoek
4. Service stuurt door naar Account.order_send()
5. Account stuurt een gRPC-verzoek naar de terminal
6. Sugar valideert returned_code == 10009 (TRADE_RETCODE_DONE)
7. Geeft het ticketnummer terug uit result.order

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `buy_market()` wanneer:**

- je verwacht dat de prijs OMHOOG gaat
- je directe uitvoering van de positie nodig hebt
- je geen Stop Loss of Take Profit nodig hebt (eenvoudige instap)
- je basis-handelsstrategieën bouwt

**Gebruik het niet wanneer:**

- je SL/TP bij instap nodig hebt (gebruik `buy_market_with_sltp()`)
- je op een specifieke prijs wilt instappen (gebruik `buy_limit()` of `buy_stop()`)
- de markt gesloten of illiquide is
- de prijs te snel beweegt (overweeg pending orders)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-BUY-positie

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

    # Open een BUY-positie met het standaardvolume (0,01 lot)
    ticket = await sugar.buy_market()
    print(f"Positie geopend: #{ticket}")

# Uitvoer:
# Positie geopend: #123456789
```

### Voorbeeld 2: BUY met aangepaste parameters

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

    # Open een BUY-positie van 0,1 lot op GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Voorbeeld 3: Foutafhandeling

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
        print(f"Succes! Ticket: {ticket}")

        # Haal het huidige saldo op na de transactie
        balance = await sugar.get_balance()
        print(f"Nieuw saldo: ${balance}")

    except RuntimeError as e:
        print(f"Order mislukt: {e}")
        # Handel de fout af (bijv. onvoldoende marge, markt gesloten)
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Geen symbool opgegeven**
```python
# ERROR: Geen standaardsymbool ingesteld
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Gooit ValueError
```

**Oplossing:** stel altijd een standaard in of geef het symbool expliciet door
```python
# Optie 1: stel een standaard in
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Optie 2: geef expliciet door
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Valkuil 2: Onvoldoende marge**
```python
# ERROR: Een positie proberen te openen die groter is dan de accountmarge toestaat
try:
    ticket = await sugar.buy_market(volume=10.0)  # Te groot
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Oplossing:** controleer de vrije marge vóór het handelen
```python
free_margin = await sugar.get_free_margin()
# Bereken een veilig volume op basis van de vrije marge
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Valkuil 3: Markt gesloten**
```python
# ERROR: Proberen te handelen tijdens het weekend of op feestdagen
try:
    ticket = await sugar.buy_market()  # Markt gesloten
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Oplossing:** controleer de markttijden of handel netjes af
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Markt gesloten, probeer het later opnieuw")
    else:
        raise
```

---

## Pro-tips

**Tip 1: Bewaar het ticket voor latere bewerkingen**
```python
# Open een positie en bewaar het ticket
ticket = await sugar.buy_market(volume=0.1)

# Later: sluit deze specifieke positie
await sugar.close_position(ticket)
```

**Tip 2: Gebruik magic numbers om transacties te groeperen**
```python
# Transacties van strategie 1 gebruiken magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Transacties van strategie 2 gebruiken magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Sluit alleen de transacties van strategie 1 door op magic number te filteren
```

**Tip 3: Controleer de prijs vóór het openen**
```python
# Valideer dat de instapprijs redelijk is
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Handel alleen als de spread redelijk is
if spread < 0.0005:  # 5 pips voor EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread te breed: {spread}")
```

---

## 📚 Zie ook

- [sell_market](sell_market.md) - open een SELL-positie op de markt
- [buy_limit](buy_limit.md) - plaats een BUY LIMIT pending order
- [buy_stop](buy_stop.md) - plaats een BUY STOP pending order
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - open BUY met SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - sluit een positie op ticket
