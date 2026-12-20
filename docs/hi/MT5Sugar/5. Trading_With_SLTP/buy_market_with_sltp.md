# SL/TP के साथ BUY position खोलें (`buy_market_with_sltp`)

> **Sugar method:** एक call में market price पर BUY position खोलकर Stop Loss और Take Profit भी सेट करता है।

**API जानकारी:**

* **विधि:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **रिटर्न:** Position ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def buy_market_with_sltp(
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

- मौजूदा ASK price पर BUY position खोलता है
- Stop Loss और Take Profit अपने-आप सेट करता है
- absolute price और pips, दोनों तरीके स्वीकार करता है
- symbol के point value से pips को SL/TP price में बदलता है

**मुख्य व्यवहार:**

- BUY में: SL entry से नीचे और TP entry से ऊपर होता है
- absolute prices (sl, tp) या pips (sl_pips, tp_pips) में से कोई एक तरीका इस्तेमाल करें
- pips की गणना: `price ± (pips × point × 10)`
- pips दिए हों तो symbol info लेता है
- default slippage (फिसलन): 10 points

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar मौजूदा tick (ASK price) लेता है
2. sl_pips या tp_pips दिए हों तो point value जानने के लिए symbol info लेता है
3. SL/TP price निकालता है: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. stop_loss और take_profit fields वाला OrderSendRequest बनाता है
5. Service → Account → gRPC के ज़रिए order भेजता है
6. सफल होने पर ticket number लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`buy_market_with_sltp()` का उपयोग करें, जब:**

- entry के साथ ही risk management चाहिए (SL/TP ज़रूरी हैं)
- SL/TP pips में सेट करना हो (price खुद निकालने से आसान)
- तय risk/reward वाली automated strategy बना रहे हों
- position खुलते ही protection चाहिए

**इन स्थितियों में उपयोग न करें:**

- SL/TP बाद में जोड़ना हो (`buy_market()` के बाद `modify_position_sltp()` लें)
- order बदलने की जटिल logic चाहिए
- शुरुआत में SL/TP की ज़रूरत न हो

---

## 🔗 उदाहरण

### उदाहरण 1: pips का उपयोग (अनुशंसित)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL और 100 pips TP के साथ BUY खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips below entry
        tp_pips=100,  # Take Profit 100 pips above entry
        comment="1:2 risk/reward"
    )

    print(f"BUY position खुली: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### उदाहरण 2: absolute prices का उपयोग

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # मौजूदा कीमत लें
    ask = await sugar.get_ask()  # 1.0850

    # तय SL/TP prices के साथ BUY खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950,  # Take Profit at 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY at {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### उदाहरण 3: Risk management strategy

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # तय risk: account balance का 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risk

    # 50 pip SL के आधार पर volume निकालें
    # EURUSD के लिए: 0.1 lot पर 1 pip = $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Simplified

    # 1:2 risk/reward के साथ खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"position: #{ticket}")
    print(f"जोखिम: ${risk_amount:.2f} (बैलेंस ${balance} का 1%)")
    print(f"मात्रा: {volume:.2f} lots")
```

---

## आम गलतियाँ

**गलती 1: Mixing pips and prices**
```python
# त्रुटि: sl/tp और sl_pips/tp_pips को एक साथ न मिलाएँ
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute price
    tp_pips=100     # Pips
)
# दोनों लागू होंगे और tp_pips, tp को overwrite करेगा
```

**समाधान:** absolute prices या pips में से कोई एक तरीका अपनाएँ, दोनों नहीं
```python
# विकल्प 1: सभी दूरियाँ pips में दें
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# विकल्प 2: सभी prices absolute रूप में दें
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**गलती 2: Wrong SL/TP direction for BUY**
```python
# त्रुटि: SL entry से ऊपर और TP entry से नीचे है (उलटी दिशा!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # गलत: SL above entry
    tp=1.0800   # गलत: TP below entry
)
# order संभवतः विफल होगा या तुरंत trigger हो जाएगा
```

**समाधान:** Remember BUY: SL below, TP above
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correct: SL below entry (50 pips)
    tp=1.0950   # Correct: TP above entry (100 pips)
)
```

**गलती 3: SL/TP too close to entry**
```python
# त्रुटि: broker का minimum stop level पूरा नहीं हुआ
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Too close (broker min is 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**समाधान:** Check broker's minimum stop level
```python
# SL/TP की उचित दूरी रखें
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Above broker minimum
    tp_pips=40
)
```

---

## उपयोगी सुझाव

**सुझाव 1: Quick 1:2 risk/reward ratio**
```python
# 1:2 R/R के लिए TP को SL का 2 गुना रखें
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**सुझाव 2: Use pips for consistent risk across symbols**
```python
# अलग-अलग symbols पर pips की यही values इस्तेमाल कर सकते हैं
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} की position: #{ticket}")
```

**सुझाव 3: Calculate actual risk amount**
```python
# trade से पहले वास्तविक dollar risk जाँचें
sl_pips = 50
volume = 0.1

# EURUSD के लिए: 0.1 lot पर 1 pip ≈ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"{volume} lots और {sl_pips} pip SL पर जोखिम: ${risk_dollars}")

if risk_dollars <= 100:  # Max risk check
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 यह भी देखें

- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP के साथ SELL खोलें
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP के साथ BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - SL/TP के बिना BUY खोलें
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - खोलने के बाद SL/TP बदलें
