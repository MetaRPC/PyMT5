# Отримання загального плаваючого прибутку (`get_total_profit`)

> **Метод Sugar:** повертає загальний нереалізований прибуток/збиток за всіма відкритими позиціями.

**Інформація про API:**

* **Метод:** `sugar.get_total_profit()`
* **Повертає:** загальний плаваючий P&L як float
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Вхідні параметри

Немає

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `float` | Загальний плаваючий прибуток/збиток у валюті рахунку (додатне = прибуток, від'ємне = збиток) |

---

## 🏛️ Основне

**Що робить:**

- Підсумовує прибуток/збиток за всіма відкритими позиціями
- Повертає загальний нереалізований P&L
- Повертає 0.0, якщо немає позицій
- Обчислюється у валюті рахунку (USD, EUR тощо)

**Ключова поведінка:**

- Включає ВСІ відкриті позиції
- Додатне = загальний прибуток
- Від'ємне = загальний збиток
- Повертає 0.0, якщо немає позицій (не None)
- Лише плаваючий (нереалізований) P&L

---

## ⚡ Під капотом

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders()
2. Sugar ітерує по position_infos
3. Підсумовує pos.profit для кожної позиції
4. Повертає загальну суму

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Коли використовувати

**Використовуйте `get_total_profit()`, коли:**

- Відстежуєте загальну продуктивність рахунку
- Керуєте ризиком (закрити все, якщо збиток завеликий)
- Ведете щоденний облік прибутку/збитку
- Застосовуєте ліміти P&L у межах усього рахунку

**Не використовуйте, коли:**

- Потрібен прибуток для конкретного символу (використовуйте `get_profit_by_symbol()`)
- Потрібен реалізований прибуток (використовуйте методи історії)
- Потрібна властивість плаваючого прибутку (використовуйте `get_floating_profit()`)

---

## 🔗 Приклади

### Приклад 1: базова перевірка P&L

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

    # Отримуємо загальний прибуток
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Загальний прибуток: ${total:.2f}")
    elif total < 0:
        print(f"Загальний збиток: ${abs(total):.2f}")
    else:
        print("Беззбитковість або немає позицій")
```

### Приклад 2: Stop Loss для всіх позицій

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

    max_loss = -100.0  # Закрити все, якщо збиток перевищує $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Поточний P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Досягнуто максимального збитку (${total_profit:.2f}), закриваємо всі позиції")
            closed = await sugar.close_all_positions()
            print(f"Закрито позицій: {closed}")
            break

        await asyncio.sleep(5)
```

### Приклад 3: ціль прибутку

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

    # Відкриваємо кілька позицій
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Відстежуємо загальний прибуток ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Ціль досягнуто: ${total:.2f}")

            # Закриваємо все та фіксуємо прибуток
            await sugar.close_all_positions()
            break

        print(f"Поточний: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Типові помилки

**Помилка 1: плутанина з властивістю floating_profit**
```python
# Обидва роблять те саме, але різний синтаксис
total1 = await sugar.get_total_profit()      # Метод
total2 = await sugar.get_floating_profit()   # Також метод (Account_Properties)

# Використовуйте get_floating_profit() з групи Account_Properties
```

**Помилка 2: очікування None замість 0**
```python
# Повертає 0.0, якщо немає позицій, а не None
profit = await sugar.get_total_profit()

if profit:  # 0.0 є хибним, але дійсним значенням
    print("Є прибуток/збиток")
```

**Рішення:** порівнюйте явно
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Немає P&L або немає позицій")
```

**Помилка 3: використання для реалізованого прибутку**
```python
# ERROR: get_total_profit() only shows OPEN positions
# Прибуток закритих позицій не включається
profit = await sugar.get_total_profit()
# Це лише плаваючий (нереалізований) прибуток
```

**Рішення:** використовуйте методи історії для реалізованого прибутку
```python
# Плаваючий прибуток (відкриті позиції)
floating = await sugar.get_total_profit()

# Реалізований прибуток (закриті сьогодні)
# realized = await sugar.get_profit_today()

print(f"Плаваючий: ${floating:.2f}")
# print(f"Реалізований: ${realized:.2f}")
```

---

## Корисні поради

**Порада 1: обчисліть відсоток прибутку**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Плаваючий P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Порада 2: порівняйте з використаною маржею**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Прибутковість на маржу: {return_on_margin:+.2f}%")
```

**Порада 3: журналюйте зміни прибутку**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Журналюємо, якщо зміна >= $1
            print(f"P&L змінився: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Дивіться також

- [get_profit_by_symbol](get_profit_by_symbol.md) - прибуток для конкретного символу
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - те саме, що get_total_profit
- [get_open_positions](get_open_positions.md) - отримати всі позиції
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - закрити все
