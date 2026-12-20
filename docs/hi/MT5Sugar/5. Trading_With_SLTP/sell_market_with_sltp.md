# SL/TP के साथ SELL position खोलें (`sell_market_with_sltp`)

> **Sugar method:** एक call में market price पर SELL position खोलकर Stop Loss और Take Profit भी सेट करता है।

**API जानकारी:**

* **विधि:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **रिटर्न:** Position ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | No | `None` | Stop Loss की कीमत (absolute price) |
| `tp` | `Optional[float]` | No | `None` | Take Profit की कीमत (absolute price) |
| `sl_pips` | `Optional[float]` | No | `None` | Stop Loss pips में (`sl` का विकल्प) |
| `tp_pips` | `Optional[float]` | No | `None` | Take Profit pips में (`tp` का विकल्प) |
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

- मौजूदा BID price पर SELL position खोलता है
- Stop Loss और Take Profit अपने-आप सेट करता है
- absolute prices और pips, दोनों format स्वीकार करता है
- symbol के point value से pips को SL/TP price में बदलता है

**मुख्य व्यवहार:**

- SELL में: SL entry से ऊपर और TP entry से नीचे होता है
- absolute prices (`sl`, `tp`) या pips (`sl_pips`, `tp_pips`), दोनों दे सकते हैं
- pips की गणना: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- pips दिए हों तो symbol की जानकारी प्राप्त करता है
- default slippage (फिसलन): 10 points

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar मौजूदा tick (BID price) लेता है
2. sl_pips या tp_pips दिए हों तो point value जानने के लिए symbol info लेता है
3. SL/TP price निकालता है: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. stop_loss और take_profit fields वाला OrderSendRequest बनाता है
5. Service → Account → gRPC के ज़रिए order भेजता है
6. सफल होने पर ticket number लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`sell_market_with_sltp()` का उपयोग करें, जब:**

- entry के साथ ही risk management चाहिए (SL/TP ज़रूरी हैं)
- SL/TP pips में सेट करना हो (price खुद निकालने से आसान)
- तय risk/reward वाली automated strategy बना रहे हों
- तय risk के साथ कीमत गिरने की उम्मीद हो

**इन स्थितियों में उपयोग न करें:**

- बाद में SL/TP जोड़ना हो (`sell_market()` के बाद `modify_position_sltp()` इस्तेमाल करें)
- order बदलने का जटिल logic चाहिए हो
- SL/TP not required initially

---

## 🔗 उदाहरण

### उदाहरण 1: pips का उपयोग (अनुशंसित)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL और 100 pips TP के साथ SELL खोलें
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips above entry
        tp_pips=100,  # Take Profit 100 pips below entry
        comment="1:2 risk/reward"
    )

    print(f"SELL position खुली: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### उदाहरण 2: absolute prices का उपयोग

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # मौजूदा कीमत लें
    bid = await sugar.get_bid()  # 1.0850

    # तय SL/TP prices के साथ SELL खोलें
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss at 1.0900 (above entry)
        tp=1.0750,  # Take Profit at 1.0750 (below entry)
        comment="Resistance/Support levels"
    )

    print(f"SELL at {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### उदाहरण 3: Downtrend strategy

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # जाँचें कि downtrend है या नहीं (सरल तरीका)
    bid = await sugar.get_bid()

    # trend जारी रहने की उम्मीद में SELL खोलें
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Tight stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"SELL position: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # position monitor करें
    floating_profit = await sugar.get_floating_profit()
    print(f"मौजूदा P&L: ${floating_profit:.2f}")
```

---

## आम गलतियाँ

**गलती 1: Wrong SL/TP direction for SELL**
```python
# त्रुटि: SL entry से नीचे और TP entry से ऊपर है (उलटी दिशा!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # गलत: SL below entry
    tp=1.0900   # गलत: TP above entry
)
# order संभवतः विफल होगा या तुरंत trigger हो जाएगा
```

**समाधान:** Remember SELL: SL above, TP below
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Correct: SL above entry (50 pips)
    tp=1.0750   # Correct: TP below entry (100 pips)
)
```

**गलती 2: Confusing BUY and SELL SL/TP logic**
```python
# BUY: SL नीचे, TP ऊपर
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips BELOW entry
    tp_pips=100  # 100 pips ABOVE entry
)

# SELL: SL ऊपर, TP नीचे (इसके उलट!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips ABOVE entry
    tp_pips=100  # 100 pips BELOW entry
)
```

**गलती 3: कई trades में वही absolute prices इस्तेमाल करना**
```python
# त्रुटि: market price बदल गई, पुरानी SL/TP prices मान्य नहीं रहीं
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 घंटे बाद कीमत 1.0800 पर है
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Still valid but very far (100 pips!)
    tp=1.0750   # Already hit! Order fails
)
```

**समाधान:** Use pips for consistent behavior
```python
# मौजूदा कीमत कुछ भी हो, यह काम करता है
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# बाद में भी सही तरीके से काम करता है
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## उपयोगी सुझाव

**सुझाव 1: Trailing SELL with improving entry**
```python
# कीमत गिर रही हो तो बेहतर entry की प्रतीक्षा करें
initial_bid = await sugar.get_bid()  # 1.0850

# 60 सेकंड प्रतीक्षा करें
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# बेहतर entry (कीमत गिर गई)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**सुझाव 2: Combine with resistance levels**
```python
# resistance पर बेचें और SL उससे ऊपर रखें
resistance = 1.0900
bid = await sugar.get_bid()

# resistance के पास होने पर ही trade करें
if abs(bid - resistance) < 0.0010:  # Within 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Sell at resistance"
    )
```

**सुझाव 3: Scale in with multiple positions**
```python
# अलग-अलग TP levels के साथ कई SELL positions खोलें
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} हिस्सों में positions खोली गईं")
```

---

## 📚 यह भी देखें

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP के साथ BUY खोलें
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SL/TP के साथ SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SL/TP के बिना SELL खोलें
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - खोलने के बाद SL/TP बदलें
