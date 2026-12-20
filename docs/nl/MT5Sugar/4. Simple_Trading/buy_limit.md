# BUY LIMIT-order plaatsen (`buy_limit`)

> **Sugar-methode:** plaatst een BUY LIMIT pending order om onder de huidige prijs te kopen.

**API-informatie:**

* **Methode:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Geeft terug:** ticketnummer van de order (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def buy_limit(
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
| `price` | `float` | Ja | `0.0` | Limietprijs (moet ONDER de huidige ASK liggen) |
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

- Maakt een pending BUY LIMIT-order aan
- De order wordt geactiveerd wanneer de ASK-prijs tot het opgegeven niveau daalt
- Wordt bij activering automatisch omgezet in een BUY-positie
- De order blijft pending tot deze wordt geactiveerd of geannuleerd

**Belangrijkste gedrag:**

- De BUY LIMIT-prijs moet ONDER de huidige ASK liggen
- De order voert alleen uit tegen de opgegeven prijs of beter
- Gebruikt om tegen een lagere prijs te kopen (buy the dip)
- Gebruikt geen slippage (limietorder wordt tegen de exacte prijs gevuld)

---

## ⚡ Onder de motorkap

```
MT5Sugar.buy_limit()
    ↓ bouwt OrderSendRequest
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar bouwt OrderSendRequest met TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar roept Service.place_order() aan met het verzoek
3. Service stuurt door naar Account.order_send()
4. Account stuurt een gRPC-verzoek naar de terminal
5. Sugar valideert returned_code == 10009 (TRADE_RETCODE_DONE)
6. Geeft het orderticket terug uit result.order
7. De order blijft pending in de terminal tot de prijs is bereikt

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `buy_limit()` wanneer:**

- je tegen een lagere prijs wilt kopen (wachten op een terugval)
- je de instap wilt voorbereiden voordat de prijs het niveau bereikt
- je wilt voorkomen dat je de spread betaalt bij directe uitvoering
- je een buy-the-dip-strategie implementeert

**Gebruik het niet wanneer:**

- je direct een positie nodig hebt (gebruik `buy_market()`)
- je boven de huidige prijs wilt kopen (gebruik `buy_stop()`)
- de prijs het limietniveau mogelijk nooit bereikt (overweeg een marktorder)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-buy-limit-order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Huidige ASK: 1.0850
    # Plaats BUY LIMIT op 1.0840 (onder de huidige prijs)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT-order geplaatst: #{ticket}")

# Uitvoer:
# BUY LIMIT-order geplaatst: #123456791
```

### Voorbeeld 2: Meerdere limietorders (grid trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Huidige prijs: 1.0850
    # Plaats BUY LIMIT-orders op meerdere niveaus
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} op {price}")

    print(f"Totaal geplaatste orders: {len(tickets)}")
```

### Voorbeeld 3: Voorwaardelijke limietorder

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Haal de huidige prijs op
    ask = await sugar.get_ask()

    # Plaats de limiet 20 pips onder de huidige prijs
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips eronder

    # Zorg dat de prijs redelijk is
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT ingesteld op {limit_price}")
    else:
        print("Ongeldige limietprijs berekend")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Prijs boven de huidige ASK**
```python
# ERROR: BUY LIMIT moet ONDER de huidige prijs liggen
# Huidige ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Boven de huidige prijs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Oplossing:** zorg dat de limietprijs onder de huidige ASK ligt
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (onder huidige)
ticket = await sugar.buy_limit(price=limit_price)
```

**Valkuil 2: Verkeerd prijsformaat**
```python
# ERROR: pips gebruiken in plaats van een prijs
ticket = await sugar.buy_limit(price=20)  # FOUT: 20 is geen prijs
```

**Oplossing:** gebruik een echte prijs, geen pips
```python
# Haal eerst de huidige prijs op
ask = await sugar.get_ask()  # 1.0850

# Bereken de doelprijs
target = ask - 0.0020  # 20 pips eronder voor EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Pro-tips

**Tip 1: Gebruik symbol-digits voor prijsprecisie**
```python
# Zorg dat de prijs het juiste aantal decimalen heeft
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Rond de limietprijs af op de symbol-digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tip 2: Bewaak pending orders**
```python
# Plaats een limietorder
ticket = await sugar.buy_limit(price=1.0840)

# Controleer of de order nog pending is of gevuld
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} nog pending")
        break
else:
    print(f"Order {ticket} gevuld (werd een positie)")
```

**Tip 3: Combineer met Stop Loss**
```python
# Plaats een limietorder, wijzig daarna met SL zodra gevuld
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Wacht tot de order gevuld is (wordt een positie)
# Voeg dan een stop loss toe
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Order nog niet gevuld")
```

---

## 📚 Zie ook

- [sell_limit](sell_limit.md) - plaats een SELL LIMIT pending order
- [buy_stop](buy_stop.md) - plaats een BUY STOP pending order
- [buy_market](buy_market.md) - open direct een BUY-positie
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT met SL/TP
