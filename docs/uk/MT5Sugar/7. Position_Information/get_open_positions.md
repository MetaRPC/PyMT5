# Отримання всіх відкритих позицій (`get_open_positions`)

> **Метод Sugar:** повертає список усіх наразі відкритих позицій.

**Інформація про API:**

* **Метод:** `sugar.get_open_positions()`
* **Повертає:** список обʼєктів позицій
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_open_positions(self)
```

---

## 🔽 Вхідні параметри

Немає

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `list[PositionInfo]` | Список усіх відкритих позицій (порожній список, якщо немає) |

---

## 🏛️ Основне

**Що робить:**

- Отримує з терміналу всі наразі відкриті позиції
- Повертає у вигляді списку Python
- Кожна позиція містить повну інформацію (ticket, symbol, volume, profit тощо)
- Повертає порожній список, якщо немає відкритих позицій

**Ключова поведінка:**

- Повертає справжні обʼєкти позицій (не зведення)
- Список може бути порожнім (немає позицій)
- Кожна позиція має: ticket, symbol, type, volume, price_open, profit, sl, tp тощо
- Відсортовано за усталеним режимом сортування (0)

---

## ⚡ Що відбувається всередині

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders() з sort_mode=0
2. Service передає виклик у Account.opened_orders()
3. Account надсилає gRPC-запит до терміналу
4. Термінал повертає всі відкриті позиції
5. Sugar перетворює position_infos на список Python
6. Повертає список (може бути порожнім)

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Коли використовувати

**Використовуйте `get_open_positions()`, коли:**

- Потрібно перебрати всі позиції
- Перевіряєте деталі позицій
- Будуєте власні фільтри позицій
- Відстежуєте всі активні угоди

**Не використовуйте, коли:**

- Потрібна лише кількість позицій (використовуйте `count_open_positions()`)
- Лише перевіряєте наявність позицій (використовуйте `has_open_position()`)
- Потрібна лише конкретна позиція (використовуйте `get_position_by_ticket()`)

---

## 🔗 Приклади

### Приклад 1: список усіх позицій

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо всі позиції
    positions = await sugar.get_open_positions()

    if not positions:
        print("Немає відкритих позицій")
    else:
        print(f"Відкриті позиції: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Прибуток: ${pos.profit:.2f}")

# Вивід:
# Відкриті позиції: 3
# #123456: EURUSD 0.1 lots, Прибуток: $12.50
# #123457: GBPUSD 0.05 lots, Прибуток: -$5.30
# #123458: USDJPY 0.2 lots, Прибуток: $25.80
```

### Приклад 2: обчислення статистики

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Обчислюємо статистику
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Усього позицій: {len(positions)}")
        print(f"Загальний обсяг: {total_volume} lots")
        print(f"Загальний прибуток: ${total_profit:.2f}")
        print(f"Прибуткових: {profitable}, Збиткових: {losing}")
```

### Приклад 3: закриття всіх прибуткових позицій

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Закрито #{pos.ticket} з прибутком ${pos.profit:.2f}")

    print(f"Закрито {closed_count} прибуткових позицій")
```

---

## Поширені помилки

**Помилка 1: припускати, що список позицій ніколи не порожній**
```python
# ПОМИЛКА: аварія, якщо немає позицій
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError, якщо порожній
```

**Рішення:** завжди перевіряйте, чи список порожній
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Немає відкритих позицій")
```

**Помилка 2: зміна під час ітерації**
```python
# ПОМИЛКА: зміна списку під час ітерації
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Список може змінитися під час ітерації
```

**Рішення:** ітеруйте копію або спершу зберіть tickets
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Помилка 3: не обробляються типи позицій**
```python
# Усі позиції трактуються як BUY
for pos in positions:
    # pos.type може бути SELL!
    pass
```

**Рішення:** перевіряйте тип позиції
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Позиція BUY: {pos.symbol}")
    else:  # SELL
        print(f"Позиція SELL: {pos.symbol}")
```

---

## Поради

**Порада 1: фільтрування за кількома критеріями**
```python
positions = await sugar.get_open_positions()

# Отримуємо великі прибуткові позиції EUR
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Знайдено {len(eur_profitable)} великих прибуткових позицій EUR")
```

**Порада 2: групування за символом**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Групуємо позиції за символом
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} поз, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Порада 3: сортування за прибутком**

```python
positions = await sugar.get_open_positions()

# Сортуємо за прибутком (за спаданням)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Найкращі результати:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Дивіться також

- [get_position_by_ticket](get_position_by_ticket.md) - Отримати конкретну позицію
- [get_positions_by_symbol](get_positions_by_symbol.md) - Фільтрувати за символом
- [count_open_positions](count_open_positions.md) - Отримати кількість позицій
- [has_open_position](has_open_position.md) - Перевірити, чи існують позиції
