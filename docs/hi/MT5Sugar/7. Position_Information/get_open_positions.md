# सभी खुली positions लें (`get_open_positions`)

> **Sugar method:** इस समय खुली सभी positions की list लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_open_positions()`
* **रिटर्न:** position objects की सूची
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_open_positions(self)
```

---

## 🔽 इनपुट पैरामीटर

None

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `list[PositionInfo]` | सभी खुली positions की list (कोई न हो तो खाली list) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- terminal से इस समय खुली सभी positions लेता है
- Python list के रूप में लौटाता है
- हर position में पूरी जानकारी होती है (ticket, symbol, volume, profit आदि)
- कोई position खुली न हो तो खाली list लौटाता है

**मुख्य व्यवहार:**

- summary नहीं, असली position objects लौटाता है
- list खाली हो सकती है (कोई position नहीं)
- हर position में ticket, symbol, type, volume, price_open, profit, sl, tp आदि होते हैं
- default sort mode (0) के अनुसार क्रम में रखता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Call chain:**

1. Sugar, sort_mode=0 के साथ Service.get_opened_orders() call करता है
2. Service request को Account.opened_orders() तक पहुँचाता है
3. Account terminal को gRPC request भेजता है
4. terminal सभी खुली positions लौटाता है
5. Sugar position_infos से Python list बनाता है
6. list लौटाता है (खाली भी हो सकती है)

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## कब उपयोग करें

**`get_open_positions()` का उपयोग करें, जब:**

- सभी positions पर एक-एक करके काम करना हो
- position की जानकारी जाँचनी हो
- positions के लिए अपने filters बनाने हों
- सभी active trades monitor करनी हों

**इन स्थितियों में उपयोग न करें:**

- केवल positions की संख्या चाहिए (`count_open_positions()` लें)
- केवल यह जाँचना हो कि कोई position खुली है (`has_open_position()` लें)
- कोई खास position चाहिए (`get_position_by_ticket()` लें)

---

## 🔗 उदाहरण

### उदाहरण 1: सभी positions की सूची

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # सभी positions लें
    positions = await sugar.get_open_positions()

    if not positions:
        print("कोई position खुली नहीं है")
    else:
        print(f"खुली positions: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# position खोलेंs: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### उदाहरण 2: statistics निकालें

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # statistics निकालें
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"कुल positions: {len(positions)}")
        print(f"कुल volume: {total_volume} lots")
        print(f"कुल profit: ${total_profit:.2f}")
        print(f"मुनाफ़े में: {profitable}, नुकसान में: {losing}")
```

### उदाहरण 3: सभी मुनाफ़े वाली positions बंद करें

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket} position ${pos.profit:.2f} profit के साथ बंद की गई")

    print(f"बंद कीं {closed_count} profitable positions")
```

---

## आम गलतियाँ

**गलती 1: Assuming positions list is never empty**
```python
# त्रुटि: कोई position न होने पर program crash हो सकता है
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**समाधान:** Always check if list is empty
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("कोई position खुली नहीं है")
```

**गलती 2: Modifying while iterating**
```python
# त्रुटि: list पर iteration करते समय उसमें बदलाव करना
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # iteration के दौरान list बदल सकती है
```

**समाधान:** copy पर iterate करें या पहले tickets इकट्ठा करें
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**गलती 3: Not handling position types**
```python
# सभी positions को BUY मान लेना
for pos in positions:
    # pos.type SELL भी हो सकता है!
    pass
```

**समाधान:** Check position type
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY position: {pos.symbol}")
    else:  # SELL
        print(f"SELL position: {pos.symbol}")
```

---

## उपयोगी सुझाव

**सुझाव 1: Filter by multiple criteria**
```python
positions = await sugar.get_open_positions()

# अधिक profit वाली EUR positions लें
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"मिलीं {len(eur_profitable)} बड़ी मुनाफ़े वाली EUR positions")
```

**सुझाव 2: Group by symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# positions को symbol के अनुसार बाँटें
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**सुझाव 3: Sort by profit**

```python
positions = await sugar.get_open_positions()

# profit के घटते क्रम में sort करें
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Best performers:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 यह भी देखें

- [get_position_by_ticket](get_position_by_ticket.md) - खास position लें
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol के अनुसार filter करें
- [count_open_positions](count_open_positions.md) - positions की संख्या लें
- [has_open_position](has_open_position.md) - जाँचें कि कोई position खुली है
