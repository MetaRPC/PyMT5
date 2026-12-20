# BUY STOP order रखें (`buy_stop`)

> **Sugar method:** मौजूदा कीमत से ऊपर खरीदने के लिए BUY STOP pending order रखता है (breakout entry)।

**API जानकारी:**

* **विधि:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **रिटर्न:** Order ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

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

## 🔽 इनपुट पैरामीटर

| Parameter | Type | Required | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | trading symbol (न देने पर default symbol इस्तेमाल होगा) |
| `volume` | `float` | No | `0.01` | order का volume, lots में |
| `price` | `float` | Yes | `0.0` | stop price (मौजूदा ASK से अधिक होना चाहिए) |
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

- pending BUY STOP order बनाता है
- ASK price तय स्तर तक बढ़ने पर order trigger होता है
- trigger होने पर अपने-आप BUY position बन जाता है
- trigger या cancel होने तक order pending रहता है

**मुख्य व्यवहार:**

- BUY STOP price मौजूदा ASK से अधिक होना चाहिए
- breakout trading के लिए (कीमत resistance तोड़े तो खरीदें)
- stop price पहुँचने पर market पर execute होता है (ज़रूरी नहीं कि उसी price पर हो)
- trend-following strategies में उपयोगी

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, TMT5_ORDER_TYPE_BUY_STOP के साथ OrderSendRequest बनाता है
2. Sugar request के साथ Service.place_order() call करता है
3. Service request को Account.order_send() तक पहुँचाता है
4. Account terminal को gRPC request भेजता है
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
6. result.order से order ticket लौटाता है
7. price stop level तक पहुँचने तक order pending रहता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`buy_stop()` का उपयोग करें, जब:**

- resistance के ऊपर breakout पर trade करना हो
- ऊपर जाते trend का साथ देना हो (momentum पर खरीदें)
- केवल कीमत से दिशा की पुष्टि होने पर entry लेनी हो
- breakout strategies लागू करनी हों

**इन स्थितियों में उपयोग न करें:**

- तुरंत position चाहिए (`buy_market()` लें)
- कम कीमत पर खरीदना हो (`buy_limit()` लें)
- stop तक पहुँचने से पहले कीमत पलट सकती हो
- range-bound market में (false breakout का जोखिम)

---

## 🔗 उदाहरण

### उदाहरण 1: breakout में बुनियादी entry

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

    # मौजूदा ASK: 1.0850
    # resistance 1.0870 पर है
    # resistance से ऊपर BUY STOP रखें
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP order रखा गया: #{ticket}")

# Output:
# BUY STOP order placed: #123456793
```

### उदाहरण 2: कई breakout स्तर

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

    # मौजूदा कीमत: 1.0850
    # अहम resistance स्तर
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # हर resistance से थोड़ा ऊपर BUY STOP रखें
        stop_price = resistance + 0.0005  # 5 pips above

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"{stop_price} पर BUY STOP: #{ticket}")

    print(f"Breakout orders की कुल संख्या: {len(tickets)}")
```

### उदाहरण 3: BUY STOP के साथ trend-following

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

    # मौजूदा ऊँची कीमत लें
    ask = await sugar.get_ask()

    # मौजूदा कीमत से 20 pips ऊपर BUY STOP रखें
    # (entry तभी होगी जब uptrend जारी रहे)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips above

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP यहाँ {stop_price} (uptrend की पुष्टि करता है)")
    print(f"order: #{ticket}")
```

---

## आम गलतियाँ

**गलती 1: कीमत मौजूदा ASK से नीचे रखना**
```python
# त्रुटि: BUY STOP की कीमत मौजूदा कीमत से ऊपर होनी चाहिए
# मौजूदा ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**समाधान:** पुष्टि करें कि stop price मौजूदा ASK से ऊपर है
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (above current)
ticket = await sugar.buy_stop(price=stop_price)
```

**गलती 2: BUY STOP और BUY LIMIT में भ्रम**
```python
# BUY LIMIT: मौजूदा कीमत से नीचे खरीदें (बेहतर कीमत पर)
# BUY STOP: मौजूदा कीमत से ऊपर खरीदें (breakout पर)

# मौजूदा कीमत: 1.0850

# LIMIT: कीमत 1.0840 तक गिरे तो खरीदें
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: कीमत 1.0870 तक बढ़े तो खरीदें
buy_stop = await sugar.buy_stop(price=1.0870)
```

**गलती 3: false breakouts**
```python
# कीमत stop level को छूकर पलट जाती है
# order 1.0870 पर trigger होता है, फिर कीमत 1.0850 तक गिरती है
# नतीजा: तुरंत नुकसान

# Stop order 1.0870 पर रखा गया है
ticket = await sugar.buy_stop(price=1.0870)
# कीमत उछलकर 1.0871 पहुँचती है (order trigger होता है)
# कीमत वापस 1.0850 पर आती है (नुकसान)
```

**समाधान:** अहम level से आगे buffer के साथ stop रखें
```python
# resistance के पार buffer जोड़ें
resistance = 1.0870
buffer = 0.0005  # 5 pips buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## उपयोगी सुझाव

**सुझाव 1: Combine with Stop Loss**
```python
# SL की योजना के साथ BUY STOP रखें
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips below entry

# order रखें
ticket = await sugar.buy_stop(price=stop_price)

# order fill होकर position बनने पर SL जोड़ें
# position खुलने पर monitor करें और बदलाव करें
```

**सुझाव 2: daily high के साथ इस्तेमाल करें**
```python
# Breakout strategy: कल के high से ऊपर खरीदें
yesterday_high = 1.0865

# 5 pips ऊपर BUY STOP लगाएँ
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 यह भी देखें

- [sell_stop](sell_stop.md) - SELL STOP pending order रखें
- [buy_limit](buy_limit.md) - BUY LIMIT pending order रखें
- [buy_market](buy_market.md) — तुरंत BUY position खोलें
