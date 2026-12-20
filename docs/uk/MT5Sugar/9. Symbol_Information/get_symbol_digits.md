# Отримання digits символу (`get_symbol_digits`)

> **Метод Sugar:** повертає кількість десяткових знаків у ціні символу.

**Інформація про API:**

* **Метод:** `sugar.get_symbol_digits(symbol)`
* **Повертає:** кількість знаків після десяткової коми (ціле число)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Кількість десяткових знаків (наприклад, 5 для EURUSD, 3 для USDJPY, 2 для XAUUSD) |

---

## 🏛️ Основне

**Що робить:**

- Отримує десяткову точність для цін символу
- Необхідне для форматування цін
- Використовується в обчисленнях цін
- Значення, специфічне для брокера

**Ключова поведінка:**

- Основні forex-пари зазвичай мають 5 digits (EURUSD: 1.08432)
- Пари JPY зазвичай мають 3 digits (USDJPY: 149.385)
- Метали зазвичай мають 2 digits (XAUUSD: 2043.50)
- Необхідне для коректного відображення ціни
- Використовується в обчисленнях округлення

---

## ⚡ Під капотом

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_symbol_integer() з властивістю SYMBOL_DIGITS
2. Service передає виклик до Account.symbol_info_integer()
3. Account надсилає gRPC-запит із enum властивості
4. Термінал отримує значення digits для символу
5. Повертає ціле число (кількість десяткових знаків)

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Коли використовувати

**Використовуйте `get_symbol_digits()`, коли:**

- Форматуєте ціни для відображення
- Округлюєте ціни до коректної точності
- Обчислюєте різниці цін
- Журналюєте значення цін
- Будуєте перевірку введення цін

**Не використовуйте, коли:**

- Уже маєте SymbolInfo (використовуйте info.digits)
- Жорстко задані символи з відомими digits
- Не потрібне точне форматування
- Працюєте з обсягами (не цінами)

---

## 🔗 Приклади

### Приклад 1: коректне форматування цін

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Отримуємо digits
        digits = await sugar.get_symbol_digits(symbol)

        # Отримуємо поточну ціну
        bid = await sugar.get_bid(symbol)

        # Форматуємо з коректною точністю
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Вивід:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Приклад 2: округлення ціни до коректної точності

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Користувач обчислює довільну ціну
    calculated_price = 1.084567890123  # Забагато десяткових знаків

    # Отримуємо коректну точність
    digits = await sugar.get_symbol_digits(symbol)

    # Округлюємо до коректної точності
    valid_price = round(calculated_price, digits)

    print(f"Обчислено: {calculated_price}")
    print(f"Округлено ({digits} digits): {valid_price:.{digits}f}")

    # Тепер безпечно використовувати в ордері
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Вивід:
# Обчислено: 1.084567890123
# Округлено (5 digits): 1.08457
```

### Приклад 3: обчислення значення pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Отримуємо дві ціни
    price1 = 1.08432
    price2 = 1.08567

    # Отримуємо digits для визначення розміру pip
    digits = await sugar.get_symbol_digits(symbol)

    # Обчислюємо різницю
    diff = abs(price2 - price1)

    # Конвертуємо в pips на основі digits
    if digits == 5 or digits == 3:
        # 5-значне ціноутворення: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-значне ціноутворення: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Ціна 1: {price1:.{digits}f}")
    print(f"Ціна 2: {price2:.{digits}f}")
    print(f"Різниця: {pips:.1f} pips")

# Вивід:
# EURUSD (5 digits):
# Ціна 1: 1.08432
# Ціна 2: 1.08567
# Різниця: 13.5 pips
```

---

## Типові помилки

**Помилка 1: жорстке задання digits**
```python
# ERROR: Digits can vary by broker
price = 1.08432
formatted = f"{price:.5f}"  # Припускає 5 digits

# Працює для деяких брокерів, не вдається для інших
```

**Рішення:** завжди отримуйте динамічно
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Помилка 2: плутанина digits із point**
```python
# ERROR: digits != point value
digits = await sugar.get_symbol_digits("EURUSD")  # Повертає 5

# Це НЕ те саме, що point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Рішення:** використовуйте SymbolInfo для point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Помилка 3: використання неправильного десяткового роздільника**
```python
# Локаль системи може використовувати кому
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # У деяких локалях може вивести "1,08432"

# MT5 очікує крапку, а не кому
```

**Рішення:** примусово використовуйте крапку як роздільник
```python
# Завжди використовуйте крапку для MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Або використовуйте явне форматування
formatted = "{:.{}f}".format(price, digits)
```

---

## Корисні поради

**Порада 1: допоміжна функція форматування ціни**
```python
async def format_price(sugar, symbol, price):
    """Форматує ціну з коректною точністю для символу."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Використання
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Порада 2: валідатор ціни**
```python
async def validate_price_precision(sugar, symbol, price):
    """Перевіряє, чи має ціна коректну точність."""
    digits = await sugar.get_symbol_digits(symbol)

    # Округлюємо до коректної точності
    rounded = round(price, digits)

    # Перевіряємо, чи змінилося
    if rounded != price:
        print(f"Попередження: ціну {price} округлено до {rounded:.{digits}f}")
        return rounded

    return price

# Використання
price = 1.084567890  # Забагато десяткових знаків
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Порада 3: таблиця цін для кількох символів**
```python
async def price_table(sugar, symbols):
    """Відображає форматовані ціни для кількох символів."""
    print(f"{'Символ':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Використання
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Вивід:
# Символ     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Дивіться також

- [get_symbol_info](get_symbol_info.md) - отримати повну інформацію про символ (включає digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - отримати поточну ціну BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - отримати поточну ціну ASK
