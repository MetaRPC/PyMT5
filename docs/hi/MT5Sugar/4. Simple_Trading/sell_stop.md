# SELL STOP order रखें (`sell_stop`)

> **Sugar method:** मौजूदा कीमत से नीचे बेचने के लिए SELL STOP pending order रखता है (breakdown entry)।

**API जानकारी:**

* **विधि:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **रिटर्न:** Order ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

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

## 🔽 इनपुट पैरामीटर

| Parameter | Type | Required | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | trading symbol (न देने पर default symbol इस्तेमाल होगा) |
| `volume` | `float` | No | `0.01` | order का volume, lots में |
| `price` | `float` | Yes | `0.0` | stop price (मौजूदा BID से कम होना चाहिए) |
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

- pending SELL STOP order बनाता है
- BID price तय स्तर तक गिरने पर order trigger होता है
- trigger होने पर अपने-आप SELL position बन जाता है
- trigger या cancel होने तक order pending रहता है

**मुख्य व्यवहार:**

- SELL STOP price मौजूदा BID से कम होना चाहिए
- breakdown trading के लिए (कीमत support तोड़े तो बेचें)
- stop price पहुँचने पर market पर execute होता है (ज़रूरी नहीं कि उसी price पर हो)
- trend-following और support टूटने पर trade करने की strategies में उपयोगी

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, TMT5_ORDER_TYPE_SELL_STOP के साथ OrderSendRequest बनाता है
2. Sugar request के साथ Service.place_order() call करता है
3. Service request को Account.order_send() तक पहुँचाता है
4. Account terminal को gRPC request भेजता है
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
6. result.order से order ticket लौटाता है
7. price stop level तक पहुँचने तक order pending रहता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`sell_stop()` का उपयोग करें, जब:**

- support के नीचे breakdown पर trade करना हो
- नीचे जाते trend का साथ देना हो (momentum पर बेचें)
- केवल कीमत से दिशा की पुष्टि होने पर entry लेनी हो
- breakdown strategies लागू करनी हों

**इन स्थितियों में उपयोग न करें:**

- तुरंत position चाहिए (`sell_market()` लें)
- ऊँची कीमत पर बेचना हो (`sell_limit()` लें)
- stop तक पहुँचने से पहले कीमत पलट सकती हो
- range-bound market में (false breakdown का जोखिम)

---

## 🔗 उदाहरण

### उदाहरण 1: breakdown में बुनियादी entry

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

    # मौजूदा BID: 1.0850
    # support 1.0830 पर है
    # support से नीचे SELL STOP रखें
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP order रखा गया: #{ticket}")

# Output:
# SELL STOP order placed: #123456794
```

### उदाहरण 2: कई support स्तर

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

    # मौजूदा कीमत: 1.0850
    # अहम support स्तर
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # हर support से थोड़ा नीचे SELL STOP रखें
        stop_price = support - 0.0005  # 5 pips below

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"{stop_price} पर SELL STOP: #{ticket}")

    print(f"Breakdown orders की कुल संख्या: {len(tickets)}")
```

### उदाहरण 3: SELL STOP के साथ trend-following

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

    # मौजूदा नीची कीमत लें
    bid = await sugar.get_bid()

    # मौजूदा कीमत से 20 pips नीचे SELL STOP रखें
    # (entry तभी होगी जब downtrend जारी रहे)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips below

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP यहाँ {stop_price} (downtrend की पुष्टि करता है)")
    print(f"order: #{ticket}")
```

---

## आम गलतियाँ

**गलती 1: कीमत मौजूदा BID से ऊपर रखना**
```python
# त्रुटि: SELL STOP की कीमत मौजूदा कीमत से नीचे होनी चाहिए
# मौजूदा BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**समाधान:** Ensure stop price is below current BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (below current)
ticket = await sugar.sell_stop(price=stop_price)
```

**गलती 2: SELL STOP और SELL LIMIT में भ्रम**
```python
# SELL LIMIT: मौजूदा कीमत से ऊपर बेचें (बेहतर कीमत पर)
# SELL STOP: मौजूदा कीमत से नीचे बेचें (breakdown पर)

# मौजूदा कीमत: 1.0850

# LIMIT: कीमत 1.0870 तक बढ़े तो बेचें
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: कीमत 1.0830 तक गिरे तो बेचें
sell_stop = await sugar.sell_stop(price=1.0830)
```

**गलती 3: false breakdowns**
```python
# कीमत stop level को छूकर पलट जाती है
# order 1.0830 पर trigger होता है, फिर कीमत 1.0850 तक बढ़ती है
# नतीजा: तुरंत नुकसान

# Stop order 1.0830 पर रखा गया है
ticket = await sugar.sell_stop(price=1.0830)
# कीमत गिरकर 1.0829 पहुँचती है (order trigger होता है)
# कीमत वापस 1.0850 पर चढ़ती है (नुकसान)
```

**समाधान:** अहम level से आगे buffer के साथ stop रखें
```python
# support के पार buffer जोड़ें
support = 1.0830
buffer = 0.0005  # 5 pips buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## उपयोगी सुझाव

**सुझाव 1: daily low के साथ इस्तेमाल करें**
```python
# breakdown strategy: कल के low से नीचे बेचें
yesterday_low = 1.0835

# 5 pips नीचे SELL STOP रखें
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**सुझाव 2: कई timeframes के साथ इस्तेमाल करें**
```python
# support से नीचे SELL STOP रखें कई timeframes पर
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# सबसे मज़बूत (सबसे निचले) support का उपयोग करें
main_support = min(h4_support, h1_support, m15_support)

# सबसे मज़बूत support से नीचे रखें
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 यह भी देखें

- [buy_stop](buy_stop.md) - BUY STOP pending order रखें
- [sell_limit](sell_limit.md) - SELL LIMIT pending order रखें
- [sell_market](sell_market.md) — तुरंत SELL position खोलें

