# Symbol के अनुसार positions लें (`get_positions_by_symbol`)

> **Sugar method:** किसी खास symbol की सभी positions लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_positions_by_symbol(symbol)`
* **रिटर्न:** उस symbol की positions की list (खाली भी हो सकती है)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Yes | - | trading symbol (जैसे, "EURUSD") |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `list[PositionInfo]` | symbol की positions की सूची (न हों तो खाली सूची) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- सभी खुली positions को symbol के अनुसार filter करता है
- मेल खाने वाली positions की list लौटाता है
- कोई match न हो तो खाली list लौटाता है
- symbol का मिलान uppercase/lowercase के प्रति संवेदनशील है

**मुख्य व्यवहार:**

- list लौटाता है (खाली भी हो सकती है)
- symbol का exact match होना चाहिए
- BUY और SELL, दोनों तरह की positions शामिल करता है
- एक symbol की कई positions हो सकती हैं

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Call chain:**

1. Sugar Service.get_opened_orders() call करता है
2. Sugar position_infos को symbol के अनुसार filter करता है
3. मेल खाने वाली positions की list लौटाता है
4. match न हो तो खाली list लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## कब उपयोग करें

**`get_positions_by_symbol()` का उपयोग करें, जब:**

- किसी खास symbol की positions manage करनी हों
- किसी symbol का exposure निकालना हो
- किसी symbol की सभी positions बंद करनी हों
- किसी खास symbol पर केंद्रित strategies

**इन स्थितियों में उपयोग न करें:**

- सभी positions चाहिए हों, तो `get_open_positions()` इस्तेमाल करें
- केवल संख्या चाहिए हो (`count_open_positions(symbol)` इस्तेमाल करें)
- केवल मौजूदगी जाँचनी हो (`has_open_position(symbol)` इस्तेमाल करें)

---

## 🔗 उदाहरण

### उदाहरण 1: EURUSD की positions लें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD की सभी positions प्राप्त करें
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD की कोई position नहीं")
    else:
        print(f"EURUSD positions: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### उदाहरण 2: किसी symbol की सभी positions बंद करें

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # GBPUSD की सभी positions प्राप्त करें
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{symbol} की {len(positions)} positions बंद की जा रही हैं...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"बंद कीं #{pos.ticket}")

    print(f"{len(positions)} में से {closed} positions बंद की गईं")
```

### उदाहरण 3: symbol के exposure का विश्लेषण

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # net exposure की गणना करें
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calculate P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} Exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## आम गलतियाँ

**गलती 1: Case sensitivity**
```python
# त्रुटि: symbol के uppercase और lowercase अक्षरों का ध्यान रखें
positions = await sugar.get_positions_by_symbol("eurusd")
# symbol "EURUSD" की positions होने पर भी खाली list लौटाता है
```

**समाधान:** Use uppercase symbol names
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**गलती 2: Assuming list is never empty**
```python
# त्रुटि: कोई position न होने पर program crash हो सकता है
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**समाधान:** Check if list is empty
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD की कोई position नहीं")
```

**गलती 3: Modifying while iterating**
```python
# त्रुटि: list पर iteration करते समय positions बंद करना
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # iteration के दौरान list अपडेट नहीं होगी
```

**समाधान:** Collect tickets first
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## उपयोगी सुझाव

**सुझाव 1: Calculate net position**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# net exposure निकालें (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lots")
elif net < 0:
    print(f"कुल net SHORT exposure: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**सुझाव 2: Find largest position**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"सबसे बड़ी position: #{largest.ticket} ({largest.volume} lots)")
```

**सुझाव 3: Check all symbols at once**
```python
async def analyze_all_symbols(sugar):
    """सभी traded symbols के exposure का विश्लेषण करें।"""
    all_positions = await sugar.get_open_positions()

    # symbol के अनुसार बाँटें
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 यह भी देखें

- [get_open_positions](get_open_positions.md) - सभी positions प्राप्त करें
- [get_position_by_ticket](get_position_by_ticket.md) - खास position लें
- [count_open_positions](count_open_positions.md) - symbol के अनुसार गिनें
- [get_profit_by_symbol](get_profit_by_symbol.md) - symbol का profit
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - सभी बंद करें for symbol
