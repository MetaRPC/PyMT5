# SL/TP के साथ BUY LIMIT order रखें (`buy_limit_with_sltp`)

> **Sugar method:** Stop Loss और Take Profit सहित BUY LIMIT pending order रखता है।

**API जानकारी:**

* **विधि:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **रिटर्न:** Order ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Yes | `0.0` | limit price (मौजूदा ASK से कम होना चाहिए) |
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

- मौजूदा कीमत से नीचे BUY LIMIT order रखता है
- pending order पर SL/TP सेट करता है
- order fill होने पर SL/TP अपने-आप सक्रिय हो जाते हैं
- absolute prices या entry से pips, दोनों तरीके स्वीकार करता है

**मुख्य व्यवहार:**

- BUY LIMIT price मौजूदा ASK से कम होना चाहिए
- SL/TP की गणना मौजूदा price नहीं, entry price से होती है
- BUY में: SL entry से नीचे और TP entry से ऊपर होता है
- pips की गणना में entry price को आधार बनाया जाता है
- price तय स्तर तक पहुँचने तक order pending रहता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.buy_limit_with_sltp()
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
3. entry price से SL/TP निकालता है: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. TMT5_ORDER_TYPE_BUY_LIMIT और SL/TP के साथ OrderSendRequest बनाता है
5. Service → Account → gRPC के ज़रिए order भेजता है
6. order ticket लौटाता है; order pending रहता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`buy_limit_with_sltp()` का उपयोग करें, जब:**

- कम कीमत पर खरीदना हो और risk management अपने-आप चाहिए
- पहले से तय SL/TP के साथ entry की योजना हो
- protection के साथ buy the dip strategy लागू करनी हो
- market के चलने से पहले orders सेट करने हों

**इन स्थितियों में उपयोग न करें:**

- तुरंत entry चाहिए (`buy_market_with_sltp()` लें)
- order fill होने के बाद SL/TP बदलना हो
- price शायद limit level तक न पहुँचे

---

## 🔗 उदाहरण

### उदाहरण 1: pips protection के साथ गिरावट में खरीदें

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # मौजूदा ASK: 1.0850
    # SL/TP के साथ 1.0840 पर BUY LIMIT रखें
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips below 1.0840 entry
        tp_pips=100,  # 100 pips above 1.0840 entry
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT order: #{ticket}, कीमत 1.0840 पर")
    print(f"Fill होने पर: SL=1.0790, TP=1.0940")
```

### उदाहरण 2: Support level पर entry

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Support 1.0820 पर है
    support = 1.0820

    # absolute SL/TP के साथ support पर BUY LIMIT रखें
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips below support
        tp=support + 0.0100,  # TP 100 pips above
        comment="Support bounce"
    )

    print(f"Support पर order {support}: #{ticket}")
```

### उदाहरण 3: protection के साथ Grid trading

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # मौजूदा ASK: 1.0850
    # नीचे BUY LIMIT orders का grid रखें
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid order #{ticket}, entry price {entry_price} पर")

    print(f"कुल grid orders: {len(tickets)}")
```

---

## आम गलतियाँ

**गलती 1: Using current price for SL/TP calculation**
```python
# गलत: मौजूदा कीमत से SL/TP की गणना करना
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# त्रुटि: SL/TP मौजूदा कीमत (1.0850) के बजाय entry price (1.0840) के आधार पर तय होने चाहिए
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # गलत: Based on current price
    tp=ask + 0.0100   # गलत: Based on current price
)
```

**समाधान:** Calculate SL/TP from entry price or use pips
```python
entry_price = 1.0840

# विकल्प 1: pips लें (entry से गणना अपने-आप होगी)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# विकल्प 2: entry price से गणना करें
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # From entry
    tp=entry_price + 0.0100   # From entry
)
```

**गलती 2: Entry price above current ASK**
```python
# त्रुटि: BUY LIMIT मौजूदा कीमत से नीचे होना चाहिए
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Above current ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**समाधान:** Ensure limit price below current ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (below)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**गलती 3: Forgetting SL/TP direction**
```python
# त्रुटि: SL entry से ऊपर और TP entry से नीचे है (उलटी दिशा!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # गलत: Above entry
    tp=1.0830   # गलत: Below entry
)
```

**समाधान:** BUY = SL below, TP above
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Below entry
    tp=entry + 0.0100   # Above entry
)
```

---

## उपयोगी सुझाव

**सुझाव 1: Use pips for clean orders**
```python
# pips से entry के आधार पर सही SL/TP अपने-आप निकलते हैं
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Will be 1.0790
    tp_pips=100,  # Will be 1.0940
    comment="Clean setup"
)
```

**सुझाव 2: Place orders ahead of known levels**
```python
# Economic calendar के अनुसार support 1.0820 पर है
# market के उस level तक पहुँचने से पहले order रखें
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# कीमत के 1.0820 तक गिरने तक order इंतज़ार करेगा
```

**सुझाव 3: Check order status later**
```python
# order भेजें
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Later: check if filled
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} fill होकर position बन गया")
        break

if not filled:
    print(f"Order #{ticket} अभी pending है")
```

---

## 📚 यह भी देखें

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SL/TP के साथ SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - market पर SL/TP के साथ BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - SL/TP के बिना BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - fill होने के बाद SL/TP बदलें
