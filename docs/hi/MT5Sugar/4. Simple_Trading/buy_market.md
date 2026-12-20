# Market price पर BUY position खोलें (`buy_market`)

> **Sugar method:** एक call में मौजूदा market price पर BUY position खोलता है।

**API जानकारी:**

* **विधि:** `sugar.buy_market(symbol, volume, comment, magic)`
* **रिटर्न:** Position ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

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

## 🔽 इनपुट पैरामीटर

| Parameter | Type | Required | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | trading symbol (न देने पर default symbol इस्तेमाल होगा) |
| `volume` | `float` | No | `0.01` | position का volume, lots में |
| `comment` | `str` | No | `""` | order comment (terminal में दिखाई देगा) |
| `magic` | `int` | No | `0` | order पहचानने के लिए magic number |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `int` | position का ticket number (unique identifier) |

**ये exceptions उठ सकते हैं:**

- `ValueError` symbol न दिया हो और default सेट न हो तो
- `RuntimeError` order execution विफल हो (returned_code != 10009) तो

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- terminal से मौजूदा ASK price लेता है
- BUY market order request बनाता है
- order को 10 points slippage tolerance के साथ execute करता है
- सफल होने पर ticket number लौटाता है

**मुख्य व्यवहार:**

- कीमत बढ़ने पर BUY में profit होता है
- ASK price (ऊँची कीमत) का उपयोग करता है
- default slippage: 10 points
- order विफल होने पर exception उठाता है
- position तुरंत market price पर खुल जाती है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.buy_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, Service layer से मौजूदा tick लेता है
2. Sugar, TMT5_ORDER_TYPE_BUY के साथ OrderSendRequest बनाता है
3. Sugar request के साथ Service.place_order() call करता है
4. Service request को Account.order_send() तक पहुँचाता है
5. Account terminal को gRPC request भेजता है
6. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
7. result.order से ticket number लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`buy_market()` का उपयोग करें, जब:**

- आपको उम्मीद है कि कीमत ऊपर जाएगी
- position तुरंत execute करनी है
- entry के साथ Stop Loss या Take Profit नहीं चाहिए (सरल entry)
- बुनियादी trading strategy बना रहे हैं

**इन स्थितियों में उपयोग न करें:**

- entry के साथ SL/TP चाहिए (`buy_market_with_sltp()` लें)
- तय कीमत पर entry चाहिए (`buy_limit()` या `buy_stop()` लें)
- market बंद है या liquidity कम है
- कीमत बहुत तेज़ी से बदल रही है (pending orders पर विचार करें)

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी BUY position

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

    # default volume (0.01 lot) के साथ BUY position खोलें
    ticket = await sugar.buy_market()
    print(f"Position खुली: #{ticket}")

# Output:
# Position opened: #123456789
```

### उदाहरण 2: custom parameters के साथ BUY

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

    # GBPUSD पर 0.1 lot की BUY position खोलें
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### उदाहरण 3: error-handling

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
        print(f"सफलता! ticket: {ticket}")

        # trade के बाद मौजूदा balance लें
        balance = await sugar.get_balance()
        print(f"नया balance: ${balance}")

    except RuntimeError as e:
        print(f"Order विफल: {e}")
        # विफलता को संभालें (जैसे, margin कम होना या market बंद होना)
```

---

## आम गलतियाँ

**गलती 1: No symbol specified**
```python
# त्रुटि: default symbol सेट नहीं है
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Raises ValueError
```

**समाधान:** हमेशा default सेट करें या symbol साफ़ तौर पर दें
```python
# विकल्प 1: default सेट करें
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# विकल्प 2: स्पष्ट रूप से दें
ticket = await sugar.buy_market(symbol="EURUSD")
```

**गलती 2: margin की कमी**
```python
# त्रुटि: account margin की क्षमता से बड़ी position खोलने की कोशिश
try:
    ticket = await sugar.buy_market(volume=10.0)  # Too large
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**समाधान:** trade से पहले free margin जाँचें
```python
free_margin = await sugar.get_free_margin()
# free margin के आधार पर सुरक्षित volume निकालें
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**गलती 3: market बंद होना**
```python
# त्रुटि: weekend या छुट्टियों के दौरान trade करने की कोशिश
try:
    ticket = await sugar.buy_market()  # market बंद होना
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**समाधान:** market hours जाँचें या स्थिति को ठीक से संभालें
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Market बंद है, बाद में फिर कोशिश करेंगे")
    else:
        raise
```

---

## उपयोगी सुझाव

**सुझाव 1: बाद के operations के लिए ticket सहेजें**
```python
# position खोलें और ticket सहेजें
ticket = await sugar.buy_market(volume=0.1)

# बाद में: यही position बंद करें
await sugar.close_position(ticket)
```

**सुझाव 2: trades को समूहित करने के लिए magic numbers का उपयोग करें**
```python
# Strategy 1 के trades में magic 1000 इस्तेमाल करें
ticket1 = await sugar.buy_market(magic=1000)

# Strategy 2 के trades में magic 2000 इस्तेमाल करें
ticket2 = await sugar.buy_market(magic=2000)

# magic number के आधार पर केवल Strategy 1 के trades बंद करें
```

**सुझाव 3: Check price before opening**
```python
# entry price उचित है या नहीं, जाँचें
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# spread उचित हो तभी trade करें
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread बहुत ज़्यादा है: {spread}")
```

---

## 📚 यह भी देखें

- [sell_market](sell_market.md) - market price पर SELL position खोलें
- [buy_limit](buy_limit.md) - BUY LIMIT pending order रखें
- [buy_stop](buy_stop.md) - BUY STOP pending order रखें
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP के साथ BUY खोलें
- [close_position](../6.%20Position_Management/close_position.md) - ticket से position बंद करें
