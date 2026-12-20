# Összes lebegő profit (`get_total_profit`)

> **Sugar metódus:** Az összes nyitott pozíció teljes lebegő profit/veszteségét adja vissza.

**API információk:**

* **Metódus:** `sugar.get_total_profit()`
* **Visszatér:** Összes lebegő P/L `float`-ként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Bemeneti paraméterek

Nincs

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `float` | Összes lebegő profit/veszteség a számla devizájában (pozitív = profit, negatív = veszteség) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Összeadja az összes nyitott pozíció profit/veszteségét
- Teljes lebegő P/L-t ad vissza
- Nincs pozíció esetén `0.0`
- A számla devizájában számol (USD, EUR, stb.)

**Kulcsviselkedések:**

- MINDEN nyitott pozíció benne van
- Pozitív = összesített profit
- Negatív = összesített veszteség
- Nincs pozíció esetén `0.0` (nem `None`)
- Csak lebegő (realizálatlan) P/L

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t
2. Végigmegy a `position_infos` listán
3. Összeadja minden pozíció `profit` mezőjét
4. Visszaadja az összeget

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Mikor használd

**Használd a `get_total_profit()`-et, ha:**

- A számla teljes teljesítményét monitorozod
- Kockázatkezelés (minden zárása, ha a veszteség túl nagy)
- Napi P/L követés
- Számlaszintű P/L korlátok

**Ne használd, ha:**

- Egy szimbólum profitja kell (használd a `get_profit_by_symbol()`-t)
- Realizált profit kell (történeti metódusok)
- Lebegő profit más API-n (használd a `get_floating_profit()`-et)

---

## 🔗 Példák

### 1. példa: Alap P/L ellenőrzés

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

    # Get total profit
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Total profit: ${total:.2f}")
    elif total < 0:
        print(f"Total loss: ${abs(total):.2f}")
    else:
        print("Breakeven or no positions")
```

### 2. példa: Minden pozíció stop loss monitor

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

    max_loss = -100.0  # Close all if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Current P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Max loss reached (${total_profit:.2f}), closing all positions")
            closed = await sugar.close_all_positions()
            print(f"Closed {closed} positions")
            break

        await asyncio.sleep(5)
```

### 3. példa: Profit cél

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

    # Open multiple positions
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Monitoring for ${target_profit} total profit...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Target reached: ${total:.2f}")

            # Close all and lock in profit
            await sugar.close_all_positions()
            break

        print(f"Current: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Gyakori buktatók

**1. buktató: Összekeverés a `get_floating_profit()`-tel**
```python
# Both do same thing, but different syntax
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# Use get_floating_profit() from Account_Properties group
```

**2. buktató: `None` helyett `0`**
```python
# Returns 0.0 if no positions, not None
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("Have profit/loss")
```

**Megoldás:** Explicit összehasonlítás
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("No P&L or no positions")
```

**3. buktató: Realizált profitnak használva**
```python
# ERROR: get_total_profit() only shows OPEN positions
# Closed positions profit not included
profit = await sugar.get_total_profit()
# This is only floating (unrealized) profit
```

**Megoldás:** Realizált profithoz történeti metódusok
```python
# Floating profit (open positions)
floating = await sugar.get_total_profit()

# Realized profit (closed today)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realized: ${realized:.2f}")
```

---

## Pro tippek

**1. tipp: Profit százalék**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**2. tipp: Összevetés a használt margóval**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Return on margin: {return_on_margin:+.2f}%")
```

**3. tipp: Profit változások naplózása**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log if change >= $1
            print(f"P&L changed: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Lásd még

- [get_profit_by_symbol](get_profit_by_symbol.md) – Szimbólum profitja
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) – Ugyanaz, mint a `get_total_profit`
- [get_open_positions](get_open_positions.md) – Összes pozíció
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) – Mind lezárása