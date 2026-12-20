# Закриття всіх позицій (`close_all_positions`)

> **Метод Sugar:** закриває всі відкриті позиції, за бажанням з фільтром за символом.

**Інформація про API:**

* **Метод:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Повертає:** кількість закритих позицій (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Якщо вказано, закриває лише позиції за цим символом |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `int` | Кількість успішно закритих позицій |

---

## 🏛️ Основне

**Що робить:**

- Отримує з терміналу всі відкриті позиції
- Закриває кожну позицію по черзі
- За бажанням фільтрує за символом
- Продовжує закривати, навіть якщо деякі спроби невдалі

**Ключова поведінка:**

- Повертає кількість успішно закритих позицій
- Фільтрує за символом, якщо його вказано
- Продовжує роботу за окремих невдач (помилка журналюється)
- Безпечно для порожнього списку позицій (повертає 0)

---

## ⚡ Що відбувається всередині

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders(), щоб отримати всі позиції
2. Sugar перебирає список position_infos
3. Якщо вказано фільтр за символом, пропускає позиції, що не відповідають символу
4. Для кожної позиції всередині викликає close_position()
5. Підраховує успішні закриття (де close_position повернув True)
6. Продовжує роботу, навіть якщо окремі закриття невдалі (журналює помилку)
7. Повертає загальну кількість успішних закриттів

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Внутрішнє закриття: `src/pymt5/mt5_sugar.py:1141`

---

## Коли використовувати

**Використовуйте `close_all_positions()`, коли:**

- Прибираєте позиції наприкінці торгового дня/сесії
- Потрібен екстрений вихід з усіх позицій
- Скидаєте або перезапускаєте стратегію
- Керуєте ризиком у масштабі всього рахунку

**Не використовуйте, коли:**

- Потрібно закрити конкретну позицію (використовуйте `close_position()`)
- Потрібні часткові закриття (використовуйте `close_position_partial()`)
- Хочете залишити деякі позиції відкритими

---

## 🔗 Приклади

### Приклад 1: закрити всі позиції (без фільтра)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо кілька позицій
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Відкриті позиції: #{ticket1}, #{ticket2}, #{ticket3}")

    # Закриваємо всі позиції
    closed_count = await sugar.close_all_positions()

    print(f"Закрито {closed_count} позицій")

# Вивід:
# Відкриті позиції: #123456, #123457, #123458
# Закрито 3 позицій
```

### Приклад 2: закрити позиції за конкретним символом

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позиції за різними символами
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Закриваємо лише позиції EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Закрито {eurusd_closed} позицій EURUSD")
    print("Позиція GBPUSD досі відкрита")

# Вивід:
# Закрито 2 позицій EURUSD
# Позиція GBPUSD досі відкрита
```

### Приклад 3: прибирання наприкінці дня

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Торгова логіка протягом дня...
    # (відкриття позицій, моніторинг тощо)

    # О 17:00 закриваємо всі позиції
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Кінець дня - закриваємо всі позиції")

            closed_count = await sugar.close_all_positions()
            print(f"Закрито {closed_count} позицій")

            # Показуємо підсумковий баланс
            balance = await sugar.get_balance()
            print(f"Підсумковий баланс: ${balance}")

            break

        await asyncio.sleep(60)  # Перевіряємо щохвилини
```

---

## Поширені помилки

**Помилка 1: очікувати, що закриються всі позиції**
```python
# Деякі позиції можуть не закритися
closed = await sugar.close_all_positions()

# Якщо було 5 позицій, closed може дорівнювати 4 або 3
# (деякі можуть не закритися через умови ринку тощо)
```

**Рішення:** перевіряйте значення, що повертається, і звіряйте
```python
# Отримуємо кількість перед закриттям
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Закриваємо всі
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Попередження: закрито лише {closed_count}/{initial_count}")
    # Повторіть або розберіться
```

**Помилка 2: закриття позицій за наявності відкладених ордерів**
```python
# close_all_positions() закриває лише ПОЗИЦІЇ, а не ВІДКЛАДЕНІ ОРДЕРИ
await sugar.buy_limit(price=1.0840)  # Відкладений ордер
await sugar.buy_market()              # Відкрита позиція

closed = await sugar.close_all_positions()  # Закриває лише позицію
# Відкладений ордер досі активний!
```

**Рішення:** скасовуйте відкладені ордери окремо
```python
# Закриваємо позиції
await sugar.close_all_positions()

# Примітка: close_all_positions() закриває лише відкриті позиції; відкладені
# ордери не зачіпаються, їх треба скасовувати через шар service/account.
```

**Помилка 3: не обробляються часткові невдачі**
```python
# Якщо 1 з 5 не закрилася, ви можете цього не помітити
closed = await sugar.close_all_positions()
# Мовчки продовжує, повертає 4 замість 5
```

**Рішення:** журналюйте та перевіряйте
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Не вдалося закрити {initial - closed} позицій")

    # Перевіряємо, які позиції залишилися
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Позиція #{pos.ticket} досі відкрита")
```

---

## Поради

**Порада 1: отримайте загальний прибуток перед закриттям**
```python
# Перевіряємо загальний прибуток/збиток перед закриттям усіх
total_profit = await sugar.get_floating_profit()

print(f"Загальний P&L: ${total_profit:.2f}")

# Закриваємо всі позиції
closed = await sugar.close_all_positions()

print(f"Закрито {closed} позицій з P&L ${total_profit:.2f}")
```

**Порада 2: закривайте за символом по черзі**
```python
# Закриваємо позиції символ за символом для кращого контролю
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: закрито {count} позицій")
    total_closed += count

print(f"Усього закрито: {total_closed}")
```

**Порада 3: повтор у разі часткової невдачі**
```python
# Повторюємо закриття позицій, що залишилися
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Усі позиції закрито")
        break

    print(f"Спроба {attempt + 1}: закриваємо {remaining} позицій")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Усі позиції закрито")
        break

    await asyncio.sleep(2)  # Чекаємо перед повтором
```

---

## 📚 Дивіться також

- [close_position](close_position.md) - Закрити конкретну позицію за ticket
- [close_position_partial](close_position_partial.md) - Частково закрити позицію
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Отримати загальний нереалізований прибуток
