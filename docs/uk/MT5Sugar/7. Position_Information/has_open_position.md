# Перевірка наявності позицій (`has_open_position`)

> **Метод Sugar:** швидка перевірка, чи є відкриті позиції (за бажанням з фільтром за символом).

**Інформація про API:**

* **Метод:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Повертає:** `True`, якщо позиції існують, інакше `False`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Фільтр за символом (None = перевіряти будь-який символ) |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо позиції існують (відповідно до фільтра), інакше `False` |

---

## 🏛️ Основне

**Що робить:**

- Перевіряє, чи є хоч одна відкрита позиція
- За бажанням фільтрує за символом
- Повертає булеве значення (True/False)
- Ефективна перевірка без отримання повних деталей

**Ключова поведінка:**

- Без символу: перевіряє БУДЬ-ЯКУ відкриту позицію
- З символом: перевіряє позиції лише за цим символом
- Збіг символу з урахуванням регістру
- Повертає False, якщо позицій немає

---

## ⚡ Що відбувається всередині

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders()
2. Якщо символу немає: перевіряє, чи довжина position_infos > 0
3. Якщо символ указано: перевіряє, чи відповідає символу будь-яка позиція
4. Повертає True, якщо знайдено, інакше False

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Коли використовувати

**Використовуйте `has_open_position()`, коли:**

- Потрібна швидка перевірка наявності перед операціями
- Перевіряєте відсутність позицій перед дією
- Умовна логіка на основі позицій
- Попередні перевірки

**Не використовуйте, коли:**

- Потрібна кількість позицій (використовуйте `count_open_positions()`)
- Потрібні деталі позиції (використовуйте `get_open_positions()`)
- Потрібна конкретна позиція (використовуйте `get_position_by_ticket()`)

---

## 🔗 Приклади

### Приклад 1: перевірка перед відкриттям

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Відкриваємо, лише якщо немає позицій
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Відкрито позицію #{ticket}")
    else:
        print("Уже є відкриті позиції, пропускаємо")
```

### Приклад 2: перевірка за конкретним символом

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Перевіряємо конкретний символ
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Позиції EURUSD: {'Так' if has_eurusd else 'Ні'}")
    print(f"Позиції GBPUSD: {'Так' if has_gbpusd else 'Ні'}")

    # Відкриваємо, лише якщо немає EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Приклад 3: чекати, доки всі закриються

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Закриваємо всі позиції
    await sugar.close_all_positions()

    print("Очікуємо закриття всіх позицій...")

    # Чекаємо, доки не залишиться позицій
    while await sugar.has_open_position():
        print("Усе ще є відкриті позиції...")
        await asyncio.sleep(2)

    print("Усі позиції закрито")
```

---

## Поширені помилки

**Помилка 1: символ чутливий до регістру**
```python
# ПОМИЛКА: регістр символу має значення
has_pos = await sugar.has_open_position("eurusd")
# Повертає False, якщо позиції мають символ "EURUSD"
```

**Рішення:** використовуйте символи у верхньому регістрі
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Помилка 2: плутанина з кількістю**
```python
# has_open_position повертає bool, а не кількість
if await sugar.has_open_position():
    # Невідомо, СКІЛЬКИ позицій
    pass
```

**Рішення:** використовуйте count, якщо потрібне число
```python
count = await sugar.count_open_positions()
print(f"Є {count} позицій")
```

**Помилка 3: відсутній await (асинхронний метод)**
```python
# ПОМИЛКА: забутий await
if sugar.has_open_position():  # Відсутній await
    pass
```

**Рішення:** завжди використовуйте await для асинхронних методів
```python
if await sugar.has_open_position():
    pass
```

---

## Поради

**Порада 1: шаблон швидкої попередньої перевірки**
```python
# Поширений шаблон: перевірка перед дією
if await sugar.has_open_position("EURUSD"):
    print("Уже торгуємо EURUSD")
else:
    # Безпечно відкрити нову позицію
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Порада 2: перевірка кількох символів**
```python
# Ефективно перевіряємо кілька символів
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: торгуємо")
    else:
        print(f"{symbol}: позицій немає")
```

**Порада 3: використання як assertion**
```python
# Переконуємося, що перед тестом немає позицій
assert not await sugar.has_open_position(), "Must start with no positions"

# Виконуємо логіку тесту
ticket = await sugar.buy_market(volume=0.01)

# Перевіряємо, що позицію відкрито
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 Дивіться також

- [count_open_positions](count_open_positions.md) - Отримати кількість позицій
- [get_open_positions](get_open_positions.md) - Отримати всі позиції
- [get_positions_by_symbol](get_positions_by_symbol.md) - Отримати позиції за символом
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Закрити всі
