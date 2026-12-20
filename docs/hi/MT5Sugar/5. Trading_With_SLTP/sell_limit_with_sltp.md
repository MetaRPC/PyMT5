# SL/TP के साथ SELL LIMIT order रखें (`sell_limit_with_sltp`)

> **Sugar method:** Stop Loss और Take Profit सहित SELL LIMIT pending order रखता है।

**API जानकारी:**

* **विधि:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **रिटर्न:** Order ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | No | `0.01` | order का volume, lots में |
| `price` | `float` | Yes | `0.0` | limit price (मौजूदा BID से अधिक होना चाहिए) |
| `sl` | `Optional[float]` | No | `None` | Stop Loss की कीमत (absolute price) |
| `tp` | `Optional[float]` | No | `None` | Take Profit की कीमत (absolute price) |
| `sl_pips` | `Optional[float]` | No | `None` | entry से Stop Loss की दूरी pips में (`sl` का विकल्प) |
| `tp_pips` | `Optional[float]` | No | `None` | entry से Take Profit की दूरी pips में (`tp` का विकल्प) |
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

- मौजूदा कीमत से ऊपर SELL LIMIT order रखता है
- pending order पर SL/TP सेट करता है
- order fill होने पर SL/TP अपने-आप सक्रिय हो जाते हैं
- absolute prices या entry से pips, दोनों तरीके स्वीकार करता है

**मुख्य व्यवहार:**

- SELL LIMIT price मौजूदा BID से अधिक होना चाहिए
- SL/TP की गणना मौजूदा price नहीं, entry price से होती है
- SELL में: SL entry से ऊपर और TP entry से नीचे होता है
- pips की गणना में entry price को आधार बनाया जाता है
- price तय स्तर तक पहुँचने तक order pending रहता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar entry price parameter की पुष्टि करता है
2. sl_pips या tp_pips दिए हों तो point value जानने के लिए symbol info लेता है
3. entry price से SL/TP निकालता है: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. TMT5_ORDER_TYPE_SELL_LIMIT और SL/TP के साथ OrderSendRequest बनाता है
5. Service → Account → gRPC के ज़रिए order भेजता है
6. order ticket लौटाता है; order pending रहता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`sell_limit_with_sltp()` का उपयोग करें, जब:**

- ऊँची कीमत पर बेचना हो और risk management अपने-आप चाहिए
- पहले से तय SL/TP के साथ entry की योजना हो
- protection के साथ sell the rally strategy लागू करनी हो
- market के चलने से पहले orders सेट करने हों

**इन स्थितियों में उपयोग न करें:**

- तुरंत entry चाहिए (`sell_market_with_sltp()` लें)
- order fill होने के बाद SL/TP बदलना हो
- price शायद limit level तक न पहुँचे

---

## 🔗 उदाहरण

### उदाहरण 1: pips protection के साथ rally पर बेचें

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # मौजूदा BID: 1.0850
    # SL/TP के साथ 1.0870 पर SELL LIMIT रखें
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips above 1.0870 entry
        tp_pips=100,  # 100 pips below 1.0870 entry
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT order: #{ticket}, कीमत 1.0870 पर")
    print(f"Fill होने पर: SL=1.0920, TP=1.0770")
```

### उदाहरण 2: resistance level पर entry

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Resistance 1.0900 पर है
    resistance = 1.0900

    # absolute SL/TP के साथ resistance पर SELL LIMIT रखें
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Resistance rejection"
    )

    print(f"Resistance {resistance} पर order: #{ticket}")
```

### उदाहरण 3: Profit targets की सीढ़ी

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # पहले SELL position खोलें
    sell_ticket = await sugar.sell_market(volume=0.3)

    # फिर profit targets के रूप में SELL LIMIT orders रखें
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Profit target #{ticket}, entry price {entry} पर")
```

---

## आम गलतियाँ

**गलती 1: Entry price below current BID**
```python
# त्रुटि: SELL LIMIT मौजूदा कीमत से ऊपर होना चाहिए
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Below current BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**समाधान:** Ensure limit price above current BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (above)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**गलती 2: Wrong SL/TP direction for SELL**
```python
# त्रुटि: SL entry से नीचे और TP entry से ऊपर है (उलटी दिशा!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # गलत: Below entry
    tp=1.0900   # गलत: Above entry
)
```

**समाधान:** SELL = SL above, TP below
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Above entry (1.0920)
    tp=entry - 0.0100   # Below entry (1.0770)
)
```

**गलती 3: entry की जगह मौजूदा price से SL/TP निकालना**
```python
# गलत: SL/TP को entry price के बजाय मौजूदा कीमत के आधार पर तय करना
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # गलत: From current (1.0900)
    tp=bid - 0.0100   # गलत: From current (1.0750)
)
# Order 1.0870 पर fill होने पर SL केवल 30 pips दूर होगा!
```

**समाधान:** Use pips or calculate from entry price
```python
entry = 1.0870

# विकल्प 1: pips दें (गणना अपने-आप होगी)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips from entry
    tp_pips=100   # 100 pips from entry
)

# विकल्प 2: entry price से गणना करें
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # From entry
    tp=entry - 0.0100   # From entry
)
```

---

## उपयोगी सुझाव

**सुझाव 1: Pre-place orders at key levels**
```python
# market के resistance तक पहुँचने से पहले orders रखें
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} resistance orders रखे गए")
```

**सुझाव 2: Dynamic SL based on entry distance**
```python
# पास के targets के लिए SL कम रखें
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Close target = tight SL
    (1.0880, 40),  # Medium target = medium SL
    (1.0900, 50)   # Far target = wider SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**सुझाव 3: Combine with position scaling**
```python
# छोटी position खोलें और limit orders से और जोड़ें
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# कीमत resistance तक बढ़े तो और जोड़ें
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips above
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"शुरुआती: #{initial}, अतिरिक्त: #{add_on}")
```

---

## 📚 यह भी देखें

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP के साथ BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - market पर SL/TP के साथ SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SL/TP के बिना SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - fill होने के बाद SL/TP बदलें
