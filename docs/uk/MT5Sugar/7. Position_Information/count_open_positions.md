# Підрахунок відкритих позицій (`count_open_positions`)

> **Метод Sugar:** повертає кількість відкритих позицій (за бажанням з фільтром за символом).

**Інформація про API:**

* **Метод:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Повертає:** кількість позицій у вигляді цілого числа
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Фільтр за символом (None = рахувати всі) |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `int` | Кількість відкритих позицій (0, якщо немає) |

---

## 🏛️ Основне

**Що робить:**

- Підраховує відкриті позиції
- За бажанням фільтрує за символом
- Повертає цілочисельну кількість
- Повертає 0, якщо позицій немає

**Ключова поведінка:**

- Без символу: рахує ВСІ позиції
- З символом: рахує лише цей символ
- Збіг символу з урахуванням регістру
- Завжди повертає ціле число (ніколи None)

---

## ⚡ Що відбувається всередині

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders()
2. Якщо символу немає: повертає len(position_infos)
3. Якщо символ указано: рахує відповідні позиції
4. Повертає цілочисельну кількість

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Коли використовувати

**Використовуйте `count_open_positions()`, коли:**

- Потрібна кількість позицій
- Обмежуєте максимальну кількість позицій
- Відстежуєте кількість позицій
- Статистика та звітність

**Не використовуйте, коли:**

- Лише перевіряєте наявність (використовуйте `has_open_position()`)
- Потрібні деталі позиції (використовуйте `get_open_positions()`)
- Потрібна конкретна позиція (використовуйте `get_position_by_ticket()`)

---

## 🔗 Приклади

### Приклад 1: базовий підрахунок позицій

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

    # Рахуємо всі позиції
    total = await sugar.count_open_positions()
    print(f"Усього відкритих позицій: {total}")

    # Рахуємо за символом
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Приклад 2: обмеження максимальної кількості позицій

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

    # Перевіряємо перед відкриттям
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Відкрито позицію #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Досягнуто максимуму позицій ({max_positions})")
```

### Приклад 3: обмеження за конкретним символом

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

    # Рахуємо позиції EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Відкрито позицію {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Досягнуто максимуму позицій {symbol}")
```

---

## Поширені помилки

**Помилка 1: символ чутливий до регістру**
```python
# ПОМИЛКА: регістр символу має значення
count = await sugar.count_open_positions("eurusd")
# Повертає 0, якщо позиції мають символ "EURUSD"
```

**Рішення:** використовуйте символи у верхньому регістрі
```python
count = await sugar.count_open_positions("EURUSD")
```

**Помилка 2: очікувати None замість 0**
```python
# count_open_positions повертає 0, а не None
count = await sugar.count_open_positions()

if count:  # Це працює (0 є хибним значенням)
    print("Є позиції")
```

**Рішення:** порівнюйте явно або використовуйте truthiness
```python
# Обидва варіанти працюють
if count > 0:
    print("Є позиції")

if count:
    print("Є позиції")
```

**Помилка 3: не кешується кількість**
```python
# Неефективно: повторний підрахунок у циклі
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Отримує всі позиції на кожній ітерації
        pass
```

**Рішення:** кешуйте кількість, якщо перевіряєте багато разів
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Використовуємо кешоване значення
        pass
```

---

## Поради

**Порада 1: перевірка вільної місткості позицій**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Отримати, скільки ще позицій можна відкрити."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Використання
remaining = await get_remaining_capacity(sugar)
print(f"Можна відкрити ще {remaining} позицій")
```

**Порада 2: аналіз розподілу за символами**
```python
# Аналізуємо розподіл позицій за символами
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} позицій")
```

**Порада 3: чекати, доки кількість досягне цілі**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Чекати, доки кількість позицій досягне очікуваної."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Досягнуто {current} позицій")
            break

        print(f"Очікування... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Дивіться також

- [has_open_position](has_open_position.md) - Перевірити, чи існують позиції
- [get_open_positions](get_open_positions.md) - Отримати всі позиції
- [get_positions_by_symbol](get_positions_by_symbol.md) - Отримати позиції за символом
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Закрити всі
