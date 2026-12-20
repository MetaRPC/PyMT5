# position का केवल Take Profit बदलें (`modify_position_tp`)

> **Sugar method:** position का केवल Take Profit बदलने का आसान method।

**API जानकारी:**

* **विधि:** `sugar.modify_position_tp(ticket, tp)`
* **रिटर्न:** सफलतापूर्वक बदलाव होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | position का ticket number |
| `tp` | `float` | Yes | - | Take Profit की नई कीमत |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | बदलाव सफल होने पर `True` (return_code == 10009), अन्यथा `False` |

**ये exceptions उठ सकते हैं:**
- दिए गए ticket वाली position न मिलने पर `ValueError`

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- केवल Take Profit की कीमत बदलता है
- Stop Loss को जस का तस रखता है
- `modify_position_sltp()` का सुविधाजनक wrapper है
- केवल TP बदलने के लिए आसान syntax देता है

**मुख्य व्यवहार:**

- Stop Loss में बदलाव नहीं होता
- broker का minimum stop level मानना ज़रूरी है
- TP position की दिशा के अनुसार सही होना चाहिए
- अंदरूनी तौर पर `modify_position_sltp(ticket, sl=None, tp=tp)` call करता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, tp parameter और sl=None के साथ modify_position_sltp() call करता है
2. पूरी प्रक्रिया के लिए [modify_position_sltp](modify_position_sltp.md) देखें
3. मौजूदा position की Stop Loss value जस की तस रखी जाती है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## कब उपयोग करें

**`modify_position_tp()` का उपयोग करें, जब:**

- केवल Take Profit बदलना हो
- profit target बढ़ाना हो
- जिस position में TP न हो, उसमें TP जोड़ना हो
- Stop Loss को जस का तस रखना हो

**इन स्थितियों में उपयोग न करें:**

- SL और TP दोनों बदलने हों (`modify_position_sltp()` लें)
- केवल SL बदलना हो (`modify_position_sl()` लें)

---

## 🔗 उदाहरण

### उदाहरण 1: position में TP जोड़ें

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position खोलें without TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # No TP initially
    )

    print(f"Position खुली: #{ticket}; अभी केवल SL सेट है")

    # बाद में Take Profit जोड़ें
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP यहाँ जोड़ा गया {tp_price}")

```

### उदाहरण 2: profit target बढ़ाएँ

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # कम जोखिम वाला TP लगाकर position खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"शुरुआती TP: {initial_tp} (50 pips)")

    # Trend जारी रहे तो TP को आगे बढ़ाएँ
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP को 100 pips तक बढ़ाएँ
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP को {new_tp} (100 pips) तक बढ़ाया गया")

```

### उदाहरण 3: volatility के आधार पर dynamic TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # हाल की price movement के आधार पर TP निकालें (सरल उदाहरण)
    # वास्तविक स्थिति में ATR या volatility का कोई और माप लें
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP को मौजूदा spread का 3 गुना रखें
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamic TP {tp_price} पर सेट किया गया")
        print(f"TP की दूरी: {tp_distance:.5f}")

```

---

## आम गलतियाँ

**गलती 1: यह भूलना कि SL नहीं बदलता**
```python
# position का SL 1.0800 हो तो वह 1.0800 ही रहेगा
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL हटता नहीं, 1.0800 पर बना रहता है
```

**समाधान:** To also modify SL, use modify_position_sltp()
```python
# दोनों बदलें
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**गलती 2: TP की गलत दिशा चुनना**
```python
# 1.0850 पर BUY position
ticket = await sugar.buy_market()

# त्रुटि: TP entry price से नीचे है
await sugar.modify_position_tp(ticket, tp=1.0800)  # Wrong direction
```

**समाधान:** Remember BUY: TP above entry
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**गलती 3: TP को बहुत पास रखना**
```python
# broker एक न्यूनतम दूरी तय करता है
bid = await sugar.get_bid()  # 1.0850

# त्रुटि: TP केवल 2 pips दूर है (broker का minimum 10 है)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False लौटाता है
```

**समाधान:** Respect broker's minimum stop level
```python
bid = await sugar.get_bid()

# कम से कम broker का minimum रखें (जैसे, 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## उपयोगी सुझाव

**सुझाव 1: Remove TP by setting to 0**
```python
# Take Profit हटाएँ (SL बनाए रखें)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**सुझाव 2: Scale TP based on position size**
```python
# बड़ी position = पास का TP (कम risk)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # बड़ी position: सावधानी वाला TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # छोटी position: बड़ा TP (100 pips)
        tp = pos.price_open + 0.0100

    # BUY positions के लिए
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**सुझाव 3: Progressive TP adjustment**
```python
# position के profit में जाने पर TP बढ़ाएँ
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive targets

for new_tp in tps:
    # मौजूदा TP के पास कीमत पहुँचने की प्रतीक्षा करें
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP को {new_tp} तक बढ़ाया गया")
```

---

## 📚 यह भी देखें

- [modify_position_sl](modify_position_sl.md) - केवल Stop Loss बदलें
- [modify_position_sltp](modify_position_sltp.md) - SL और TP दोनों बदलें
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP के साथ खोलें
- [close_position](close_position.md) - position बंद करें
