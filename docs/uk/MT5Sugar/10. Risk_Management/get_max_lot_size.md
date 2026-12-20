# Отримання максимального розміру lot (`get_max_lot_size`)

> **Метод Sugar:** повертає максимальний дозволений розмір позиції для торгового символу.

**Інформація про API:**

* **Метод:** `sugar.get_max_lot_size(symbol)`
* **Повертає:** максимальний обсяг у lots (float)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Максимальний обсяг у lots (наприклад, 100.0 для більшості forex-пар) |

---

## 🏛️ Основне

**Що робить:**

- Отримує максимальний дозволений брокером розмір lot
- Обмеження, специфічне для символу
- Необхідне для перевірки обсягу
- Частина торгових параметрів символу

**Ключова поведінка:**

- Повертає визначений брокером максимум
- Зазвичай 100.0 lots для основних forex-пар
- Може відрізнятися за типом символу
- Перевищення цього ліміту спричиняє відхилення ордера
- Те саме, що SymbolInfo.volume_max

---

## ⚡ Під капотом

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_symbol_double() з властивістю SYMBOL_VOLUME_MAX
2. Service передає виклик до Account.symbol_info_double()
3. Account надсилає gRPC-запит із enum властивості
4. Термінал отримує максимальний обсяг для символу
5. Повертає значення float (максимум lots)

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Коли використовувати

**Використовуйте `get_max_lot_size()`, коли:**

- Перевіряєте великі розміри позицій
- Будуєте валідатори розміру позиції
- Перевіряєте торгові ліміти
- Обмежуєте обчислені обсяги
- Будуєте системи керування ризиком

**Не використовуйте, коли:**

- Уже маєте SymbolInfo (використовуйте info.volume_max)
- Торгуєте малими позиціями (навряд чи досягнете ліміту)
- Максимум жорстко заданий і відомий
- Не перевіряєте обсяги

---

## 🔗 Приклади

### Приклад 1: перевірка максимального розміру lot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Максимальні розміри lot:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Вивід:
# Максимальні розміри lot:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Приклад 2: перевірка обсягу перед торгівлею

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Занадто великий

    # Отримуємо максимум
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lots перевищує максимум {max_volume}")
        print(f"Зменшуємо до максимуму: {max_volume}")
        desired_volume = max_volume

    # Тепер безпечно торгувати
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Ордер розміщено: {ticket} ({desired_volume} lots)")

# Вивід:
# ERROR: 150.0 lots перевищує максимум 100.0
# Зменшуємо до максимуму: 100.0
# Ордер розміщено: 123456789 (100.0 lots)
```

### Приклад 3: обмеження обчисленого обсягу

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Обчислюємо розмір позиції на основі ризику
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Високий ризик
        sl_pips=10  # Тісний SL
    )

    print(f"Обчислений обсяг: {calculated_volume} lots")

    # Отримуємо ліміти
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Обмежуємо до діапазону
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Обсяг обмежено до: {final_volume} lots")

    # Торгуємо з безпечним обсягом
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Ордер розміщено: {ticket}")

# Вивід:
# Обчислений обсяг: 200.0 lots
# Обсяг обмежено до: 100.0 lots
# Ордер розміщено: 123456789
```

---

## Типові помилки

**Помилка 1: припущення однакового максимуму для всіх символів**
```python
# ERROR: Maximum varies by symbol
max_forex = 100.0  # Жорстко задано для forex

# Крипто може мати інший максимум
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Може не вдатися
```

**Рішення:** завжди отримуйте динамічно
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Помилка 2: не перевіряти також мінімум**
```python
# Перевіряємо лише максимум
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Але мінімум може бути 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Не вдається
```

**Рішення:** перевіряйте і мінімум, і максимум
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Помилка 3: перевищення через малу похибку округлення**
```python
# Обчислення може трохи перевищити через плаваючу кому
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Суворе порівняння не проходить
if calculated > max_vol:
    # Зайве округлення вниз
```

**Рішення:** спочатку округлюйте до кроку обсягу
```python
info = await sugar.get_symbol_info("EURUSD")

# Округлюємо до кроку
volume = round(calculated / info.volume_step) * info.volume_step

# Потім обмежуємо
volume = min(volume, info.volume_max)
```

---

## Корисні поради

**Порада 1: допоміжна функція перевірки обсягу**
```python
async def validate_volume(sugar, symbol, volume):
    """Перевіряє та підлаштовує обсяг до обмежень."""
    info = await sugar.get_symbol_info(symbol)

    # Округлюємо до кроку
    volume = round(volume / info.volume_step) * info.volume_step

    # Обмежуємо до діапазону
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Використання
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Підлаштовано з {desired} до {safe_volume}")
```

**Порада 2: отримайте всі обмеження обсягу**
```python
async def get_volume_constraints(sugar, symbol):
    """Отримує всі обмеження, пов'язані з обсягом."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Використання
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Діапазон обсягу: {constraints['range']}")
print(f"Крок: {constraints['step']}")
print(f"Можливі значення: {constraints['step_count']}")

# Вивід:
# Діапазон обсягу: 0.01 - 100.0
# Крок: 0.01
# Можливі значення: 9991
```

**Порада 3: безпечний калькулятор обсягу**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Обчислює обсяг, забезпечуючи всі обмеження."""
    info = await sugar.get_symbol_info(symbol)

    # Округлюємо до кроку
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Обмежуємо до діапазону
    if volume < info.volume_min:
        print(f"Обсяг {desired_volume} нижче мінімуму {info.volume_min}, використовуємо мінімум")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Обсяг {desired_volume} вище максимуму {info.volume_max}, використовуємо максимум")
        volume = info.volume_max

    # Остаточна перевірка
    if volume != desired_volume:
        print(f"Підлаштований обсяг: {desired_volume} → {volume}")

    return volume

# Використання
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Вивід: Обсяг 150.0 вище максимуму 100.0, використовуємо максимум
# Вивід: Підлаштований обсяг: 150.0 → 100.0
```

---

## 📚 Дивіться також

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - отримати повну інформацію про символ (включає volume_max)
- [calculate_position_size](calculate_position_size.md) - обчислити розмір позиції з ризиком
- [can_open_position](can_open_position.md) - перевірити, чи можна відкрити позицію
