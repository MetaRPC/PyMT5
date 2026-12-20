# Отримання прибутку за символом (`get_profit_by_symbol`)

> **Метод Sugar:** повертає загальний нереалізований прибуток/збиток за конкретним символом.

**Інформація про API:**

* **Метод:** `sugar.get_profit_by_symbol(symbol)`
* **Повертає:** загальний плаваючий P&L за символом у вигляді float
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | Загальний плаваючий P&L за символом у валюті рахунку (додатне = прибуток, відʼємне = збиток) |

---

## 🏛️ Основне

**Що робить:**

- Підсумовує прибуток/збиток для всіх позицій указаного символу
- Повертає загальний нереалізований P&L за цим символом
- Повертає 0.0, якщо немає позицій за символом
- Обчислюється у валюті рахунку

**Ключова поведінка:**

- Збіг символу з урахуванням регістру
- Включає позиції і BUY, і SELL
- Повертає 0.0, якщо немає відповідних позицій
- Лише плаваючий (нереалізований) P&L

---

## ⚡ Що відбувається всередині

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_opened_orders()
2. Sugar фільтрує position_infos за символом
3. Підсумовує pos.profit для відповідних позицій
4. Повертає загальну суму (0.0, якщо збігів немає)

**Повʼязані файли:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Коли використовувати

**Використовуйте `get_profit_by_symbol()`, коли:**

- Відстежуєте результати за конкретним символом
- Керуєте ризиком на основі символу
- Порівнюєте прибутковість між символами
- Застосовуєте стратегії, зосереджені на символі

**Не використовуйте, коли:**

- Потрібен загальний прибуток за всіма символами (використовуйте `get_total_profit()`)
- Потрібен прибуток за конкретною позицією (використовуйте position.profit)
- Потрібен реалізований прибуток (використовуйте методи історії)

---

## 🔗 Приклади

### Приклад 1: базовий P&L за символом

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо прибуток для EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Прибуток EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Збиток EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD у беззбитку або немає позицій")
```

### Приклад 2: порівняння результатів за символами

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Результати за символами:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "прибуток" if profit > 0 else "збиток"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: немає позицій")
```

### Приклад 3: Stop Loss за конкретним символом

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Закрити EURUSD, якщо збиток перевищить $50

    # Відкриваємо позиції EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Відстежуємо {symbol} на максимальний збиток ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Досягнуто максимального збитку, закриваємо всі позиції {symbol}")

            # Закриваємо всі позиції за символом
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Закрито {closed} позицій {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Поширені помилки

**Помилка 1: символ чутливий до регістру**
```python
# ПОМИЛКА: регістр символу має значення
profit = await sugar.get_profit_by_symbol("eurusd")
# Повертає 0.0, якщо позиції мають символ "EURUSD"
```

**Рішення:** використовуйте символи у верхньому регістрі
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Помилка 2: очікувати None замість 0**
```python
# Повертає 0.0, якщо немає позицій, а не None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 є хибним значенням
    print("Є прибуток/збиток")
```

**Рішення:** порівнюйте явно
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L EURUSD: ${profit:.2f}")
else:
    print("EURUSD без позицій або у беззбитку")
```

**Помилка 3: не перевіряється, чи існують позиції**
```python
# Отримання прибутку для символу без позицій
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Повертає 0.0, неможливо розрізнити:
# 1. Немає позицій
# 2. Позиції в беззбитку
```

**Рішення:** спершу перевірте кількість позицій
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} позицій: ${profit:.2f}")
else:
    print("Немає позицій XAUUSD")
```

---

## Поради

**Порада 1: знайти найкращий/найгірший символ за результатом**
```python
# Отримуємо всі торговані символи
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Знаходимо найкращий результат
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Найкращий: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Найгірший: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Порада 2: експозиція за символом разом з P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Отримати повну інформацію про експозицію за символом."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Використання
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} поз, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Порада 3: закрити символ, якщо він збитковий**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Закрити позиції для символів зі збитком > порогу."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Закрито {closed} позицій {symbol} (збиток: ${profit:.2f})")
```

---

## 📚 Дивіться також

- [get_total_profit](get_total_profit.md) - Загальний прибуток за всіма символами
- [get_positions_by_symbol](get_positions_by_symbol.md) - Отримати позиції за символом
- [count_open_positions](count_open_positions.md) - Підрахунок за символом
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Закрити всі за символом
