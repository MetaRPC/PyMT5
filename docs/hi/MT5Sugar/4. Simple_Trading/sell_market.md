# Market price पर SELL position खोलें (`sell_market`)

> **Sugar method:** एक call में मौजूदा market price पर SELL position खोलता है।

**API जानकारी:**

* **विधि:** `sugar.sell_market(symbol, volume, comment, magic)`
* **रिटर्न:** Position ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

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

- terminal से मौजूदा BID price लेता है
- SELL market order request बनाता है
- order को 10 points slippage tolerance के साथ execute करता है
- सफल होने पर ticket number लौटाता है

**मुख्य व्यवहार:**

- कीमत गिरने पर SELL में profit होता है
- BID price (कम कीमत) का उपयोग करता है
- default slippage: 10 points
- order विफल होने पर exception उठाता है
- position तुरंत market price पर खुल जाती है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.sell_market()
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
2. Sugar, TMT5_ORDER_TYPE_SELL के साथ OrderSendRequest बनाता है
3. Sugar request के साथ Service.place_order() call करता है
4. Service request को Account.order_send() तक पहुँचाता है
5. Account terminal को gRPC request भेजता है
6. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
7. result.order से ticket number लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`sell_market()` का उपयोग करें, जब:**

- आपको उम्मीद है कि कीमत नीचे जाएगी
- position तुरंत execute करनी है
- entry के साथ Stop Loss या Take Profit नहीं चाहिए (सरल entry)
- बुनियादी trading strategy बना रहे हैं

**इन स्थितियों में उपयोग न करें:**

- entry के साथ SL/TP चाहिए (`sell_market_with_sltp()` लें)
- तय कीमत पर entry चाहिए (`sell_limit()` या `sell_stop()` लें)
- market बंद है या liquidity कम है
- कीमत बहुत तेज़ी से बदल रही है (pending orders पर विचार करें)

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी SELL position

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

    # default volume (0.01 lot) के साथ SELL position खोलें
    ticket = await sugar.sell_market()
    print(f"Position खुली: #{ticket}")

# Output:
# Position opened: #123456790
```

### उदाहरण 2: custom parameters के साथ SELL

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

    # GBPUSD पर 0.1 lot की SELL position खोलें
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### उदाहरण 3: Hedging strategy (BUY + SELL)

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
        # hedge के लिए विपरीत positions खोलें
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge खुला: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # बाद में मुनाफ़े वाली side monitor करके बंद करें
        balance = await sugar.get_balance()
        print(f"बैलेंस: ${balance}")

    except RuntimeError as e:
        print(f"Hedging विफल: {e}")
```

---

## आम गलतियाँ

**गलती 1: Confusing BUY and SELL**
```python
# गलत: यह मानना कि SELL करने से खुली position बंद हो जाएगी
# SELL एक नई position खोलता है, जिसमें कीमत गिरने पर profit होता है
ticket = await sugar.sell_market()  # Opens new SELL position

# position बंद करने के लिए close_position() का उपयोग करें
await sugar.close_position(ticket)
```

**समाधान:** याद रखें: SELL से short position खुलती है
```python
# short (SELL) position खोलें
sell_ticket = await sugar.sell_market()  # Profit if price drops

# उस position को बंद करें
await sugar.close_position(sell_ticket)
```

**गलती 2: BID की जगह ASK को ध्यान में रखना**
```python
# SELL में BID price (कम कीमत) इस्तेमाल होती है
# अगर मौजूदा कीमतें BID=1.08430 और ASK=1.08445 हैं
# SELL, 1.08430 (BID) पर खुलता है
# कीमत 1.08430 से नीचे जाए तो profit होगा
```

**समाधान:** याद रखें: SELL में BID और BUY में ASK इस्तेमाल होता है
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL, BID पर खुलता है
sell_ticket = await sugar.sell_market()  # Opens at 1.08430
```

**गलती 3: profit की दिशा को लेकर गलत उम्मीद**
```python
# गलत: कीमत बढ़ने पर profit की उम्मीद करना
ticket = await sugar.sell_market()
# कीमत 1.0843 से 1.0850 तक जाती है
# नतीजा: नुकसान (profit नहीं)

# सही: कीमत गिरने पर profit
ticket = await sugar.sell_market()
# कीमत 1.0843 से 1.0835 तक गिरती है
# नतीजा: PROFIT
```

---

## उपयोगी सुझाव

**सुझाव 1: SELL करने से पहले trend जाँचें**
```python
# trend जानने के लिए simple moving average crossover
current_price = await sugar.get_bid()

# कीमत moving average से नीचे हो तो SELL करें (downtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**सुझाव 2: position monitoring के साथ इस्तेमाल करें**
```python
import asyncio

# SELL खोलें और profit monitor करें
ticket = await sugar.sell_market(volume=0.1)

# लक्ष्य तक पहुँचने तक position का profit जाँचते रहें
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position no longer open
    print(f"मौजूदा profit: ${pos.profit:.2f}")

    # profit लक्ष्य तक पहुँचने पर position बंद करें
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**सुझाव 3: SELL करने से पहले spread जाँचें**
```python
# बेचने से पहले spread कम है या नहीं, जाँचें
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"SELL के लिए spread बहुत ज़्यादा है: {spread}")
```

---

## 📚 यह भी देखें

- [buy_market](buy_market.md) - market price पर BUY position खोलें
- [sell_limit](sell_limit.md) - SELL LIMIT pending order रखें
- [sell_stop](sell_stop.md) - SELL STOP pending order रखें
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP के साथ SELL खोलें
- [close_position](../6.%20Position_Management/close_position.md) - ticket से position बंद करें
