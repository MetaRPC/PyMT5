# Отримання властивості символу типу double

> **Запит:** отримати значення властивості типу double для символу.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_double(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoDouble` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати одне значення властивості типу double для символу (BID, ASK, VOLUME тощо).
* **Навіщо це потрібно.** Отримати конкретні числові властивості символу без завантаження всіх даних символу.
* **Коли використовувати.** Використовуйте `symbol_params_many()` для кількох властивостей. Використовуйте цей метод для запитів однієї властивості.

---

## 🎯 Призначення

Використовуйте його для запиту конкретних властивостей символу типу double:

* Отримати поточні ціни BID/ASK
* Перевірити торгові обсяги
* Отримати вимоги до маржі
* Отримати ставки swap
* Запитати значення tick та розміри контрактів
* Відстежувати ціни та ліміти сесії

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_double - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр   | Тип                             | Опис                                 |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | Ім'я символу                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Властивість для отримання (BID, ASK тощо) |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

---

## ⬆️ Вихідні дані - `SymbolInfoDoubleData`

| Поле    | Тип      | Тип Python  | Опис                                 |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Значення запитаної властивості        |

**Повертане значення:** метод повертає об'єкт `SymbolInfoDoubleData`. Отримайте числове значення через атрибут `.value`.

## 🧱 Пов'язані enum (з proto)

> **Примітка:** у коді Python використовуйте повний шлях enum з модуля market_info.

### `SymbolInfoDoubleProperty`

Визначено в `mt5-term-api-market-info.proto`.

### Властивості цін

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Поточна ціна Bid |
| `SYMBOL_BIDHIGH` | 1 | Максимальний Bid за день |
| `SYMBOL_BIDLOW` | 2 | Мінімальний Bid за день |
| `SYMBOL_ASK` | 3 | Поточна ціна Ask |
| `SYMBOL_ASKHIGH` | 4 | Максимальний Ask за день |
| `SYMBOL_ASKLOW` | 5 | Мінімальний Ask за день |
| `SYMBOL_LAST` | 6 | Ціна останньої угоди |
| `SYMBOL_LASTHIGH` | 7 | Максимальний Last за день |
| `SYMBOL_LASTLOW` | 8 | Мінімальний Last за день |

### Властивості обсягу

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Реальний обсяг за день |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Максимальний реальний обсяг за день |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Мінімальний реальний обсяг за день |
| `SYMBOL_VOLUME_MIN` | 22 | Мінімальний обсяг для угоди |
| `SYMBOL_VOLUME_MAX` | 23 | Максимальний обсяг для угоди |
| `SYMBOL_VOLUME_STEP` | 24 | Мінімальний крок зміни обсягу |
| `SYMBOL_VOLUME_LIMIT` | 25 | Максимальний дозволений сукупний обсяг |

### Торгові властивості

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Значення point символу |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Розрахована ціна tick для позиції |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Розрахована ціна tick для прибутку |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Розрахована ціна tick для збитку |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Мінімальна зміна ціни |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Розмір торгового контракту |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Нарахований відсоток |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Номінальна вартість |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Коефіцієнт ліквідності |

### Ставки swap

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Значення swap для long |
| `SYMBOL_SWAP_SHORT` | 27 | Значення swap для short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Значення swap для неділі |
| `SYMBOL_SWAP_MONDAY` | 29 | Значення swap для понеділка |
| `SYMBOL_SWAP_TUESDAY` | 30 | Значення swap для вівторка |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Значення swap для середи |
| `SYMBOL_SWAP_THURSDAY` | 32 | Значення swap для четверга |
| `SYMBOL_SWAP_FRIDAY` | 33 | Значення swap для п'ятниці |
| `SYMBOL_SWAP_SATURDAY` | 34 | Значення swap для суботи |

### Вимоги до маржі

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Початкова маржа |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Підтримувальна маржа |
| `SYMBOL_MARGIN_HEDGED` | 48 | Хеджована маржа |

### Властивості сесії

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Сумарний обсяг поточної сесії |
| `SYMBOL_SESSION_TURNOVER` | 38 | Сумарний оборот поточної сесії |
| `SYMBOL_SESSION_INTEREST` | 39 | Сумарний відкритий інтерес |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Поточний обсяг ордерів buy |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Поточний обсяг ордерів sell |
| `SYMBOL_SESSION_OPEN` | 42 | Ціна відкриття поточної сесії |
| `SYMBOL_SESSION_CLOSE` | 43 | Ціна закриття поточної сесії |
| `SYMBOL_SESSION_AW` | 44 | Середньозважена ціна |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Розрахункова ціна поточної сесії |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Мінімальна ціна поточної сесії |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Максимальна ціна поточної сесії |

### Аналітика цін та опціони

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Ціна страйку опціону |
| `SYMBOL_PRICE_CHANGE` | 49 | Зміна ціни у % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Волатильність ціни у % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Теоретична ціна опціону |
| `SYMBOL_PRICE_DELTA` | 52 | Delta опціону/варанту |
| `SYMBOL_PRICE_THETA` | 53 | Theta опціону/варанту |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma опціону/варанту |
| `SYMBOL_PRICE_VEGA` | 55 | Vega опціону/варанту |
| `SYMBOL_PRICE_RHO` | 56 | Rho опціону/варанту |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega опціону/варанту |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Чутливість опціону/варанту |
| `SYMBOL_COUNT` | 59 | Загальна кількість властивостей |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Доступ до констант цін
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Використати у виклику методу
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Доступність властивостей:** не всі властивості доступні для всіх символів. Перевіряйте документацію брокера щодо властивостей конкретного символу.
* **Значення tick:** використовуйте властивості `SYMBOL_TRADE_TICK_VALUE` для точних розрахунків прибутку/збитку.
* **Ліміти обсягу:** завжди перевіряйте `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` та `SYMBOL_VOLUME_STEP` перед розміщенням ордерів.

---

## 🔗 Приклади використання

### 1) Отримати ціни BID та ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати ціну BID (короткий формат - рекомендовано)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Отримати ціну ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Обчислити spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Отримати ліміти обсягу для торгівлі

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Отримати обмеження обсягу для символу"""

    # Отримати мінімальний обсяг
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Отримати максимальний обсяг
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Отримати крок обсягу
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Обмеження обсягу для {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Використання:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Отримати ставки swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Отримати ставки swap для long і short"""

    # Отримати swap для long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Отримати swap для short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap для {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Використання:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Отримати tick size та розмір контракту

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Отримати tick size і розмір контракту для точних розрахунків"""

    # Отримати tick size (мінімальна зміна ціни)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Отримати розмір контракту
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Отримати значення point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Торгові характеристики для {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Розмір контракту: {contract_size_data.value}")
    print(f"  Значення point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Використання:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Перевірити, чи ціна в межах лімітів сесії

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Перевірити, чи ціна в межах лімітів поточної сесії"""

    # Отримати цінові ліміти сесії
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Ціна {price} у межах лімітів [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Ціна {price} поза межами лімітів [{min_price}, {max_price}]")
        return False

# Використання:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Поширені шаблони

### Перевірити обсяг перед ордером

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Перевірити, що обсяг відповідає вимогам символу"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Перевірити діапазон
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Обсяг {volume} поза діапазоном [{min_vol}, {max_vol}]")
        return False

    # Перевірити крок
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Обсяг {volume} не відповідає кроку {step}")
        return False

    return True
```

### Отримати поточну ринкову ціну

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Отримати поточну ринкову ціну для buy або sell"""

    if side.upper() == "BUY":
        # Для ордерів buy використовуйте ціну ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Для ордерів sell використовуйте ціну BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Дивіться також

* [symbol_info_integer](./symbol_info_integer.md) - Отримати властивості типу integer
* [symbol_info_string](./symbol_info_string.md) - Отримати властивості типу string
* [symbol_params_many](./symbol_params_many.md) - Отримати всі параметри символу одразу
