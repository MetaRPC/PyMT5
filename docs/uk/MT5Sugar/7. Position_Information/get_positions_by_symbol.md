# Отримання позицій за символом (`get_positions_by_symbol`)

> **Метод Sugar:** повертає всі позиції за конкретним символом.

**Інформація про API:**

* **Метод:** `sugar.get_positions_by_symbol(symbol)`
* **Повертає:** список позицій за символом (може бути порожнім)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ (наприклад, "EURUSD") |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `list[PositionInfo]` | Список позицій за символом (порожній список, якщо немає) |

---

## 🏛️ Основне

**Що робить:**

- Фільтрує всі відкриті позиції за символом
- Повертає список відповідних позицій
- Повертає порожній список, якщо збігів немає
- Збіг символу з урахуванням регістру

**Ключова поведінка:**

- Повертає список (може бути порожнім)
- Потрібен точний збіг символу
- Включає позиції і BUY, і SELL
- Підтримується кілька позицій за тим самим символом

---

## ⚡ Що відбувається всередині

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders()
2. Sugar фільтрує position_infos за символом
3. Повертає список відповідних позицій
4. Повертає порожній список, якщо збігів немає

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Коли використовувати

**Використовуйте `get_positions_by_symbol()`, коли:**

- Керуєте позиціями за конкретним символом
- Обчислюєте експозицію за конкретним символом
- Закриваєте всі позиції за символом
- Застосовуєте стратегії, зосереджені на символі

**Не використовуйте, коли:**

- Потрібні всі позиції (використовуйте `get_open_positions()`)
- Потрібна лише кількість (використовуйте `count_open_positions(symbol)`)
- Лише перевіряєте наявність (використовуйте `has_open_position(symbol)`)

---

## 🔗 Приклади

### Приклад 1: отримання позицій EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо всі позиції EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Немає позицій EURUSD")
    else:
        print(f"Позиції EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Вивід:
# Позиції EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Приклад 2: закриття всіх позицій за символом

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Отримуємо всі позиції GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Закриваємо {len(positions)} позицій {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Закрито #{pos.ticket}")

    print(f"Закрито {closed}/{len(positions)} позицій")
```

### Приклад 3: аналіз експозиції за символом

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Обчислюємо чисту експозицію
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Обчислюємо P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Експозиція {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Поширені помилки

**Помилка 1: чутливість до регістру**
```python
# ПОМИЛКА: регістр символу має значення
positions = await sugar.get_positions_by_symbol("eurusd")
# Повертає [], якщо позиції мають символ "EURUSD"
```

**Рішення:** використовуйте назви символів у верхньому регістрі
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# або
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Помилка 2: припускати, що список ніколи не порожній**
```python
# ПОМИЛКА: аварія, якщо немає позицій
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError, якщо порожній
```

**Рішення:** перевіряйте, чи список порожній
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Немає позицій EURUSD")
```

**Помилка 3: зміна під час ітерації**
```python
# ПОМИЛКА: закриття позицій під час ітерації
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Список не оновлюється під час ітерації
```

**Рішення:** спершу зберіть tickets
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Поради

**Порада 1: обчислення чистої позиції**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Обчислюємо чисту експозицію (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Чистий LONG: {net} lots")
elif net < 0:
    print(f"Чистий SHORT: {abs(net)} lots")
else:
    print("Нейтрально (захеджовано)")
```

**Порада 2: пошук найбільшої позиції**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Найбільша позиція: #{largest.ticket} ({largest.volume} lots)")
```

**Порада 3: перевірка всіх символів одразу**
```python
async def analyze_all_symbols(sugar):
    """Проаналізувати експозицію для всіх торгованих символів."""
    all_positions = await sugar.get_open_positions()

    # Групуємо за символом
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} поз, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Дивіться також

- [get_open_positions](get_open_positions.md) - Отримати всі позиції
- [get_position_by_ticket](get_position_by_ticket.md) - Отримати конкретну позицію
- [count_open_positions](count_open_positions.md) - Підрахунок за символом
- [get_profit_by_symbol](get_profit_by_symbol.md) - Прибуток за символом
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Закрити всі за символом
