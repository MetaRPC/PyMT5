# Ticket से position लें (`get_position_by_ticket`)

> **Sugar method:** ticket number से कोई खास position लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_position_by_ticket(ticket)`
* **रिटर्न:** position object, न मिलने पर `None`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | position का ticket number to find |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `PositionInfo \| None` | मिलने पर position object, न मिलने पर `None` |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- दिए गए ticket number वाली position ढूँढ़ता है
- मिलने पर position की पूरी जानकारी लौटाता है
- position न मिलने पर `None` लौटाता है
- सभी खुली positions में खोजता है

**मुख्य व्यवहार:**

- न मिलने पर exception नहीं, None लौटाता है
- केवल खुली positions में खोजता है (बंद positions में नहीं)
- पहला match लौटाता है (हर ticket अलग होता है)
- सभी fields वाला पूरा position object लौटाता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Call chain:**

1. Sugar Service.get_opened_orders() call करता है
2. Sugar position_infos list के सभी items पर चलता है
3. हर pos.ticket की target ticket से तुलना करता है
4. match मिलने पर position object लौटाता है
5. match न मिलने पर None लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## कब उपयोग करें

**`get_position_by_ticket()` का उपयोग करें, जब:**

- किसी खास position की जानकारी चाहिए
- पिछले operation से ticket number मिला हो
- जाँचना हो कि खास position अभी खुली है या नहीं
- किसी खास trade को monitor करना हो

**इन स्थितियों में उपयोग न करें:**

- सभी positions चाहिए (`get_open_positions()` लें)
- केवल मौजूदगी जाँचनी हो (`has_open_position()` लें)
- किसी symbol की positions चाहिए (`get_positions_by_symbol()` लें)

---

## 🔗 उदाहरण

### उदाहरण 1: position की स्थिति जाँचें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position खोलें
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position खोली: #{ticket}")

    # बाद में: position की जानकारी लें
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position मिली:")
        print(f"  symbol: {position.symbol}")
        print(f"  मात्रा: {position.volume}")
        print(f"  लाभ: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} नहीं मिली (क्या यह पहले ही बंद हो चुकी है?)")
```

### उदाहरण 2: target मिलने तक position monitor करें

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position खोलें
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"position #{ticket} पर नज़र रख रहे हैं; लक्ष्य profit ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position बंद हुई (SL/TP लगा या manually बंद की गई)")
            break

        print(f"मौजूदा profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target मिल गया, position बंद कर रहे हैं")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### उदाहरण 3: कई positions की पुष्टि करें

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # कई positions खोलें
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # बाद में जाँचें कि सभी अभी खुली हैं या नहीं
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"अभी खुली: {len(still_open)}")
    print(f"बंद: {len(closed)}")
```

---

## आम गलतियाँ

**गलती 1: Not checking for None**
```python
# त्रुटि: position बंद होने पर program crash हो सकता है
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError if None
```

**समाधान:** Always check for None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position नहीं मिली")
```

**गलती 2: Using wrong ticket**
```python
# order रखते समय मिला ticket (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# त्रुटि: pending order का ticket, position के ticket से अलग होता है
position = await sugar.get_position_by_ticket(order_ticket)
# order fill होने तक None लौटाता है
```

**समाधान:** Distinguish between order and position tickets
```python
# limit order fill होने पर उसी ticket से position बनता है
order_ticket = await sugar.buy_limit(price=1.0840)

# order fill होने तक इंतज़ार करें...
# फिर यह position बन जाता है
position = await sugar.get_position_by_ticket(order_ticket)
```

**गलती 3: Repeated calls in tight loop**
```python
# अक्षम तरीका: सभी positions बार-बार लेना
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # हर iteration में सभी positions लेता है
    await asyncio.sleep(0.1)  # 10 times per second!
```

**समाधान:** Use reasonable polling interval
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Once every 5 seconds
```

---

## उपयोगी सुझाव

**सुझाव 1: Cache position data**

```python
# बार-बार lookup करने से बचें
position = await sugar.get_position_by_ticket(ticket)

if position:
    # कई operations के लिए cached data इस्तेमाल करें
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**सुझाव 2: Track position across operations**
```python
# position खोलें और उस पर नज़र रखें
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# कुछ समय बाद
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"entry price से {pips_moved:.1f} pips का बदलाव")
```

**सुझाव 3: Batch check multiple tickets**

```python
async def check_tickets(sugar, tickets):
    """कई tickets की कुशलता से जाँच करें।"""
    # सभी positions लें once
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # memory में filter करें
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Usage
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(tickets)} tickets में से {len(positions)} positions मिलीं")
```

---

## 📚 यह भी देखें

- [get_open_positions](get_open_positions.md) - सभी positions प्राप्त करें
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol के अनुसार filter करें
- [has_open_position](has_open_position.md) - जाँचें कि कोई position खुली है
- [close_position](../6.%20Position_Management/close_position.md) - position बंद करें
