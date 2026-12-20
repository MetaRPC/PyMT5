# Отримання інформації про символ (`get_symbol_info`)

> **Метод Sugar:** повертає повні торгові параметри символу.

**Інформація про API:**

* **Метод:** `sugar.get_symbol_info(symbol)`
* **Повертає:** dataclass `SymbolInfo` з торговими параметрами
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ (наприклад, "EURUSD") |

---

## Значення, що повертається

dataclass `SymbolInfo` з такими полями:

| Поле | Тип | Опис |
|-------|------|-------------|
| `name` | `str` | Ім'я символу |
| `bid` | `float` | Поточна ціна BID |
| `ask` | `float` | Поточна ціна ASK |
| `spread` | `int` | Поточний spread у points |
| `digits` | `int` | Десяткові знаки в ціні |
| `point` | `float` | Мінімальна зміна ціни (0.00001 для EURUSD) |
| `volume_min` | `float` | Мінімальний обсяг у lots |
| `volume_max` | `float` | Максимальний обсяг у lots |
| `volume_step` | `float` | Крок обсягу (наприклад, 0.01) |
| `contract_size` | `float` | Розмір контракту (100 000 для стандартного forex) |

**Викликає винятки:**

- `ValueError`, якщо символ не знайдено

---

## 🏛️ Основне

**Що робить:**

- Отримує повні параметри символу одним викликом
- Повертає структурований об'єкт SymbolInfo
- Ефективніше, ніж кілька окремих викликів
- Включає поточні ціни та торгові обмеження

**Ключова поведінка:**

- Викликає ValueError, якщо символ не існує
- Повертає поточні ціни (bid/ask)
- Включає обмеження обсягу для перевірки
- Розмір контракту для обчислень маржі/pip

---

## ⚡ Під капотом

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_symbol_params_many() з фільтром символу
2. Service передає виклик до Account.symbol_params_many()
3. Account надсилає gRPC-запит до термінала
4. Sugar витягує 10 ключових полів із SymbolParams
5. Повертає dataclass SymbolInfo

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Коли використовувати

**Використовуйте `get_symbol_info()`, коли:**

- Потрібно кілька параметрів символу
- Перевіряєте обсяг перед торгівлею
- Обчислюєте значення pip
- Форматуєте ціни з коректними digits
- Перевіряєте торгові обмеження

**Не використовуйте, коли:**

- Потрібна лише поточна ціна (використовуйте `get_bid()`/`get_ask()`)
- Потрібен лише один параметр (використовуйте специфічні методи)
- Потрібні всі символи (використовуйте `get_all_symbols()`)

---

## 🔗 Приклади

### Приклад 1: базова інформація про символ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо інформацію про EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Символ: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Ліміти обсягу: {info.volume_min} - {info.volume_max}")
    print(f"Крок обсягу: {info.volume_step}")
    print(f"Розмір контракту: {info.contract_size}")

# Вивід:
# Символ: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Ліміти обсягу: 0.01 - 100.0
# Крок обсягу: 0.01
# Розмір контракту: 100000.0
```

### Приклад 2: перевірка обсягу

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Отримуємо інформацію про символ
    info = await sugar.get_symbol_info(symbol)

    # Перевіряємо обсяг
    if desired_volume < info.volume_min:
        print(f"Обсяг занадто малий (мінімум: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Обсяг занадто великий (максимум: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Округлюємо до найближчого кроку
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Обсяг підлаштовано: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Тепер безпечно торгувати
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Приклад 3: обчислення значення pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Обчислюємо значення pip для 1 lot
    # Для forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} значення pip (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Розмір контракту: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Для 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} за pip")

# Вивід:
# EURUSD значення pip (1 lot):
#   Point: 1e-05
#   Розмір контракту: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 за pip
```

---

## Типові помилки

**Помилка 1: необроблений ValueError**
```python
# ERROR: Symbol doesn't exist
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Рішення:** обгортайте в try-except або перевіряйте спочатку
```python
# Спочатку перевіряємо, чи існує
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Помилка 2: використання застарілих цін**
```python
# Ціни в SymbolInfo є знімком
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid і info.ask тепер застарілі на 60 секунд!
```

**Рішення:** оновлюйте інформацію або використовуйте get_bid()/get_ask()
```python
# Для поточної ціни використовуйте спеціальні методи
current_bid = await sugar.get_bid("EURUSD")

# Або оновіть інформацію про символ
info = await sugar.get_symbol_info("EURUSD")
```

**Помилка 3: плутанина point і pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = мінімальна зміна ціни (0.00001)
# Pip = 10 points (0.0001)

# Обчислюємо pips із points
spread_pips = info.spread / 10  # Конвертуємо points у pips
```

---

## Корисні поради

**Порада 1: коректно форматуйте ціни**
```python
info = await sugar.get_symbol_info("EURUSD")

# Використовуємо digits для форматування
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Ціна: {formatted}")  # 1.08432 (5 десяткових знаків)
```

**Порада 2: перевіряйте та підлаштовуйте обсяг**
```python
def adjust_volume(desired, info):
    """Підлаштовує обсяг до обмежень символу."""
    # Обмежуємо до min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Округлюємо до кроку
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Порада 3: кешуйте інформацію про символ**
```python
# Кешуємо часто використовувані символи
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Отримує інформацію про символ із кешуванням."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Використовуємо кешовану інформацію
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Дивіться також

- [get_all_symbols](get_all_symbols.md) - перелічити всі доступні символи
- [is_symbol_available](is_symbol_available.md) - перевірити, чи існує символ
- [get_symbol_digits](get_symbol_digits.md) - отримати лише десяткові знаки
- [get_min_stop_level](get_min_stop_level.md) - отримати мінімальну відстань SL/TP
