# Lägg BUY LIMIT-order (`buy_limit`)

> **Sugar-metod:** Lägger en BUY LIMIT pending-order för att köpa under aktuellt pris.

**API-information:**

* **Metod:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Returnerar:** Orderns ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Ordervolym i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (måste vara UNDER aktuellt ASK) |
| `comment` | `str` | Nej | `""` | Orderkommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number för orderidentifiering |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Orderns ticketnummer (unik identifierare) |

**Utlöser:**

- `ValueError` om symbol inte anges och ingen standard är inställd
- `RuntimeError` om orderläggningen misslyckas (returned_code != 10009)

---

## 🏛️ Grunderna

**Vad den gör:**

- Skapar en pending BUY LIMIT-order
- Ordern utlöses när ASK-priset faller till angiven nivå
- Konverteras automatiskt till en BUY-position när den utlöses
- Ordern förblir pending tills den utlöses eller avbryts

**Viktiga beteenden:**

- BUY LIMIT-priset måste vara UNDER aktuellt ASK
- Ordern exekveras endast till angivet pris eller bättre
- Används för att köpa till lägre pris (buy the dip)
- Använder inte slippage (limit-order fylls till exakt pris)

---

## ⚡ Under huven

```
MT5Sugar.buy_limit()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar anropar Service.place_order() med begäran
3. Service vidarebefordrar till Account.order_send()
4. Account skickar en gRPC-begäran till terminalen
5. Sugar validerar returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerar order-ticket från result.order
7. Ordern förblir pending i terminalen tills priset nås

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `buy_limit()` när:**

- Du vill köpa till lägre pris (vänta på pullback)
- Du planerar ingång innan priset når nivån
- Du vill undvika att betala spread vid omedelbar exekvering
- Du implementerar en buy the dip-strategi

**Använd den inte när:**

- Du behöver en omedelbar position (använd `buy_market()`)
- Du vill köpa över aktuellt pris (använd `buy_stop()`)
- Priset kanske aldrig når limit-nivån (överväg marknadsorder)

---

## 🔗 Exempel

### Exempel 1: Grundläggande Buy Limit-order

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

    # Aktuellt ASK: 1.0850
    # Lägg BUY LIMIT vid 1.0840 (under aktuellt pris)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT-order lagd: #{ticket}")

# Utdata:
# BUY LIMIT-order lagd: #123456791
```

### Exempel 2: Flera limit-order (grid trading)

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

    # Aktuellt pris: 1.0850
    # Lägg BUY LIMIT-order på flera nivåer
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} vid {price}")

    print(f"Totalt antal lagda order: {len(tickets)}")
```

### Exempel 3: Villkorlig limit-order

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

    # Hämta aktuellt pris
    ask = await sugar.get_ask()

    # Lägg limit 20 pips under aktuellt pris
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips under

    # Säkerställ att priset är rimligt
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT satt vid {limit_price}")
    else:
        print("Ogiltigt limit-pris beräknat")
```

---

## Vanliga fallgropar

**Fallgrop 1: Pris över aktuellt ASK**
```python
# FEL: BUY LIMIT måste vara UNDER aktuellt pris
# Aktuellt ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Över aktuellt pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Lösning:** Säkerställ att limit-priset är under aktuellt ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (under aktuellt)
ticket = await sugar.buy_limit(price=limit_price)
```

**Fallgrop 2: Fel prisformat**
```python
# FEL: Att använda pips istället för pris
ticket = await sugar.buy_limit(price=20)  # FEL: 20 är inte ett pris
```

**Lösning:** Använd faktiskt pris, inte pips
```python
# Hämta aktuellt pris först
ask = await sugar.get_ask()  # 1.0850

# Beräkna målpris
target = ask - 0.0020  # 20 pips under för EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Proffstips

**Tips 1: Använd symbolens digits för prisprecision**
```python
# Säkerställ att priset har rätt antal decimaler
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Avrunda limit-priset till symbolens digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tips 2: Övervaka pending-order**
```python
# Lägg limit-order
ticket = await sugar.buy_limit(price=1.0840)

# Kontrollera om ordern fortfarande är pending eller fylld
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} fortfarande pending")
        break
else:
    print(f"Order {ticket} fylld (blev position)")
```

**Tips 3: Kombinera med Stop Loss**
```python
# Lägg limit-order, modifiera sedan med SL när den fyllts
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Vänta på att ordern fylls (blir en position)
# Lägg sedan till stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Order ännu inte fylld")
```

---

## 📚 Se även

- [sell_limit](sell_limit.md) - Lägg SELL LIMIT pending-order
- [buy_stop](buy_stop.md) - Lägg BUY STOP pending-order
- [buy_market](buy_market.md) - Öppna BUY-position omedelbart
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT med SL/TP
