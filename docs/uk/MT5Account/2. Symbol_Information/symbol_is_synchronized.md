# Перевірка синхронізації символу

> **Запит:** перевірити, чи синхронізовані дані символу із сервером.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_is_synchronized(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolIsSynchronized` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Перевірити, чи ринкові дані символу наразі синхронізовані із сервером брокера.
* **Навіщо це потрібно.** Переконатися, що символ має дійсні, актуальні дані, перш ніж запитувати ціни або розміщувати ордери.
* **Коли використовувати.** Після вибору символу, перед читанням даних tick або під час перевірки доступності символу.

---

## 🎯 Призначення

Використовуйте його для перевірки доступності даних символу:

* Перевірити статус синхронізації символу перед торгівлею
* Перевірити дані символу після виклику `symbol_select()`
* Переконатися, що дані tick актуальні та дійсні
* Діагностувати відсутні або застарілі ринкові дані
* Реалізувати логіку повторних спроб для вибору символу
* Перевірити з'єднання символу перед операціями

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_is_synchronized - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Повідомлення запиту:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Ім'я символу для перевірки                               |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)               |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

---

## ⬆️ Вихідні дані

| Поле           | Тип    | Тип Python  | Опис                                       |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True, якщо дані символу синхронізовані       |

**Повертане значення:** метод повертає об'єкт `SymbolIsSynchronizedData` з булевим полем `synchronized`.

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Доступ до значення:** повернутий об'єкт має поле `.synchronized` (не `.is_synchronized`).
* **Вибір символу:** якщо `synchronized` дорівнює `False`, викличте `symbol_select(symbol, True)`, щоб додати символ до Market Watch.
* **Затримка синхронізації:** після вибору символу синхронізація може тривати 1-2 секунди.
* **Логіка повторних спроб:** реалізуйте опитування із затримками під час очікування синхронізації.
* **Залежність від даних tick:** якщо не синхронізовано, `symbol_info_tick()` може повертати нульові або застарілі значення.
* **Не помилка:** повернення `False` — це нормальний стан, а не помилка.

---

## 🔗 Приклади використання

### 1) Перевірити, чи синхронізовано символ

```python

# Перевірити статус синхронізації
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Символ синхронізовано")
else:
    print("Символ НЕ синхронізовано")
```

### 2) Переконатися, що символ синхронізовано, перед отриманням tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Отримати дані tick лише якщо символ синхронізовано"""

    # Перевірити синхронізацію
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Символ {symbol} не синхронізовано, вибираємо...")

        # Вибрати символ
        await account.symbol_select(symbol, True)

        # Зачекати мить на синхронізацію
        import asyncio
        await asyncio.sleep(1)

        # Повторна перевірка
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Не вдалося синхронізувати {symbol}")

    # Тепер безпечно отримати tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Використання
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Чекати синхронізації з тайм-аутом

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Чекати синхронізації символу з тайм-аутом"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Перевірити поточний статус
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} синхронізовано")
            return True

        # Перевірити тайм-аут
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Тайм-аут очікування синхронізації {symbol}")
            return False

        # Зачекати перед наступною перевіркою
        await asyncio.sleep(check_interval)

# Використання
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Готово до торгівлі")
else:
    print("Символ недоступний")
```

### 4) Пакетна перевірка кількох символів

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Перевірити статус синхронізації для кількох символів"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Помилка перевірки {symbol}: {e}")
            results[symbol] = False

    # Показати результати
    print(f"{'Символ':<10} {'Статус':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Синхронізовано" if is_synced else "Не синхронізовано"
        print(f"{symbol:<10} {status:<15}")

    return results

# Використання
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Вибрати та чекати синхронізації

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Вибрати символ і чекати синхронізації"""

    # Спочатку перевірити, чи вже синхронізовано
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} вже синхронізовано")
        return True

    # Вибрати символ
    print(f"Вибір {symbol}...")
    await account.symbol_select(symbol, True)

    # Повтор з експоненційною затримкою
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} синхронізовано після {attempt + 1} спроб(и)")
            return True

        print(f"Спроба {attempt + 1}/{max_retries}: все ще очікування...")

    print(f"Не вдалося синхронізувати {symbol} після {max_retries} спроб")
    return False

# Використання
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Перевірити синхронізацію з параметром тайм-ауту

```python
from datetime import datetime, timedelta, timezone

# Встановити крайній термін для виклику
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Символ синхронізовано")
    else:
        print("Символу потрібна синхронізація")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

### 7) Перевірити перед торговою операцією

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Комплексна перевірка, що символ готовий до торгівлі.
    Повертає True лише якщо символ існує, вибраний і синхронізований.
    """

    # Крок 1: Перевірити, чи існує символ
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Символ {symbol} не існує")
        return False
    print(f"Символ існує")

    # Крок 2: Перевірити, чи вибрано
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Символ не вибрано, додаємо до Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Крок 3: Перевірити синхронізацію
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Очікування синхронізації...")

        # Чекати до 5 секунд
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Символ {symbol} не вдалося синхронізувати")
            return False

    print(f"Символ {symbol} готовий до торгівлі")
    return True

# Використання
if await validate_symbol_ready(account, "EURUSD"):
    # Безпечно розміщувати ордери
    print("Продовжуємо торгівлю...")
else:
    print("Неможливо торгувати - символ не готовий")
```

---

## 📚 Дивіться також

* [symbol_select](./symbol_select.md) - Вибрати/скасувати вибір символу в Market Watch
* [symbol_exist](./symbol_exist.md) - Перевірити, чи існує символ
* [symbol_info_tick](./symbol_info_tick.md) - Отримати дані поточного tick (потрібен синхронізований символ)
* [symbol_info_integer](./symbol_info_integer.md) - Отримати властивості символу типу integer
