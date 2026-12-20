# Отримання властивості символу типу integer

> **Запит:** отримати значення властивості типу integer для символу.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_integer(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoInteger` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати одне значення властивості типу integer для символу (DIGITS, SPREAD, TRADE_MODE тощо).
* **Навіщо це потрібно.** Отримати конкретні цілочисельні властивості символу без завантаження всіх даних символу.
* **Коли використовувати.** Використовуйте `symbol_params_many()` для кількох властивостей. Використовуйте цей метод для запитів однієї властивості.

---

## 🎯 Призначення

Використовуйте його для запиту конкретних цілочисельних властивостей символу:

* Отримати знаки символу (десяткові розряди)
* Перевірити поточний spread у points
* Запитати торгові режими та режими виконання
* Отримати часові мітки (час початку, закінчення терміну)
* Перевірити параметри обсягу
* Отримати рівні stops та freeze
* Запитати налаштування перенесення swap
* Відстежувати режими ордерів та заповнення

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_integer - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр   | Тип                               | Опис                                      |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | Ім'я символу                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Властивість для отримання (DIGITS, SPREAD тощо) |
| `deadline`    | `datetime` (optional)             | Крайній термін для виклику gRPC (дата й час UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції |

---

## ⬆️ Вихідні дані

| Поле    | Тип     | Тип Python  | Опис                               |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Ціле значення властивості           |

**Повертане значення:** метод повертає об'єкт `SymbolInfoIntegerData` з полем `value`, що містить запитану властивість.

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** у коді Python використовуйте повний шлях enum з модуля market_info.

### `SymbolInfoIntegerProperty`

Визначено в `mt5-term-api-market-info.proto`.

### Статус та відображення символу

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Прапорець існування символу |
| `SYMBOL_SELECT` | 7 | Символ вибрано в MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Символ видимий у MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Затримка підписки |
| `SYMBOL_CUSTOM` | 3 | Прапорець власного символу |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Колір фону |
| `SYMBOL_CHART_MODE` | 5 | Режим графіка |

### Класифікація

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Сектор |
| `SYMBOL_INDUSTRY` | 2 | Галузь |

### Час та точність

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Час останнього котирування |
| `SYMBOL_TIME_MSC` | 16 | Час останнього котирування в мілісекундах |
| `SYMBOL_DIGITS` | 17 | Кількість знаків після коми |
| `SYMBOL_START_TIME` | 23 | Час початку символу |
| `SYMBOL_EXPIRATION_TIME` | 24 | Час закінчення терміну символу |

### Spread та обсяг

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Значення spread у points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Прапорець плаваючого spread |
| `SYMBOL_VOLUME` | 12 | Обсяг останньої угоди |
| `SYMBOL_VOLUMEHIGH` | 13 | Максимальний обсяг за день |
| `SYMBOL_VOLUMELOW` | 14 | Мінімальний обсяг за день |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Максимальна кількість запитів, що показуються в DOM |

### Дані сесії

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Кількість угод у поточній сесії |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Кількість ордерів buy |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Кількість ордерів sell |

### Торгові властивості

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Режим розрахунку ціни контракту |
| `SYMBOL_TRADE_MODE` | 22 | Дозволений торговий режим для символу |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Мінімальна відстань stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Відстань для заморожування торгових операцій |
| `SYMBOL_TRADE_EXEMODE` | 27 | Режим виконання угод |

### Режими ордерів та закінчення терміну

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Прапорці дозволених режимів закінчення терміну |
| `SYMBOL_FILLING_MODE` | 32 | Прапорці дозволених режимів заповнення |
| `SYMBOL_ORDER_MODE` | 33 | Прапорці дозволених типів ордерів |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Закінчення терміну відкладених ордерів у режимі GTC |

### Swap та маржа

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Модель розрахунку swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | День тижня для нарахування swap за 3 дні |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Розрахунок хеджованої маржі з використанням більшого leg |

### Опціони

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Тип опціону |
| `SYMBOL_OPTION_RIGHT` | 36 | Право опціону (Call/Put) |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати знаки символу
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Знаки: {digits_data.value}")

# Перевірити spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Доступ до значення:** повернутий об'єкт `SymbolInfoIntegerData` має поле `.value`, що містить ціле число.
* **Торгові режими:** властивості режимів повертають цілочисельні прапорці — щодо значень прапорців звертайтеся до документації MT5.
* **Часові мітки:** властивості TIME та TIME_MSC повертають часові мітки Unix (секунди або мілісекунди).
* **Одиниці spread:** SYMBOL_SPREAD повертає spread у points, не в pips.
* **Булеві прапорці:** властивості на кшталт SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE повертають 0 або 1.

---

## 🔗 Приклади використання

### 1) Отримати знаки та spread символу

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати знаки (десяткові розряди)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Знаки: {result.value}")  # Вивід: Знаки: 5

# Отримати spread у points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Вивід: Spread: 10 points
```

### 2) Перевірити, чи вибрано символ у MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Символ у MarketWatch")
else:
    print("Символ НЕ у MarketWatch")
```

### 3) Отримати торговий режим

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Зіставити з назвами торгових режимів
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Торговий режим: {mode_name} (значення: {result.value})")
```

### 4) Отримати часову мітку останнього котирування

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Отримати часову мітку в секундах
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Перетворити на datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Час останнього котирування: {quote_time}")

# Або отримати часову мітку в мілісекундах
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Час останнього котирування (точність мс): {quote_time_msc}")
```

### 5) Перевірити рівень stops перед розміщенням ордера

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Мінімальний рівень stops: {stops_level} points")
print(f"SL/TP мають бути щонайменше на {stops_level} points від поточної ціни")
```

### 6) Отримати рівень freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Рівень заморожування: {freeze_level} points")
    print(f"Ордери не можна змінювати, коли ціна в межах {freeze_level} points")
else:
    print("Рівень заморожування не встановлено")
```

### 7) Перевірити дозволені типи ордерів

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE — це бітове поле
order_flags = result.value

# Перевірити конкретні типи ордерів (приклад значень прапорців)
if order_flags & 1:
    print("Ордери Market дозволені")
if order_flags & 2:
    print("Ордери Limit дозволені")
if order_flags & 4:
    print("Ордери Stop дозволені")
if order_flags & 8:
    print("Ордери Stop Limit дозволені")
```

---

## 📚 Дивіться також

* [symbol_info_double](./symbol_info_double.md) - Отримати властивості типу double
* [symbol_info_string](./symbol_info_string.md) - Отримати властивості типу string
* [symbol_params_many](./symbol_params_many.md) - Отримати всі параметри символу одразу
