# कुल floating profit लें (`get_total_profit`)

> **Sugar method:** सभी खुली positions का कुल unrealized profit/loss लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_total_profit()`
* **रिटर्न:** कुल floating P&L, float में
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_total_profit(self) -> float
```

---

## 🔽 इनपुट पैरामीटर

None

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `float` | account currency में कुल floating profit/loss (positive = profit, negative = loss) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- सभी खुली positions का profit/loss जोड़ता है
- कुल unrealized P&L लौटाता है
- कोई position न हो तो 0.0 लौटाता है
- account currency में गणना (USD, EUR आदि)

**मुख्य व्यवहार:**

- सभी खुली positions शामिल करता है
- positive = कुल profit
- negative = कुल loss
- कोई position न हो तो 0.0 लौटाता है (not None)
- केवल floating (unrealized) P&L

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Call chain:**

1. Sugar Service.get_opened_orders() call करता है
2. Sugar position_infos के सभी items पर चलता है
3. हर position का pos.profit जोड़ता है
4. कुल जोड़ लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## कब उपयोग करें

**`get_total_profit()` का उपयोग करें, जब:**

- पूरे account की performance monitor करनी हो
- risk management करना हो (नुकसान बहुत बढ़े तो सब बंद करें)
- रोज़ का profit/loss track करना हो
- पूरे account के P&L की सीमा तय करनी हो

**इन स्थितियों में उपयोग न करें:**

- किसी खास symbol का profit चाहिए (`get_profit_by_symbol()` लें)
- realized profit चाहिए (history methods लें)
- floating profit property चाहिए (`get_floating_profit()` लें)

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी P&L जाँच

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # कुल profit लें
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"कुल profit: ${total:.2f}")
    elif total < 0:
        print(f"कुल नुकसान: ${abs(total):.2f}")
    else:
        print("न profit, न loss; या कोई position खुली नहीं है")
```

### उदाहरण 2: सभी positions पर Stop Loss लागू करें

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # सभी बंद करें if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"मौजूदा P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"अधिकतम loss सीमा पूरी हुई (${total_profit:.2f}); सभी positions बंद की जा रही हैं")
            closed = await sugar.close_all_positions()
            print(f"बंद कीं {closed} positions")
            break

        await asyncio.sleep(5)
```

### उदाहरण 3: profit target

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # कई positions खोलें
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"${target_profit} के कुल profit का इंतज़ार कर रहे हैं...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Target मिल गया: ${total:.2f}")

            # सब बंद करके profit सुरक्षित करें
            await sugar.close_all_positions()
            break

        print(f"मौजूदा: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## आम गलतियाँ

**गलती 1: Confusing with floating_profit property**
```python
# दोनों एक जैसा काम करते हैं, syntax अलग है
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# get_floating_profit() के लिए Account_Properties group देखें
```

**गलती 2: Expecting None instead of 0**
```python
# कोई position न हो तो None नहीं, 0.0 लौटाता है
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("profit/loss हुआ है")
```

**समाधान:** Compare explicitly
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("No P&L or कोई position नहीं")
```

**गलती 3: Using for realized profit**
```python
# त्रुटि: get_total_profit() केवल खुली positions दिखाता है
# बंद positions का profit शामिल नहीं होता
profit = await sugar.get_total_profit()
# यह केवल floating (unrealized) profit है
```

**समाधान:** Use history methods for realized profit
```python
# floating profit (खुली positions)
floating = await sugar.get_total_profit()

# realized profit (आज बंद हुई positions)
# realized = await sugar.get_profit_today()

print(f"Floating P&L: ${floating:.2f}")
# print(f"realized profit: ${realized:.2f}")
```

---

## उपयोगी सुझाव

**सुझाव 1: Calculate profit percentage**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**सुझाव 2: Compare to margin used**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Margin पर return: {return_on_margin:+.2f}%")
```

**सुझाव 3: Log profit changes**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log if change >= $1
            print(f"P&L बदला: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 यह भी देखें

- [get_profit_by_symbol](get_profit_by_symbol.md) - किसी खास symbol का profit
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit जैसा ही
- [get_open_positions](get_open_positions.md) - सभी positions प्राप्त करें
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - सभी बंद करें
