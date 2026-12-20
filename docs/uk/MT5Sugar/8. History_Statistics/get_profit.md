# Отримання історичного прибутку (`get_profit`)

> **Метод Sugar:** обчислює загальний реалізований прибуток/збиток за вказаний період часу.

**Інформація про API:**

* **Метод:** `sugar.get_profit(period, from_date, to_date)`
* **Повертає:** загальний прибуток як float
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Ні | `Period.TODAY` | Enum періоду часу (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Ні | `None` | Початкова дата (обов'язкова, якщо period=CUSTOM) |
| `to_date` | `Optional[date]` | Ні | `None` | Кінцева дата (обов'язкова, якщо period=CUSTOM) |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `float` | Загальний реалізований прибуток/збиток у валюті рахунку (додатне = прибуток, від'ємне = збиток) |

---

## 🏛️ Основне

**Що робить:**

- Отримує закриті позиції за період
- Підсумовує поле profit за всіма угодами
- Повертає загальний реалізований P&L
- Повертає 0.0, якщо немає угод

**Ключова поведінка:**

- Лише закриті позиції (реалізований прибуток)
- Включає як прибутки, так і збитки
- НЕ віднімає commission/swap (для чистого значення використовуйте `get_daily_stats`)
- Повертає 0.0, якщо немає угод (не None)

---

## ⚡ Під капотом

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**Ланцюжок викликів:**

1. Sugar викликає get_deals() для отримання позицій
2. Sugar підсумовує поле order.profit за всіма позиціями
3. Повертає загальну суму

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Викликає get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Зручні методи

Усі ці методи внутрішньо викликають `get_profit()` з різними періодами:

```python
# Прибуток за сьогодні
profit = await sugar.get_profit_today()
# Те саме, що: await sugar.get_profit(Period.TODAY)

# Прибуток за цей тиждень (з понеділка до сьогодні)
profit = await sugar.get_profit_this_week()
# Те саме, що: await sugar.get_profit(Period.THIS_WEEK)

# Прибуток за цей місяць
profit = await sugar.get_profit_this_month()
# Те саме, що: await sugar.get_profit(Period.THIS_MONTH)

# Довільний діапазон дат
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Коли використовувати

**Використовуйте `get_profit()`, коли:**

- Потрібна швидка перевірка прибутку за період
- Відстежуєте щоденну/тижневу/місячну продуктивність
- Порівнюєте прибутковість між періодами
- Готуєте звіти про продуктивність

**Не використовуйте, коли:**

- Потрібні деталі угод (використовуйте `get_deals()`)
- Потрібна розбивка commission/swap (використовуйте `get_daily_stats()`)
- Потрібен плаваючий прибуток (використовуйте `get_total_profit()`)

---

## 🔗 Приклади

### Приклад 1: продуктивність за сьогодні

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо прибуток за сьогодні
    profit = await sugar.get_profit(Period.TODAY)
    # Або: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Прибуток за сьогодні: ${profit:.2f}")
    elif profit < 0:
        print(f"Збиток за сьогодні: ${abs(profit):.2f}")
    else:
        print("Беззбитковість або немає угод за сьогодні")

# Вивід:
# Прибуток за сьогодні: $125.50
```

### Приклад 2: відстеження тижневого прогресу

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо прибуток за цей тиждень
    weekly = await sugar.get_profit_this_week()

    # Отримуємо баланс для обчислення відсотка
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Продуктивність за цей тиждень:")
    print(f"  Прибуток: ${weekly:.2f}")
    print(f"  Прибутковість: {weekly_pct:+.2f}%")
```

### Приклад 3: порівняння місяців

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Порівнюємо останні 3 місяці
    months = [
        ("Січень", date(2024, 1, 1), date(2024, 1, 31)),
        ("Лютий", date(2024, 2, 1), date(2024, 2, 29)),
        ("Березень", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Місячна продуктивність:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Вивід:
# Місячна продуктивність:
#   Січень: $+250.30
#   Лютий: $-45.20
#   Березень: $+180.50
```

---

## Типові помилки

**Помилка 1: плутанина з плаваючим прибутком**
```python
# get_profit() = РЕАЛІЗОВАНИЙ прибуток (закриті позиції)
realized = await sugar.get_profit_today()

# get_total_profit() = ПЛАВАЮЧИЙ прибуток (відкриті позиції)
floating = await sugar.get_total_profit()

# Вони різні!
print(f"Реалізований: ${realized:.2f}")
print(f"Плаваючий: ${floating:.2f}")
```

**Помилка 2: очікування None замість 0**
```python
# Повертає 0.0, якщо немає угод, а не None
profit = await sugar.get_profit_today()

if profit:  # 0.0 є хибним, але дійсним значенням
    print("Є прибуток/збиток")
```

**Рішення:** порівнюйте явно
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Прибуток: ${profit:.2f}")
elif profit < 0:
    print(f"Збиток: ${abs(profit):.2f}")
else:
    print("Немає угод або беззбитковість")
```

**Помилка 3: неврахування commission/swap**
```python
# get_profit() only sums order.profit field
# Не віднімає commission і swap окремо
profit = await sugar.get_profit_today()
# Це валовий прибуток, а не чистий
```

**Рішення:** використовуйте get_daily_stats для розбивки
```python
stats = await sugar.get_daily_stats()
print(f"Валовий прибуток: ${stats.total_profit:.2f}")
print(f"Комісія: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Чистий прибуток: ${stats.net_profit:.2f}")
```

---

## Корисні поради

**Порада 1: щоденна ціль прибутку**
```python
# Встановлюємо щоденну ціль прибутку
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Ціль досягнуто: ${profit:.2f}")

    # Припиняємо торгівлю на день
    await sugar.close_all_positions()
```

**Порада 2: порівняння сьогодні та вчора**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Сьогодні: ${today:.2f}")
print(f"Вчора: ${yesterday:.2f}")
print(f"Зміна: ${change:+.2f}")
```

**Порада 3: прибуток за днем тижня**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Обчислює середній прибуток за днем тижня."""
    from collections import defaultdict

    # Отримуємо дані за останній місяць
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Mon, 6=Sun
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} середній")
```

---

## 📚 Дивіться також

- [get_deals](get_deals.md) - отримати історичні угоди (позиції)
- [get_daily_stats](get_daily_stats.md) - вичерпна щоденна статистика з commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - плаваючий прибуток (відкриті позиції)
