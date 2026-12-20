# BUY LIMIT order रखें (`buy_limit`)

> **Sugar method:** मौजूदा कीमत से नीचे खरीदने के लिए BUY LIMIT pending order रखता है।

**API जानकारी:**

* **विधि:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **रिटर्न:** Order ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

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

## 🔽 इनपुट पैरामीटर

| Parameter | Type | Required | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | trading symbol (न देने पर default symbol इस्तेमाल होगा) |
| `volume` | `float` | No | `0.01` | order का volume, lots में |
| `price` | `float` | Yes | `0.0` | limit price (मौजूदा ASK से कम होना चाहिए) |
| `comment` | `str` | No | `""` | order comment (terminal में दिखाई देगा) |
| `magic` | `int` | No | `0` | order पहचानने के लिए magic number |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `int` | order का ticket number (unique identifier) |

**ये exceptions उठ सकते हैं:**

- `ValueError` symbol न दिया हो और default सेट न हो तो
- `RuntimeError` order placement विफल हो (returned_code != 10009) तो

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- pending BUY LIMIT order बनाता है
- ASK price तय स्तर तक गिरने पर order trigger होता है
- trigger होने पर अपने-आप BUY position बन जाता है
- trigger या cancel होने तक order pending रहता है

**मुख्य व्यवहार:**

- BUY LIMIT price मौजूदा ASK से कम होना चाहिए
- order केवल तय price या उससे बेहतर price पर execute होता है
- कम कीमत पर खरीदने के लिए (गिरावट में खरीदें)
- इसमें slippage नहीं होती (limit order तय price पर ही fill होता है)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, TMT5_ORDER_TYPE_BUY_LIMIT के साथ OrderSendRequest बनाता है
2. Sugar request के साथ Service.place_order() call करता है
3. Service request को Account.order_send() तक पहुँचाता है
4. Account terminal को gRPC request भेजता है
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
6. result.order से order ticket लौटाता है
7. price तय स्तर तक पहुँचने तक order terminal में pending रहता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`buy_limit()` का उपयोग करें, जब:**

- कम कीमत पर खरीदना हो (pullback की प्रतीक्षा करें)
- कीमत के उस स्तर पर पहुँचने से पहले entry की योजना बनानी हो
- तुरंत execution पर spread देने से बचना हो
- गिरावट में खरीदने की strategy लागू करनी हो

**इन स्थितियों में उपयोग न करें:**

- तुरंत position चाहिए (`buy_market()` लें)
- मौजूदा कीमत से ऊपर खरीदना हो (`buy_stop()` लें)
- कीमत limit level तक शायद न पहुँचे (market order पर विचार करें)

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी BUY LIMIT order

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

    # मौजूदा ASK: 1.0850
    # मौजूदा कीमत से नीचे 1.0840 पर BUY LIMIT रखें
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT order लगाया गया: #{ticket}")

# Output:
# BUY LIMIT order placed: #123456791
```

### उदाहरण 2: कई limit orders (Grid trading)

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

    # मौजूदा कीमत: 1.0850
    # अलग-अलग levels पर BUY LIMIT orders रखें
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket}, {price} पर")

    print(f"कुल orders रखे गए: {len(tickets)}")
```

### उदाहरण 3: शर्त के साथ limit order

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

    # मौजूदा कीमत लें
    ask = await sugar.get_ask()

    # मौजूदा कीमत से 20 pips नीचे limit रखें
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips below

    # कीमत उचित है या नहीं, जाँचें
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"{limit_price} पर BUY LIMIT order लगाया गया")
    else:
        print("निकाली गई limit price मान्य नहीं है")
```

---

## आम गलतियाँ

**गलती 1: कीमत मौजूदा ASK से ऊपर रखना**
```python
# त्रुटि: BUY LIMIT की कीमत मौजूदा कीमत से नीचे होनी चाहिए
# मौजूदा ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**समाधान:** पुष्टि करें कि limit price मौजूदा ASK से कम है
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (below current)
ticket = await sugar.buy_limit(price=limit_price)
```

**गलती 2: कीमत का गलत format**
```python
# त्रुटि: price के बजाय pips का उपयोग
ticket = await sugar.buy_limit(price=20)  # गलत: 20 is not a price
```

**समाधान:** pips नहीं, वास्तविक price लें
```python
# पहले मौजूदा कीमत लें
ask = await sugar.get_ask()  # 1.0850

# लक्ष्य कीमत निकालें
target = ask - 0.0020  # 20 pips below for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## उपयोगी सुझाव

**सुझाव 1: price की precision के लिए symbol digits लें**
```python
# जाँचें कि price में decimal places सही हैं
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# limit price को symbol के digits के अनुसार round करें
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**सुझाव 2: Monitor pending orders**
```python
# limit order रखें
ticket = await sugar.buy_limit(price=1.0840)

# जाँचें कि order अभी pending है या fill हो चुका है
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} अभी pending है")
        break
else:
    print(f"Order {ticket} execute हुआ और position खुल गई")
```

**सुझाव 3: Combine with Stop Loss**
```python
# limit order रखें और fill होने के बाद SL जोड़ें
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# order के fill होकर position बनने की प्रतीक्षा करें
# फिर stop loss जोड़ें
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Order अभी fill नहीं हुआ")
```

---

## 📚 यह भी देखें

- [sell_limit](sell_limit.md) - SELL LIMIT pending order रखें
- [buy_stop](buy_stop.md) - BUY STOP pending order रखें
- [buy_market](buy_market.md) — तुरंत BUY position खोलें
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP के साथ BUY LIMIT order
