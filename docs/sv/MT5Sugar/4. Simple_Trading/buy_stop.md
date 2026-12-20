# Lägg BUY STOP-order (`buy_stop`)

> **Sugar-metod:** Lägger en BUY STOP pending-order för att köpa över aktuellt pris (breakout-ingång).

**API-information:**

* **Metod:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Returnerar:** Orderns ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Ordervolym i lots |
| `price` | `float` | Ja | `0.0` | Stop-pris (måste vara ÖVER aktuellt ASK) |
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

- Skapar en pending BUY STOP-order
- Ordern utlöses när ASK-priset stiger till angiven nivå
- Konverteras automatiskt till en BUY-position när den utlöses
- Ordern förblir pending tills den utlöses eller avbryts

**Viktiga beteenden:**

- BUY STOP-priset måste vara ÖVER aktuellt ASK
- Används för breakout-handel (köp när priset bryter motstånd)
- Exekveras till marknadspris när stop-priset nås (inte till exakt pris)
- Användbar för trendföljande strategier

---

## ⚡ Under huven

```
MT5Sugar.buy_stop()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_STOP
2. Sugar anropar Service.place_order() med begäran
3. Service vidarebefordrar till Account.order_send()
4. Account skickar en gRPC-begäran till terminalen
5. Sugar validerar returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerar order-ticket från result.order
7. Ordern förblir pending tills priset når stop-nivån

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `buy_stop()` när:**

- Du handlar breakouts över motstånd
- Du följer en uppåttrend (köp momentum)
- Du vill gå in endast om priset bekräftar riktningen
- Du implementerar breakout-strategier

**Använd den inte när:**

- Du behöver en omedelbar position (använd `buy_market()`)
- Du vill köpa till lägre pris (använd `buy_limit()`)
- Priset kan vända innan det når stoppen
- I en range-marknad (falska breakouts)

---

## 🔗 Exempel

### Exempel 1: Grundläggande breakout-ingång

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

    # Aktuellt ASK: 1.0850
    # Motstånd vid 1.0870
    # Lägg BUY STOP över motståndet
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP-order lagd: #{ticket}")

# Utdata:
# BUY STOP-order lagd: #123456793
```

### Exempel 2: Flera breakout-nivåer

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

    # Aktuellt pris: 1.0850
    # Viktiga motståndsnivåer
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Lägg BUY STOP något över varje motstånd
        stop_price = resistance + 0.0005  # 5 pips över

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP vid {stop_price}: #{ticket}")

    print(f"Totalt antal breakout-order: {len(tickets)}")
```

### Exempel 3: Trendföljning med BUY STOP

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

    # Hämta aktuell topp
    ask = await sugar.get_ask()

    # Lägg BUY STOP 20 pips över aktuellt pris
    # (går in endast om uppåttrenden fortsätter)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips över

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP vid {stop_price} (bekräftar uppåttrend)")
    print(f"Order: #{ticket}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Pris under aktuellt ASK**
```python
# FEL: BUY STOP måste vara ÖVER aktuellt pris
# Aktuellt ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Under aktuellt pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Lösning:** Säkerställ att stop-priset är över aktuellt ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (över aktuellt)
ticket = await sugar.buy_stop(price=stop_price)
```

**Fallgrop 2: Att förväxla BUY STOP med BUY LIMIT**
```python
# BUY LIMIT: Köp UNDER aktuellt pris (bättre pris)
# BUY STOP: Köp ÖVER aktuellt pris (breakout)

# Aktuellt pris: 1.0850

# LIMIT: Köp om priset faller till 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Köp om priset stiger till 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Fallgrop 3: Falska breakouts**
```python
# Priset nuddar stop-nivån och vänder sedan
# Ordern utlöses vid 1.0870, sedan faller priset till 1.0850
# Resultat: Omedelbar förlust

# Stop-order lagd vid 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Priset spikar till 1.0871 (utlöser ordern)
# Priset faller tillbaka till 1.0850 (förlust)
```

**Lösning:** Lägg stoppen bortom en betydande nivå med buffert
```python
# Lägg till buffert bortom motståndet
resistance = 1.0870
buffer = 0.0005  # 5 pips buffert

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Proffstips

**Tips 1: Kombinera med Stop Loss**
```python
# Lägg BUY STOP med en omedelbar SL-plan
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips under ingången

# Lägg ordern
ticket = await sugar.buy_stop(price=stop_price)

# När ordern fylls (blir en position), lägg till SL
# Övervaka och modifiera när positionen öppnas
```

**Tips 2: Använd med dagshögsta**
```python
# Breakout-strategi: köp över gårdagens högsta
yesterday_high = 1.0865

# Lägg BUY STOP 5 pips över
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Se även

- [sell_stop](sell_stop.md) - Lägg SELL STOP pending-order
- [buy_limit](buy_limit.md) - Lägg BUY LIMIT pending-order
- [buy_market](buy_market.md) - Öppna BUY-position omedelbart
