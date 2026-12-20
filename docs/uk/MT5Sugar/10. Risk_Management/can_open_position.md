# Чи можна відкрити позицію (`can_open_position`)

> **Метод Sugar:** перевіряє, чи можна відкрити позицію з указаними параметрами.

**Інформація про API:**

* **Метод:** `sugar.can_open_position(symbol, volume)`
* **Повертає:** кортеж (can_open: bool, reason: str)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ (наприклад, "EURUSD") |
| `volume` | `float` | Так | - | Обсяг позиції в lots |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `Tuple[bool, str]` | Перший елемент: True, якщо можна відкрити, інакше False. Другий елемент: рядок причини ("OK" або опис помилки) |

---

## 🏛️ Основне

**Що робить:**

- Перевіряє ордер перед фактичним розміщенням
- Перевіряє вимоги до маржі
- Перевіряє доступність символу
- Перевіряє обмеження обсягу
- Повертає результат перевірки з причиною

**Ключова поведінка:**

- Симулює ордер BUY за поточною ціною ASK
- НЕ розміщує ордер насправді
- Використовує функцію order_check MT5
- Повертає кортеж (success, message)
- Код повернення 0 = OK
- Ненульовий код = перевірка не вдалася

---

## ⚡ Під капотом

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_symbol_tick() для поточної ціни
2. Sugar створює MrpcMqlTradeRequest з ордером BUY
3. Sugar обгортає запит в OrderCheckRequest
4. Sugar викликає Service.check_order()
5. Service передає виклик до Account.order_check()
6. Account надсилає gRPC-запит на перевірку ордера
7. Термінал перевіряє параметри ордера
8. Повертає результат із кодом і коментарем
9. Sugar повертає кортеж (success: bool, reason: str)

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Коли використовувати

**Використовуйте `can_open_position()`, коли:**
- Перевіряєте ордери перед розміщенням
- Перевіряєте доступність маржі
- Виконуєте попередні перевірки в торгових системах
- Запобігаєте помилкам
- Будуєте безпечні торгові застосунки

**Не використовуйте, коли:**
- Уже впевнені, що ордер буде успішним
- Критична продуктивність (додає зайвий виклик)
- Перевірка ордера надлишкова
- Тестуєте на демо-рахунку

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

    symbol = "EURUSD"
    volume = 1.0

    # Перевіряємо, чи можна відкрити
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Перевірку пройдено: {reason}")

        # Безпечно відкривати
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ордер відкрито: {ticket}")
    else:
        print(f"Неможливо відкрити позицію: {reason}")

# Вивід:
# Перевірку пройдено: OK
# Ордер відкрито: 123456789
```

### Приклад 2: перевірка маржі перед торгівлею

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Хочемо відкрити велику позицію
    desired_volume = 10.0

    # Перевіряємо, чи це можливо
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Неможливо відкрити {desired_volume} lots: {reason}")

        # Пробуємо менший розмір
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Можна відкрити {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Відкрито: {ticket}")
                break
    else:
        print(f"Можна відкрити повний обсяг {desired_volume} lots")

# Вивід:
# Неможливо відкрити 10.0 lots: Check failed: code=1
# Можна відкрити 2.0 lots
# Відкрито: 123456789
```

### Приклад 3: перевірка кількох символів

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Перевіряємо кілька символів
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Перевіряємо, якими символами можна торгувати:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nТоргові ({len(tradable)}): {tradable}")
    print(f"Неторгові ({len(not_tradable)}): {not_tradable}")
```

---

## Типові помилки

**Помилка 1: очікування детальних повідомлень про помилки**
```python
# ERROR: Reason string may not be very descriptive
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Може бути просто "Check failed: code=1"
```

**Рішення:** перевіряйте конкретні умови окремо
```python
# Перевіряємо маржу окремо
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Недостатньо маржі: потрібно ${margin_needed:.2f}, є ${free_margin:.2f}")
```

**Помилка 2: припущення, що перевірка гарантує успіх**
```python
# Перевірку пройдено, але ордер усе одно може не вдатися
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Ринкові умови можуть змінитися між перевіркою та виконанням
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Усе одно може не вдатися
```

**Рішення:** обробляйте помилки ордера
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Ордер не вдався попри перевірку: {e}")
```

**Помилка 3: перевірка лише ордерів BUY**
```python
# can_open_position перевіряє лише ордери BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Але ви можете хотіти відкрити SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Рішення:** перевірка не залежить від напрямку щодо маржі
```python
# Для цілей маржі перевірка BUY/SELL подібна
# Вимоги до обсягу та маржі однакові
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Будь-який напрямок має спрацювати
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Корисні поради

**Порада 1: обгортка для безпечної торгівлі**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Відкриває позицію BUY з перевіркою."""
    # Спочатку перевіряємо
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Відкриваємо позицію
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Використання
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Відкрито: {ticket}")
except ValueError as e:
    print(f"Помилка: {e}")
```

**Порада 2: знайдіть максимальний торговий обсяг**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Знаходить максимальний обсяг, який можна відкрити."""
    volume = start_volume

    # Двійковий пошук максимуму
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Пробуємо половину
        volume = volume / 2

    return 0.01  # Мінімум

# Використання
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Максимальний обсяг: {max_vol} lots")
```

**Порада 3: контрольний список перевірки перед угодою**
```python
async def validate_trade(sugar, symbol, volume):
    """Повна перевірка угоди."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Перевірка 1: символ існує
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Символ недоступний"

    # Перевірка 2: можна відкрити позицію
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Перевірку не пройдено: {reason}"

    # Перевірка 3: перевірка маржі
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Недостатньо маржі: потрібно ${margin_needed:.2f}, доступно ${free_margin:.2f}"

    return checks, "Усі перевірки пройдено"

# Використання
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Перевірка: {message}")
print(f"Перевірки: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Дивіться також

- [calculate_required_margin](calculate_required_margin.md) - обчислити необхідну маржу
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - перевірити доступну маржу
- [buy_market](../4.%20Simple_Trading/buy_market.md) - відкрити позицію BUY
- [calculate_position_size](calculate_position_size.md) - обчислити безпечний розмір позиції
