# Отримання позиції за ticket (`get_position_by_ticket`)

> **Метод Sugar:** повертає конкретну позицію за номером ticket.

**Інформація про API:**

* **Метод:** `sugar.get_position_by_ticket(ticket)`
* **Повертає:** обʼєкт позиції або `None`, якщо не знайдено
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Так | - | Номер ticket позиції, яку потрібно знайти |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `PositionInfo \| None` | Обʼєкт позиції, якщо знайдено, `None`, якщо не знайдено |

---

## 🏛️ Основне

**Що робить:**

- Шукає позицію з конкретним номером ticket
- Повертає повну інформацію про позицію, якщо знайдено
- Повертає `None`, якщо позицію не знайдено
- Шукає серед усіх відкритих позицій

**Ключова поведінка:**

- Повертає None (не виняток), якщо не знайдено
- Шукає лише серед відкритих позицій (не закритих)
- Повертає перший збіг (tickets унікальні)
- Повний обʼєкт позиції з усіма полями

---

## ⚡ Що відбувається всередині

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders()
2. Sugar перебирає список position_infos
3. Порівнює кожен pos.ticket з цільовим ticket
4. Повертає обʼєкт позиції у разі збігу
5. Повертає None, якщо збігу не знайдено

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Коли використовувати

**Використовуйте `get_position_by_ticket()`, коли:**

- Потрібні деталі конкретної позиції
- Маєте номер ticket з попередньої операції
- Перевіряєте, чи конкретна позиція досі відкрита
- Відстежуєте конкретну угоду

**Не використовуйте, коли:**

- Потрібні всі позиції (використовуйте `get_open_positions()`)
- Лише перевіряєте наявність (використовуйте `has_open_position()`)
- Потрібні позиції за символом (використовуйте `get_positions_by_symbol()`)

---

## 🔗 Приклади

### Приклад 1: перевірка стану позиції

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

    # Відкриваємо позицію
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Відкрито позицію #{ticket}")

    # Пізніше: отримуємо деталі позиції
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Позицію знайдено:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Прибуток: ${position.profit:.2f}")
    else:
        print(f"Позицію #{ticket} не знайдено (уже закрито?)")
```

### Приклад 2: відстеження позиції до цілі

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

    # Відкриваємо позицію
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Відстежуємо позицію #{ticket} до прибутку ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Позицію закрито (спрацював SL/TP або закрито вручну)")
            break

        print(f"Поточний прибуток: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Ціль досягнуто, закриваємо позицію")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Приклад 3: перевірка кількох позицій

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

    # Відкриваємо кілька позицій
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Пізніше: перевіряємо, що всі досі відкриті
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Досі відкриті: {len(still_open)}")
    print(f"Закриті: {len(closed)}")
```

---

## Поширені помилки

**Помилка 1: не перевіряється None**
```python
# ПОМИЛКА: аварія, якщо позицію закрито
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError, якщо None
```

**Рішення:** завжди перевіряйте на None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Позицію не знайдено")
```

**Помилка 2: використання неправильного ticket**
```python
# Ticket з розміщення ордера (відкладений ордер)
order_ticket = await sugar.buy_limit(price=1.0840)

# ПОМИЛКА: ticket відкладеного ордера != ticket позиції
position = await sugar.get_position_by_ticket(order_ticket)
# Повертає None, доки ордер не виконається
```

**Рішення:** розрізняйте tickets ордерів і позицій
```python
# Коли лімітний ордер виконується, він стає позицією з ТИМ САМИМ ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Чекаємо на виконання ордера...
# Потім він стає позицією
position = await sugar.get_position_by_ticket(order_ticket)
```

**Помилка 3: повторні виклики в щільному циклі**
```python
# Неефективно: повторне отримання всіх позицій
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Отримує ВСІ позиції на кожній ітерації
    await asyncio.sleep(0.1)  # 10 разів на секунду!
```

**Рішення:** використовуйте розумний інтервал опитування
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Раз на 5 секунд
```

---

## Поради

**Порада 1: кешуйте дані позиції**

```python
# Уникайте повторних пошуків
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Використовуємо кешовані дані для кількох операцій
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Порада 2: відстежуйте позицію впродовж операцій**
```python
# Відкриваємо та відстежуємо позицію
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Через деякий час
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Пройшло {pips_moved:.1f} pips від входу")
```

**Порада 3: пакетна перевірка кількох tickets**

```python
async def check_tickets(sugar, tickets):
    """Ефективно перевірити кілька tickets."""
    # Отримуємо всі позиції один раз
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Фільтруємо в памʼяті
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Використання
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Знайдено {len(positions)} з {len(tickets)} позицій")
```

---

## 📚 Дивіться також

- [get_open_positions](get_open_positions.md) - Отримати всі позиції
- [get_positions_by_symbol](get_positions_by_symbol.md) - Фільтрувати за символом
- [has_open_position](has_open_position.md) - Перевірити, чи існують позиції
- [close_position](../6.%20Position_Management/close_position.md) - Закрити позицію
