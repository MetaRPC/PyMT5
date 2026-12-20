# Отримання мінімального рівня stop (`get_min_stop_level`)

> **Метод Sugar:** повертає мінімальну дозволену відстань для Stop Loss і Take Profit у points.

**Інформація про API:**

* **Метод:** `sugar.get_min_stop_level(symbol)`
* **Повертає:** мінімальний рівень stop у points (ціле число)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ (наприклад, "EURUSD") |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `int` | Мінімальний рівень stop у points (0 означає відсутність обмеження) |

---

## 🏛️ Основне

**Що робить:**

- Отримує мінімальну дозволену відстань між ціною та SL/TP
- Повертає значення в points (не pips)
- Використовується для перевірки розміщення SL/TP
- Обмеження, визначене брокером

**Ключова поведінка:**

- Повертає 0, якщо немає мінімального обмеження
- Значення в points (EURUSD: 1 point = 0.00001)
- Однаковий мінімум застосовується і до SL, і до TP
- Вимірюється від поточної ціни, а не від ціни відкриття
- Порушення цього спричиняє відхилення угоди

---

## ⚡ Під капотом

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_symbol_integer() з властивістю SYMBOL_TRADE_STOPS_LEVEL
2. Service передає виклик до Account.symbol_info_integer()
3. Account надсилає gRPC-запит із enum властивості
4. Термінал отримує мінімальний рівень stop для символу
5. Повертає ціле значення в points

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Коли використовувати

**Використовуйте `get_min_stop_level()`, коли:**

- Перевіряєте SL/TP перед розміщенням ордера
- Обчислюєте безпечні відстані SL/TP
- Будуєте логіку перевірки ордерів
- Запобігаєте помилкам в автоматизованій торгівлі
- Підлаштовуєте SL/TP під вимоги брокера

**Не використовуйте, коли:**

- Брокер не має обмежень (усе одно повертає 0)
- Уже знаєте мінімальний рівень
- Не використовуєте SL/TP в ордерах
- Виконуєте лише ринкові ордери без SL/TP

---

## 🔗 Приклади

### Приклад 1: перевірка мінімального рівня stop

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Отримуємо мінімальний рівень stop
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Немає обмеження мінімального рівня stop")
    else:
        print(f"{symbol}: Мінімальний рівень stop = {min_level} points")

        # Отримуємо інформацію про символ для конвертації points у ціну
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Мінімальна відстань SL/TP: {min_distance:.{info.digits}f}")

# Вивід:
# EURUSD: Мінімальний рівень stop = 20 points
# Мінімальна відстань SL/TP: 0.00020
```

### Приклад 2: перевірка SL/TP перед ордером

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Отримуємо поточну ціну та мінімальний рівень
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Бажаний SL на 10 points від ціни
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Перевіряємо
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL занадто близько до ціни")
        print(f"Бажаний: {desired_sl_points} points")
        print(f"Мінімум: {min_level} points")

        # Підлаштовуємо до мінімуму
        adjusted_sl = bid - (min_level * info.point)
        print(f"Підлаштований SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Перевірку SL пройдено")

        # Безпечно розміщувати ордер
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Вивід:
# ERROR: SL занадто близько до ціни
# Бажаний: 10 points
# Мінімум: 20 points
# Підлаштований SL: 1.08412
```

### Приклад 3: калькулятор безпечних SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Отримуємо вимоги
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Користувач хоче SL/TP 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Перевіряємо проти мінімуму
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Підлаштовано з {desired_pips} до {actual_points/10} pips (мінімум брокера)")

    # Обчислюємо SL/TP для ордера BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Вхід: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Розміщуємо ордер
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Ордер розміщено: {ticket}")
```

---

## Типові помилки

**Помилка 1: плутанина points і pips**
```python
# ERROR: min_level is in points, not pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Повертає 20 (points), а не 2 (pips)

# Встановлення SL на 20 pips замість 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # НЕПРАВИЛЬНО! Занадто далеко
```

**Рішення:** використовуйте points безпосередньо
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Правильно: min_level уже в points
sl = bid - (min_level * info.point)
```

**Помилка 2: не перевіряти на нуль**
```python
# Припущення, що мінімум завжди існує
min_level = await sugar.get_min_stop_level("EURUSD")

# Якщо повертає 0, мінімум не потрібен
# Ваша логіка перевірки може дати збій
if desired_points < min_level:  # Завжди False, якщо min_level=0
    print("Занадто близько")
```

**Рішення:** перевіряйте на нуль явно
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Занадто близько, мінімум — {min_level} points")
```

**Помилка 3: використання ціни відкриття замість поточної ціни**
```python
# ERROR: Minimum is from CURRENT price, not open price
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Якщо поточна ціна змістилася, цей SL може порушити мінімум
```

**Рішення:** завжди використовуйте поточну ринкову ціну
```python
# Для позиції BUY (перевірка проти BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Для позиції SELL (перевірка проти ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Корисні поради

**Порада 1: допоміжна функція перевірки SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Перевіряє, що SL/TP відповідають вимозі мінімальної відстані."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Немає обмеження

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Перевіряємо SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL занадто близько: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Перевіряємо TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP занадто близько: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Використання
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Порада 2: автопідлаштування до мінімуму**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Гарантує, що SL/TP відповідають мінімальній вимозі."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Використовуємо більше з бажаного або мінімуму
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Підлаштовано з {desired_points} до {actual_points} points (мінімум брокера)")

    return actual_points

# Використання
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Порада 3: допоміжна функція конвертації points у ціну**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Обчислює ціни SL/TP, забезпечуючи мінімальну відстань."""
    # Отримуємо мінімум і підлаштовуємо
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Використання
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Вхід: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Дивіться також

- [get_symbol_info](get_symbol_info.md) - отримати параметри символу, зокрема значення point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - відкрити BUY зі SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - змінити SL/TP на позиції
