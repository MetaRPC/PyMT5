# Чи доступний символ (`is_symbol_available`)

> **Метод Sugar:** перевіряє, чи існує і чи доступний торговий символ.

**Інформація про API:**

* **Метод:** `sugar.is_symbol_available(symbol)`
* **Повертає:** булеве значення, що вказує, чи існує символ
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ для перевірки (наприклад, "EURUSD") |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо символ існує і доступний, інакше `False` |

---

## 🏛️ Основне

**Що робить:**

- Перевіряє, чи існує символ у брокера
- Підтверджує, що символ зараз доступний
- Швидка перевірка перед торгівлею
- Повертає булеве значення (True/False)

**Ключова поведінка:**

- Повертає False, якщо символ не існує
- Повертає False, якщо символ вимкнено
- Ім'я символу чутливе до регістру
- Швидкий одиночний запит (не пакетний)
- НЕ перевіряє, чи символ торговий (лише чи існує)

---

## ⚡ Під капотом

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**Ланцюжок викликів:**

1. Sugar викликає Service.symbol_exist() з іменем символу
2. Service передає виклик до Account.symbol_exist()
3. Account надсилає gRPC-запит до термінала
4. Термінал перевіряє, чи існує символ
5. Повертає кортеж (exists: bool, unknown)
6. Sugar витягує та повертає булеве exists

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Коли використовувати

**Використовуйте `is_symbol_available()`, коли:**

- Перевіряєте введення користувача перед торгівлею
- Перевіряєте існування символу перед отриманням інформації
- Запобігаєте помилкам у торгових циклах
- Перевіряєте символ у конфігурації
- Будуєте безпечні торгові застосунки

**Не використовуйте, коли:**

- Уже знаєте, що символ існує (пропустіть перевірку)
- Потрібна повна інформація про символ (використовуйте `get_symbol_info()`)
- Перелічуєте всі символи (використовуйте `get_all_symbols()`)
- Символ жорстко заданий і відомо, що він дійсний

---

## 🔗 Приклади

### Приклад 1: перевірка символу перед торгівлею

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # Перевіряємо, чи існує символ
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} доступний")

        # Безпечно торгувати
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ордер розміщено: {ticket}")
    else:
        print(f"{symbol} недоступний у цього брокера")

# Вивід:
# EURUSD доступний
# Ордер розміщено: 123456789
```

### Приклад 2: перевірка введення користувача

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Користувач надає символ
    user_symbol = input("Введіть символ: ").upper()

    # Перевіряємо
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Помилка: '{user_symbol}' недоступний")
        print("Будь ласка, перевірте ім'я символу та спробуйте знову")
        return

    # Продовжуємо з дійсним символом
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Приклад взаємодії:
# Введіть символ: FAKEUSD
# Помилка: 'FAKEUSD' недоступний
# Будь ласка, перевірте ім'я символу та спробуйте знову
```

### Приклад 3: перевірка списку символів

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

    # Список спостереження користувача
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Перевіряємо всі символи
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Дійсні символи ({len(valid_symbols)}): {valid_symbols}")
    print(f"Недійсні символи ({len(invalid_symbols)}): {invalid_symbols}")

# Вивід:
# Дійсні символи (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Недійсні символи (1): ['FAKEUSD']
```

---

## Типові помилки

**Помилка 1: чутливість до регістру**
```python
# ERROR: Symbol case matters
exists = await sugar.is_symbol_available("eurusd")
# Повертає False, якщо брокер використовує "EURUSD"
```

**Рішення:** завжди використовуйте верхній регістр
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Помилка 2: припущення, що доступний означає торговий**
```python
# Символ існує, але може бути недоступним для торгівлі зараз
if await sugar.is_symbol_available("EURUSD"):
    # Символ існує, але може бути:
    # - Ринок закрито
    # - Торгівлю вимкнено
    # - Недостатня маржа
    await sugar.buy_market("EURUSD", volume=0.1)  # Усе одно може не вдатися
```

**Рішення:** обробляйте торгові помилки окремо
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Торгівля не вдалася: {e}")
```

**Помилка 3: перевірка перед кожною операцією**
```python
# Надлишкові перевірки
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Уже перевіряє

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Також перевіряє
```

**Рішення:** перевіряйте один раз, потім продовжуйте
```python
# Одна перевірка
if await sugar.is_symbol_available("EURUSD"):
    # Усі наступні виклики спрацюють
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Корисні поради

**Порада 1: перевірка із запасним варіантом**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Пробує основний символ, переходить до запасного за недоступності."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} недоступний, використовуємо {fallback}")
        return fallback
    else:
        raise ValueError(f"Недоступні ні {primary}, ні {fallback}")

# Використання
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Порада 2: допоміжна функція пакетної перевірки**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Ефективно перевіряє кілька символів."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Використання
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Дійсні: {valid}")
print(f"Недійсні: {invalid}")
```

**Порада 3: безпечне отримання символу**
```python
async def get_symbol_info_safe(symbol: str):
    """Отримує інформацію про символ із перевіркою існування."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Символ '{symbol}' недоступний")

    return await sugar.get_symbol_info(symbol)

# Використання
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Отримано інформацію: {info.name}")
except ValueError as e:
    print(f"Помилка: {e}")
```

---

## 📚 Дивіться також

- [get_symbol_info](get_symbol_info.md) - отримати повну інформацію про символ
- [get_all_symbols](get_all_symbols.md) - перелічити всі доступні символи
- [get_symbol_digits](get_symbol_digits.md) - отримати кількість десяткових знаків
