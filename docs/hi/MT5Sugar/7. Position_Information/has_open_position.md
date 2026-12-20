# जाँचें कि कोई position खुली है (`has_open_position`)

> **Sugar method:** जल्दी जाँचता है कि कोई position खुली है या नहीं; चाहें तो symbol के अनुसार filter करें।

**API जानकारी:**

* **विधि:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **रिटर्न:** positions होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | symbol के अनुसार filter करें (`None` = कोई भी symbol जाँचें) |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | filter से मेल खाती positions होने पर `True`, अन्यथा `False` |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- जाँचता है कि कोई position खुली है या नहीं
- चाहें तो symbol के अनुसार filter करता है
- boolean (True/False) लौटाता है
- पूरी जानकारी लिए बिना तेज़ी से जाँचता है

**मुख्य व्यवहार:**

- symbol न दें: कोई भी खुली position जाँचता है
- symbol दें: केवल उसी symbol की positions जाँचता है
- symbol का मिलान uppercase/lowercase के प्रति संवेदनशील है
- कोई position न हो तो False लौटाता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Call chain:**

1. Sugar Service.get_opened_orders() call करता है
2. symbol न दिया हो: जाँचता है कि position_infos की length > 0 है
3. symbol दिया हो: जाँचता है कि कोई position उससे match करती है या नहीं
4. मिलने पर True, अन्यथा False लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## कब उपयोग करें

**`has_open_position()` का उपयोग करें, जब:**

- operation से पहले जल्दी जाँचना हो कि position खुली है या नहीं
- किसी कार्रवाई से पहले positions न होने की पुष्टि करनी हो
- positions की स्थिति के आधार पर logic चलाना हो
- Pre-flight checks

**इन स्थितियों में उपयोग न करें:**

- positions की संख्या चाहिए हो (`count_open_positions()` इस्तेमाल करें)
- positions का विवरण चाहिए हो (`get_open_positions()` इस्तेमाल करें)
- कोई खास position चाहिए हो (`get_position_by_ticket()` इस्तेमाल करें)

---

## 🔗 उदाहरण

### उदाहरण 1: position खोलने से पहले जाँचें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Only open if no positions
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Position खोली: #{ticket}")
    else:
        print("कुछ positions पहले से खुली हैं; आगे नहीं बढ़ रहे")
```

### उदाहरण 2: किसी खास symbol की जाँच

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # किसी खास symbol की जाँच करें
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD की positions: {'हाँ' if has_eurusd else 'नहीं'}")
    print(f"GBPUSD की positions: {'हाँ' if has_gbpusd else 'नहीं'}")

    # Open only if no EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### उदाहरण 3: सभी positions बंद होने तक प्रतीक्षा करें

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # सभी बंद करें positions
    await sugar.close_all_positions()

    print("सभी positions बंद होने का इंतज़ार है...")

    # सभी positions बंद होने तक प्रतीक्षा करें
    while await sugar.has_open_position():
        print("कुछ positions अभी भी खुली हैं...")
        await asyncio.sleep(2)

    print("सभी positions बंद हो गईं")
```

---

## आम गलतियाँ

**गलती 1: Case-sensitive symbol**
```python
# त्रुटि: symbol के uppercase और lowercase अक्षरों का ध्यान रखें
has_pos = await sugar.has_open_position("eurusd")
# symbol "EURUSD" की positions होने पर भी False लौटाता है
```

**समाधान:** Use uppercase symbols
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**गलती 2: Confusing with count**
```python
# has_open_position positions की संख्या नहीं, bool लौटाता है
if await sugar.has_open_position():
    # यह नहीं बताता कि कितनी positions खुली हैं
    pass
```

**समाधान:** Use count if you need number
```python
count = await sugar.count_open_positions()
print(f"{count} positions खुली हैं")
```

**गलती 3: Not awaiting (async method)**
```python
# त्रुटि: Forgetting await
if sugar.has_open_position():  # Missing await
    pass
```

**समाधान:** Always await async methods
```python
if await sugar.has_open_position():
    pass
```

---

## उपयोगी सुझाव

**सुझाव 1: Quick pre-check pattern**
```python
# सामान्य तरीका: कार्रवाई से पहले जाँचें
if await sugar.has_open_position("EURUSD"):
    print("Already trading EURUSD")
else:
    # नई position खोलना सुरक्षित है
    await sugar.buy_market("EURUSD", volume=0.1)
```

**सुझाव 2: Multiple symbol check**
```python
# कई symbols को एक साथ कुशलता से जाँचें
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: trading")
    else:
        print(f"{symbol}: flat")
```

**सुझाव 3: Use as assertion**
```python
# test शुरू करने से पहले सुनिश्चित करें कि कोई position खुली न हो
assert not await sugar.has_open_position(), "Must start with no positions"

# test logic चलाएँ
ticket = await sugar.buy_market(volume=0.01)

# जाँचें कि position खुल गई है
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 यह भी देखें

- [count_open_positions](count_open_positions.md) - positions की संख्या लें
- [get_open_positions](get_open_positions.md) - सभी positions प्राप्त करें
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol की positions लें
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - सभी बंद करें
