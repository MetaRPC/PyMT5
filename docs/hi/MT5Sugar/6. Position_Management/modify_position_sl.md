# position का केवल Stop Loss बदलें (`modify_position_sl`)

> **Sugar method:** position का केवल Stop Loss बदलने का आसान method।

**API जानकारी:**

* **विधि:** `sugar.modify_position_sl(ticket, sl)`
* **रिटर्न:** सफलतापूर्वक बदलाव होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | position का ticket number |
| `sl` | `float` | Yes | - | Stop Loss की नई कीमत |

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

- केवल Stop Loss की कीमत बदलता है
- Take Profit को जस का तस रखता है
- `modify_position_sltp()` का सुविधाजनक wrapper है
- केवल SL बदलने के लिए आसान syntax देता है

**मुख्य व्यवहार:**

- Take Profit में बदलाव नहीं होता
- broker का minimum stop level मानना ज़रूरी है
- SL position की दिशा के अनुसार सही होना चाहिए
- अंदरूनी तौर पर `modify_position_sltp(ticket, sl=sl, tp=None)` call करता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, sl parameter और tp=None के साथ modify_position_sltp() call करता है
2. पूरी प्रक्रिया के लिए [modify_position_sltp](modify_position_sltp.md) देखें
3. मौजूदा position की Take Profit value जस की तस रखी जाती है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## कब उपयोग करें

**`modify_position_sl()` का उपयोग करें, जब:**

- केवल Stop Loss बदलना हो
- trailing stop लागू करना हो
- SL को breakeven पर ले जाना हो
- Take Profit को जस का तस रखना हो

**इन स्थितियों में उपयोग न करें:**

- SL और TP दोनों बदलने हों (`modify_position_sltp()` लें)
- केवल TP बदलना हो (`modify_position_tp()` लें)

---

## 🔗 उदाहरण

### उदाहरण 1: SL को breakeven पर ले जाएँ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position खोलें at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pips का profit होने तक इंतज़ार करें
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL को breakeven पर ले जाएँ (TP पहले वाले target पर रहेगा)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL breakeven पर ले जाया गया: {entry_price}")
                break

        await asyncio.sleep(5)

```

### उदाहरण 2: Stop Loss को कसें

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL के साथ position खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"शुरुआती SL: {initial_sl}")

    # कुछ समय बाद दूरी घटाकर 30 pips करें
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL कसकर यहाँ सेट किया: {new_sl}")

```

### उदाहरण 3: साधारण trailing stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position खोलें
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # stop को price के साथ आगे बढ़ाएँ
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL को सिर्फ ऊपर ले जाएँ
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL को यहाँ तक आगे बढ़ाया: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## आम गलतियाँ

**गलती 1: यह भूलना कि TP नहीं बदलता**
```python
# position का TP 1.0950 हो तो वह 1.0950 ही रहेगा
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP हटता नहीं, 1.0950 पर बना रहता है
```

**समाधान:** To also modify TP, use modify_position_sltp()
```python
# दोनों बदलें
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**गलती 2: SL की गलत दिशा चुनना**
```python
# 1.0850 पर BUY position
ticket = await sugar.buy_market()

# त्रुटि: SL entry price से ऊपर है
await sugar.modify_position_sl(ticket, sl=1.0900)  # Wrong direction
```

**समाधान:** Remember BUY: SL below entry
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**गलती 3: रिटर्न वैल्यू न जाँचना**
```python
# broker की limits आदि के कारण बदलाव विफल हो सकता है
await sugar.modify_position_sl(ticket, sl=1.0800)
# विफल होने पर SL शायद न बदला हो
```

**समाधान:** Check return value
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL बदलना विफल हुआ")
```

---

## उपयोगी सुझाव

**सुझाव 1: Remove SL by setting to 0**
```python
# Stop Loss हटाएँ (TP बनाए रखें)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**सुझाव 2: Batch modify SL for all positions**
```python
# सभी positions का SL breakeven पर ले जाएँ
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL को entry price पर ले जाएँ
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} का SL breakeven पर ले जाया गया")
```

**सुझाव 3: Incremental SL tightening**
```python
# कीमत बढ़ने के साथ SL को धीरे-धीरे कसें
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressively tighter

for new_sl in stops:
    # कीमत के अनुकूल होने तक प्रतीक्षा करें, फिर SL कसें
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL की दूरी घटाकर {new_sl} कर दी गई")
```

---

## 📚 यह भी देखें

- [modify_position_tp](modify_position_tp.md) - केवल Take Profit बदलें
- [modify_position_sltp](modify_position_sltp.md) - SL और TP दोनों बदलें
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP के साथ खोलें
- [close_position](close_position.md) - position बंद करें
