# खुली positions गिनें (`count_open_positions`)

> **Sugar method:** खुली positions की संख्या लौटाता है; चाहें तो symbol के अनुसार filter करें।

**API जानकारी:**

* **विधि:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **रिटर्न:** positions की संख्या, integer में
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | symbol के अनुसार filter करें (`None` = सभी गिनें) |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `int` | खुली positions की संख्या (कोई न हो तो 0) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- खुली positions गिनता है
- चाहें तो symbol के अनुसार filter करता है
- गिनती integer के रूप में लौटाता है
- कोई position न हो तो 0 लौटाता है

**मुख्य व्यवहार:**

- symbol न दें: सभी positions गिनता है
- symbol दें: केवल उसी symbol की positions गिनता है
- symbol का मिलान uppercase/lowercase के प्रति संवेदनशील है
- हमेशा integer लौटाता है (`None` कभी नहीं)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Call chain:**

1. Sugar Service.get_opened_orders() call करता है
2. symbol न दिया हो: len(position_infos) लौटाता है
3. symbol दिया हो: उससे मेल खाने वाली positions गिनता है
4. integer गिनती लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## कब उपयोग करें

**`count_open_positions()` का उपयोग करें, जब:**

- positions की संख्या चाहिए
- positions की अधिकतम संख्या सीमित करनी हो
- positions की गिनती monitor करनी हो
- statistics और reporting के लिए

**इन स्थितियों में उपयोग न करें:**

- केवल मौजूदगी जाँचनी हो (`has_open_position()` लें)
- positions की जानकारी चाहिए (`get_open_positions()` लें)
- कोई खास position चाहिए (`get_position_by_ticket()` लें)

---

## 🔗 उदाहरण

### उदाहरण 1: positions की सामान्य गिनती

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # सभी positions गिनें
    total = await sugar.count_open_positions()
    print(f"कुल खुली positions: {total}")

    # symbol के अनुसार गिनें
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### उदाहरण 2: positions की अधिकतम संख्या सीमित करें

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # खोलने से पहले जाँचें
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Position खोली: #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"positions की अधिकतम संख्या पहुँच गई ({max_positions})")
```

### उदाहरण 3: symbol के अनुसार limits

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD positions की गिनती करें
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} position खोली गई ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"अधिकतम {symbol} positions पहुँच गईं")
```

---

## आम गलतियाँ

**गलती 1: Case-sensitive symbol**
```python
# त्रुटि: symbol के uppercase और lowercase अक्षरों का ध्यान रखें
count = await sugar.count_open_positions("eurusd")
# symbol "EURUSD" की positions होने पर भी 0 लौटाता है
```

**समाधान:** Use uppercase symbols
```python
count = await sugar.count_open_positions("EURUSD")
```

**गलती 2: Expecting None instead of 0**
```python
# count_open_positions, None के बजाय 0 लौटाता है
count = await sugar.count_open_positions()

if count:  # This works (0 is falsy)
    print("positions खुली हैं")
```

**समाधान:** Compare explicitly or use truthiness
```python
# दोनों तरीके काम करते हैं
if count > 0:
    print("positions खुली हैं")

if count:
    print("positions खुली हैं")
```

**गलती 3: Not caching count**
```python
# अक्षम तरीका: loop में बार-बार गिनना
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # हर iteration में सभी positions लेता है
        pass
```

**समाधान:** Cache count if checking multiple times
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # cache में मौजूद value इस्तेमाल करें
        pass
```

---

## उपयोगी सुझाव

**सुझाव 1: Position capacity check**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """पता करें कि और कितनी positions खोली जा सकती हैं।"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Usage
remaining = await get_remaining_capacity(sugar)
print(f"{remaining} और positions खोली जा सकती हैं")
```

**सुझाव 2: Symbol distribution analysis**
```python
# अलग-अलग symbols में positions का बँटवारा देखें
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positions")
```

**सुझाव 3: Wait until count reaches target**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """position की संख्या लक्ष्य तक पहुँचने तक प्रतीक्षा करें।"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"पहुँचीं {current} positions")
            break

        print(f"प्रतीक्षा जारी... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 यह भी देखें

- [has_open_position](has_open_position.md) - जाँचें कि कोई position खुली है
- [get_open_positions](get_open_positions.md) - सभी positions प्राप्त करें
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol की positions लें
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - सभी बंद करें
