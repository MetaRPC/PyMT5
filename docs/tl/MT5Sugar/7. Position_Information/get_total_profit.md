# Kunin ang Kabuuang Floating Profit (`get_total_profit`)

> **Metodong Sugar:** Kinukuha ang kabuuang floating profit mula sa lahat ng bukas na posisyon.

**Impormasyon ng API:**

* **Metode:** `sugar.get_total_profit()`
* **Ibinabalik:** Kabuuang floating P/L bilang float
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Mga Parameter

Wala

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `float` | Kabuuang floating P/L sa currency ng account (positibo = kita, negatibo = lugi) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Pinagsasama ang profit/loss ng lahat ng bukas na posisyon
- Nagbabalik ng kabuuang unrealized P&L
- `0.0` kung walang posisyon
- Sa currency ng account (USD, EUR, atbp.)

**Mahahalagang asal:**

- Kasama ang LAHAT ng bukas na posisyon
- Positibo = kabuuang kita
- Negatibo = kabuuang lugi
- `0.0` kung walang posisyon (hindi None)
- Floating (hindi pa na-realize) na P/L lang

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_total_profit()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ pinagsasama ang lahat ng pos.profit
    ↓ nagbabalik ng kabuuan
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()`
2. Ibinabalik ang Sugar sa `position_infos`
3. Pinagsasama ang `pos.profit` ng bawat posisyon
4. Ibinabalik ang kabuuang kabuuan

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kailan Gamitin

**Gamitin ang `get_total_profit()` kapag:**

- Subaybayan ang performance ng buong account
- Risk management (isara lahat kung masyadong malaki ang lugi)
- Pang-araw-araw na P/L tracking
- Limitasyon ng P/L sa buong account

**Huwag gamitin kapag:**

- Kita sa isang simbolo (gamitin ang `get_profit_by_symbol()`)
- Na-realize na kita (gamitin ang mga history method)
- Floating profit property (gamitin ang `get_floating_profit()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang Pagsuri ng P&L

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

    # Kunin ang kabuuang kita
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Total profit: ${total:.2f}")
    elif total < 0:
        print(f"Total loss: ${abs(total):.2f}")
    else:
        print("Breakeven or no positions")
```

### Halimbawa 2: Stop Loss sa Lahat ng Posisyon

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

    max_loss = -100.0  # Isara lahat kung lumampas sa $100 ang lugi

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

### Halimbawa 3: Target na Kita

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

    # Magbukas ng maraming posisyon
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Monitoring for ${target_profit} total profit...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Target reached: ${total:.2f}")

            # Isara lahat at i-lock in ang kita
            await sugar.close_all_positions()
            break

        print(f"Current: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Pagkalito sa property na floating_profit**
```python
# Parehong ginagawa, iba lang ang syntax
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Method din (Account_Properties)

# Gamitin ang get_floating_profit() mula sa grupong Account_Properties
```

**Karaniwang Mali 2: Inaasahang None imbes na 0**
```python
# Nagbabalik ng 0.0 kung walang posisyon, hindi None
profit = await sugar.get_total_profit()

if profit:  # 0.0 ay falsy, pero valid na halaga
    print("Have profit/loss")
```

**Solusyon:** Maghambing nang tahasan
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("No P&L or no positions")
```

**Karaniwang Mali 3: Ginagamit para sa na-realize na kita**
```python
# ERROR: ang get_total_profit() ay BUKAS na posisyon lang
# Hindi kasama ang kita mula sa nakasarang posisyon
profit = await sugar.get_total_profit()
# Floating (hindi pa na-realize) na kita lang ito
```

**Solusyon:** Gamitin ang mga history method para sa na-realize na kita
```python
# Floating profit (mga bukas na posisyon)
floating = await sugar.get_total_profit()

# Na-realize na kita (nakasara ngayong araw)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realized: ${realized:.2f}")
```

---

## Mga Tip

**Tip 1: Kalkulahin ang porsyento ng kita**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tip 2: Ihambing sa ginamit na margin**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Return on margin: {return_on_margin:+.2f}%")
```

**Tip 3: I-log ang mga pagbabago sa kita**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # I-log kung pagbabago >= $1
            print(f"P&L changed: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Tingnan Din

- [get_profit_by_symbol](get_profit_by_symbol.md) — kita para sa partikular na simbolo
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — kapareho ng get_total_profit
- [get_open_positions](get_open_positions.md) — kunin ang lahat ng posisyon
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — isara ang lahat
