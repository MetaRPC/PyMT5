# Отримання властивості символу типу string

> **Запит:** отримати значення властивості типу string для символу.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_string(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoString` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати одне значення властивості типу string для символу (DESCRIPTION, CURRENCY_BASE, PATH тощо).
* **Навіщо це потрібно.** Отримати конкретні текстові властивості символу, як-от коди валют, описи та метадані.
* **Коли використовувати.** Використовуйте `symbol_params_many()` для кількох властивостей. Використовуйте цей метод для запитів однієї властивості.

---

## 🎯 Призначення

Використовуйте його для запиту конкретних рядкових властивостей символу:

* Отримати опис символу та відображувані імена
* Отримати коди валют (базова, прибутку, маржі)
* Перевірити шлях символу та категоризацію
* Отримати інформацію про біржу та ISIN
* Запитати формулу символу та метадані
* Перевірити інформацію про банк та країну

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_string - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр   | Тип                              | Опис                                           |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | Ім'я символу                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Властивість для отримання (DESCRIPTION, PATH тощо) |
| `deadline`    | `datetime` (optional)             | Крайній термін для виклику gRPC (дата й час UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції |

---

## ⬆️ Вихідні дані

| Поле    | Тип      | Тип Python  | Опис                               |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Рядкове значення властивості         |

**Повертане значення:** метод повертає об'єкт `SymbolInfoStringData` з полем `value`, що містить запитану властивість.

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** у коді Python використовуйте повний шлях enum з модуля market_info.

### `SymbolInfoStringProperty`

Визначено в `mt5-term-api-market-info.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Основа символу |
| `SYMBOL_CATEGORY` | 1 | Категорія символу |
| `SYMBOL_COUNTRY` | 2 | Країна символу |
| `SYMBOL_SECTOR_NAME` | 3 | Назва сектора |
| `SYMBOL_INDUSTRY_NAME` | 4 | Назва галузі |
| `SYMBOL_CURRENCY_BASE` | 5 | Базова валюта |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Валюта прибутку |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Валюта маржі |
| `SYMBOL_BANK` | 8 | Банк-постачальник |
| `SYMBOL_DESCRIPTION` | 9 | Опис символу |
| `SYMBOL_EXCHANGE` | 10 | Назва біржі |
| `SYMBOL_FORMULA` | 11 | Формула для власних символів |
| `SYMBOL_ISIN` | 12 | Код ISIN |
| `SYMBOL_PAGE` | 13 | URL вебсторінки |
| `SYMBOL_PATH` | 14 | Шлях символу в дереві символів |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати опис символу
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Опис: {desc.value}")

# Отримати валютну пару
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Пара: {base.value}/{profit.value}")
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Доступ до значення:** повернутий об'єкт `SymbolInfoStringData` має поле `.value`, що містить рядок.
* **Властивості валют:** CURRENCY_BASE, CURRENCY_PROFIT та CURRENCY_MARGIN необхідні для розрахунків маржі та прибутку.
* **Формат шляху:** SYMBOL_PATH використовує зворотні слеші як розділювачі (напр., "Forex\\Majors\\EURUSD").
* **Порожні значення:** деякі властивості можуть повертати порожні рядки, якщо брокер їх не встановив.
* **Коди ISIN:** доступні лише для цінних паперів, як-от акції та облігації.

---

## 🔗 Приклади використання

### 1) Отримати опис символу

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати опис символу
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Опис: {result.value}")  # Вивід: Опис: Euro vs US Dollar
```

### 2) Отримати трійку валют (базова, прибутку, маржі)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати всі три коди валют
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Валюти XAUUSD:")
print(f"  Базова: {base.value}")      # XAU (золото)
print(f"  Прибуток: {profit.value}")  # USD
print(f"  Маржа: {margin.value}")  # USD
```

### 3) Отримати шлях символу та розібрати ієрархію

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Розібрати ієрархію шляху
path = result.value
folders = path.split("\\")

print(f"Шлях символу: {path}")
print(f"Ієрархія: {' > '.join(folders)}")
# Вивід: Ієрархія: Forex > Majors > EURUSD
```

### 4) Отримати код ISIN для акцій

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN AAPL: {result.value}")
else:
    print("ISIN недоступний")
```

### 5) Отримати назву біржі

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Біржа: {result.value}")
```

### 6) Показати метадані символу

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Показати повні рядкові метадані символу"""

    # Отримати опис
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Отримати шлях
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Отримати валюти
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Метадані символу: {symbol}")
    print(f"  Опис: {desc.value}")
    print(f"  Шлях: {path.value}")
    print(f"  Базова валюта: {base_curr.value}")
    print(f"  Валюта прибутку: {profit_curr.value}")

# Використання
await display_symbol_metadata(account, "EURUSD")
```

### 7) Отримати символ з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Опис: {result.value}")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

---

## 📚 Дивіться також

* [symbol_info_double](./symbol_info_double.md) - Отримати властивості типу double
* [symbol_info_integer](./symbol_info_integer.md) - Отримати властивості типу integer
* [symbol_params_many](./symbol_params_many.md) - Отримати всі параметри символу одразу
