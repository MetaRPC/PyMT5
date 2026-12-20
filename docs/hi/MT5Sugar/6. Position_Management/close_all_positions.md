# सभी positions बंद करें (`close_all_positions`)

> **Sugar method:** सभी खुली positions बंद करता है; चाहें तो symbol के आधार पर filter करें।

**API जानकारी:**

* **विधि:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **रिटर्न:** बंद हुई positions की संख्या (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | दिया हो तो केवल इसी symbol की positions बंद होंगी |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `int` | सफलतापूर्वक बंद की गई positions की संख्या |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- terminal से सभी खुली positions लेता है
- हर position को एक-एक करके बंद करता है
- चाहें तो symbol के आधार पर filter करता है
- कुछ positions बंद न हों, तब भी बाकी को बंद करने की कोशिश जारी रखता है

**मुख्य व्यवहार:**

- सफलतापूर्वक बंद हुई positions की संख्या लौटाता है
- symbol दिया हो तो उसी के आधार पर filter करता है
- किसी एक position के विफल होने पर भी आगे बढ़ता है (error log होता है)
- positions की सूची खाली हो तो भी सुरक्षित है (0 लौटाता है)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar सभी positions पाने के लिए Service.get_opened_orders() call करता है
2. Sugar position_infos list के सभी items पर चलता है
3. symbol filter दिया हो तो उससे मेल न खाने वाली positions छोड़ देता है
4. हर position के लिए अंदरूनी तौर पर close_position() call करता है
5. सफल close गिनता है (जहाँ close_position ने True लौटाया)
6. किसी एक close के विफल होने पर भी आगे बढ़ता है (error log करता है)
7. सफलतापूर्वक बंद हुई positions की कुल संख्या लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## कब उपयोग करें

**`close_all_positions()` का उपयोग करें, जब:**

- trading day/session के अंत में cleanup करना हो
- emergency में सभी positions से बाहर निकलना हो
- strategy reset या restart करनी हो
- पूरे account का risk management करना हो

**इन स्थितियों में उपयोग न करें:**

- कोई खास position बंद करनी हो (`close_position()` लें)
- आंशिक close करना हो (`close_position_partial()` लें)
- कुछ positions खुली रखनी हों

---

## 🔗 उदाहरण

### उदाहरण 1: सभी positions बंद करें (बिना filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # कई positions खोलें
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"खुली positions: #{ticket1}, #{ticket2}, #{ticket3}")

    # सभी positions बंद करें
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} positions बंद की गईं")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### उदाहरण 2: किसी खास symbol की positions बंद करें

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # अलग-अलग symbols पर positions खोलें
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # केवल EURUSD positions बंद करें
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"EURUSD की {eurusd_closed} positions बंद की गईं")
    print("GBPUSD position अभी खुली है")

# Output:
# Closed 2 EURUSD positions
# GBPUSD की position अभी खुली है
```

### उदाहरण 3: दिन के अंत में cleanup

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # दिन में trading logic चलाएँ...
    # (positions खोलना, monitor करना आदि)

    # शाम 5 बजे सभी positions बंद करें
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("दिन समाप्त — सभी positions बंद कर रहे हैं")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} positions बंद की गईं")

            # अंतिम balance दिखाएँ
            balance = await sugar.get_balance()
            print(f"अंतिम balance: ${balance}")

            break

        await asyncio.sleep(60)  # Check every minute
```

---

## आम गलतियाँ

**गलती 1: यह मानना कि सभी positions बंद हो जाएँगी**
```python
# कुछ positions बंद नहीं हो पाएँगी
closed = await sugar.close_all_positions()

# 5 positions हों तो संभव है कि केवल 4 या 3 बंद हों
# (कुछ market की स्थिति आदि के कारण बंद न हों)
```

**समाधान:** Check return value and verify
```python
# बंद करने से पहले संख्या लें
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# सभी positions बंद करें
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"चेतावनी: {initial_count} में से केवल {closed_count} positions बंद हुईं")
    # दोबारा प्रयास करें या जाँच करें
```

**गलती 2: Pending orders के रहते positions बंद करना**
```python
# close_all_positions() केवल POSITIONS बंद करता है, PENDING ORDERS नहीं
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Open position

closed = await sugar.close_all_positions()  # Only closes position
# Pending order अभी भी सक्रिय है!
```

**समाधान:** Cancel pending orders separately
```python
# positions बंद करें
await sugar.close_all_positions()

# ध्यान दें: close_all_positions() केवल खुली positions बंद करता है; pending orders
# पर असर नहीं पड़ता; उन्हें service/account layer के ज़रिए cancel करना होगा।
```

**गलती 3: आंशिक विफलताओं को न संभालना**
```python
# 5 में से 1 position बंद न हो, तो शायद आपको पता न चले
closed = await sugar.close_all_positions()
# यह चुपचाप आगे बढ़ता है और 5 के बजाय 4 लौटाता है
```

**समाधान:** Log and check
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"बंद नहीं हो सकीं: {initial - closed} positions")

    # जाँचें कि कौन-सी positions अभी खुली हैं
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} अभी खुली है")
```

---

## उपयोगी सुझाव

**सुझाव 1: Get total profit before closing**
```python
# सब बंद करने से पहले कुल profit/loss जाँचें
total_profit = await sugar.get_floating_profit()

print(f"कुल P&L: ${total_profit:.2f}")

# सभी positions बंद करें
closed = await sugar.close_all_positions()

print(f"${total_profit:.2f} के P&L के साथ {closed} positions बंद की गईं")
```

**सुझाव 2: Close by symbol in sequence**
```python
# बेहतर control के लिए symbols के अनुसार positions बंद करें
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} positions बंद की गईं")
    total_closed += count

print(f"कुल बंद positions: {total_closed}")
```

**सुझाव 3: Retry on partial failure**
```python
# बची हुई positions बंद करने की फिर कोशिश करें
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("सभी positions बंद हुईं")
        break

    print(f"प्रयास {attempt + 1}: {remaining} positions बंद की जा रही हैं")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("सभी positions बंद हुईं")
        break

    await asyncio.sleep(2)  # Wait before retry
```

---

## 📚 यह भी देखें

- [close_position](close_position.md) - ticket से कोई खास position बंद करें
- [close_position_partial](close_position_partial.md) - position का कुछ हिस्सा बंद करें
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - कुल unrealized profit लें
