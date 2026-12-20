# Отримання щоденної статистики (`get_daily_stats`)

> **Метод Sugar:** повертає вичерпну торгову статистику за конкретний день.

**Інформація про API:**

* **Метод:** `sugar.get_daily_stats(target_date)`
* **Повертає:** dataclass `DailyStats` з повною статистикою
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Ні | `None` | Дата, за яку отримати статистику (None = сьогодні) |

---

## Значення, що повертається

dataclass `DailyStats` з такими полями:

| Поле | Тип | Опис |
|-------|------|-------------|
| `date` | `date` | Дата цієї статистики |
| `deals_count` | `int` | Кількість закритих позицій |
| `profit` | `float` | Загальний валовий прибуток/збиток |
| `commission` | `float` | Загальна сплачена комісія |
| `swap` | `float` | Загальний swap (перенесення) |
| `volume` | `float` | Загальний торгований обсяг у lots |

**Обчислюване поле:**

- `net_profit = profit + commission + swap` (обчисліть вручну)

---

## 🏛️ Основне

**Що робить:**

- Отримує всі закриті позиції за вказаний день
- Обчислює вичерпну статистику
- Повертає структурований об'єкт DailyStats
- Включає розбивку за комісією та swap

**Ключова поведінка:**

- За замовчуванням — сьогодні, якщо дату не вказано
- Отримує до 10 000 позицій
- Комісія зазвичай від'ємна
- Swap може бути додатним або від'ємним
- Повертає статистику навіть за відсутності угод (усі нулі)

---

## ⚡ Під капотом

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**Ланцюжок викликів:**

1. Sugar перетворює дату на діапазон datetime (00:00:00 до 23:59:59)
2. Sugar викликає Service.get_positions_history() за день
3. Sugar ітерує по history_positions
4. Sugar підсумовує: profit, commission, swap, volume
5. Повертає dataclass DailyStats з результатами

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Коли використовувати

**Використовуйте `get_daily_stats()`, коли:**

- Потрібна повна щоденна розбивка
- Відстежуєте витрати на комісію
- Аналізуєте чистий прибуток після зборів
- Готуєте щоденні звіти про продуктивність
- Аналізуєте обсяг

**Не використовуйте, коли:**

- Потрібен лише валовий прибуток (використовуйте `get_profit()`)
- Потрібні деталі угод (використовуйте `get_deals()`)
- Потрібна статистика за кілька днів (викликайте кілька разів)

---

## 🔗 Приклади

### Приклад 1: повна статистика за сьогодні

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо статистику за сьогодні
    stats = await sugar.get_daily_stats()

    # Обчислюємо чистий прибуток
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Щоденний звіт за {stats.date}:")
    print(f"  Угоди: {stats.deals_count}")
    print(f"  Обсяг: {stats.volume} lots")
    print(f"  Валовий прибуток: ${stats.profit:.2f}")
    print(f"  Комісія: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Чистий прибуток: ${net_profit:.2f}")

# Вивід:
# Щоденний звіт за 2026-02-03:
#   Угоди: 12
#   Обсяг: 1.5 lots
#   Валовий прибуток: $180.50
#   Комісія: $-15.30
#   Swap: $-2.10
#   Чистий прибуток: $163.10
```

### Приклад 2: порівняння кількох днів

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо останні 5 днів
    print("Продуктивність за останні 5 днів:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} угод, "
              f"${net:+.2f} чистий P&L")

# Вивід:
# Продуктивність за останні 5 днів:
# 2026-02-03: 12 угод, $+163.10 чистий P&L
# 2026-02-02: 8 угод, $-45.20 чистий P&L
# 2026-02-01: 15 угод, $+220.50 чистий P&L
```

### Приклад 3: аналіз витрат

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Обчислюємо витрати на угоду
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Аналіз витрат:")
        print(f"  Середня комісія за угоду: ${avg_commission:.2f}")
        print(f"  Загальні торгові витрати: ${total_costs:.2f}")
        print(f"  Витрати як % валового прибутку: {costs_pct:.1f}%")
```

---

## Типові помилки

**Помилка 1: забути, що комісія від'ємна**
```python
stats = await sugar.get_daily_stats()

# ERROR: Commission is already negative, don't subtract again
net_profit = stats.profit - stats.commission  # НЕПРАВИЛЬНО!

# CORRECT: Commission is negative, so add it
net_profit = stats.profit + stats.commission  # ПРАВИЛЬНО
```

**Помилка 2: не перевіряти deals_count**
```python
stats = await sugar.get_daily_stats()

# Обчислення середнього без перевірки на нуль
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError, якщо немає угод
```

**Рішення:** завжди спочатку перевіряйте deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Помилка 3: очікування наявності історичних даних**
```python
# Запит дати до того, як рахунок існував
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Повертає всі нулі, а не помилку
```

**Рішення:** перевіряйте, чи існують дані
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Немає угод за цю дату")
```

---

## Корисні поради

**Порада 1: допоміжна функція для обчислення чистого прибутку**
```python
def calculate_net(stats):
    """Обчислює чистий прибуток з DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Чистий прибуток: ${net:.2f}")
```

**Порада 2: тижневий підсумок**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Агрегує тижневу статистику."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Отримуємо останні 7 днів
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Тижневий підсумок:")
    print(f"  Усього угод: {total_deals}")
    print(f"  Загальний обсяг: {total_volume} lots")
    print(f"  Чистий прибуток: ${net_profit:.2f}")
```

**Порада 3: обчислення profit factor**
```python
async def profit_factor():
    """Обчислює profit factor (валовий прибуток / валовий збиток)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Отримуємо поточний місяць
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Немає збиткових угод")
```

---

## 📚 Дивіться також

- [get_deals](get_deals.md) - отримати історичні угоди
- [get_profit](get_profit.md) - отримати валовий прибуток за період
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - плаваючий прибуток
