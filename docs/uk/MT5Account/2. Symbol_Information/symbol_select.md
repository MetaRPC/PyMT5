# Додавання або видалення символу з Market Watch

> **Запит:** додати або видалити символ з вікна Market Watch, щоб зробити його доступним для торгівлі та підписок на дані.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_select(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolSelect` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Додати або видалити символ з вікна Market Watch (робить символ доступним/недоступним для торгівлі та підписок).
* **Навіщо це потрібно.** Потрібно перед торгівлею або підпискою на дані символу — MT5 дозволяє операції лише над символами в Market Watch.
* **Коли використовувати.** Перед будь-якими торговими операціями чи підписками на дані для символу; під час очищення невикористовуваних символів.

---

## 🎯 Призначення

Використовуйте його для керування Market Watch:

* Додати символ до Market Watch перед торгівлею
* Увімкнути символ для підписок на котирування
* Видалити невикористовувані символи, щоб зменшити навантаження
* Програмно підготувати торгове середовище
* Очистити Market Watch після торгової сесії
* Перевірити доступність символу для операцій

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_select - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Повідомлення запиту:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Ім'я символу (напр., "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (required)       | `True` = додати до Market Watch, `False` = видалити          |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)               |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

---

## ⬆️ Вихідні дані

| Поле      | Тип    | Тип Python  | Опис                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True`, якщо операція успішна, `False`, якщо не вдалася         |

**Повертане значення:** метод повертає об'єкт `SymbolSelectData` зі статусом успіху.

---

## 🧱 Пов'язані enum

Цей метод не використовує enum.

---

## 🧩 Примітки та поради

* **Потрібно перед торгівлею:** символ ПОВИНЕН бути в Market Watch, перш ніж ви зможете ним торгувати або підписатися на його дані.
* **Ідемпотентна операція:** додавання вже вибраного символу або видалення вже видаленого символу повертає успіх.
* **Неіснуючі символи:** вибір неіснуючого символу повертає `success=False`.
* **Керування Market Watch:** використовуйте це для програмного керування тим, які символи видимі в MT5.
* **Продуктивність:** видалення невикористовуваних символів з Market Watch може покращити продуктивність і зменшити мережевий трафік.
* **Групи символів:** деякі брокери організовують символи у групи — переконайтеся, що ім'я символу точне, включно з суфіксами.
* **Чутливість до регістру:** імена символів чутливі до регістру (зазвичай великі літери).
* **Індикатор успіху:** завжди перевіряйте `data.success`, щоб підтвердити, що операція завершилася успішно.

---

## 🔗 Приклади використання

### 1) Додати символ до Market Watch (РЕКОМЕНДОВАНО)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Додати символ до Market Watch перед торгівлею"""

    # Додати символ
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} додано до Market Watch")
        return True
    else:
        print(f"Не вдалося додати {symbol} до Market Watch")
        return False

# Використання
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Видалити символ з Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Видалити символ з Market Watch для очищення"""

    # Видалити символ
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} видалено з Market Watch")
        return True
    else:
        print(f"Не вдалося видалити {symbol}")
        return False

# Використання
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Додати кілька символів з обробкою помилок

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Додати кілька символів до Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nДодано: {len(results['added'])}, Не вдалося: {len(results['failed'])}")
    return results

# Використання
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Налаштувати торгове середовище

```python
async def setup_trading_symbols(account: MT5Account):
    """Налаштувати символи перед торговою сесією"""

    # Визначити потрібні символи
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Налаштування торгового середовища...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} готовий")
        else:
            print(f"  {symbol} НЕВДАЧА - перевірте ім'я символу")
            return False

    print("Усі символи готові до торгівлі!")
    return True

# Використання
if await setup_trading_symbols(account):
    print("Запуск торгової стратегії...")
```

### 5) Очистити невикористовувані символи

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Видалити всі символи, крім вказаних"""

    # Отримати всі символи, що зараз у Market Watch

    # Отримати загальну кількість символів
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Спочатку зібрати всі імена: індекси зсуваються під час видалення символів,
    # тому не видаляйте під час перебору списку за індексом.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Потім в окремому циклі видалити ті, яких немає у списку для збереження
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Видалено: {symbol}")

    print(f"\nВидалено {len(removed)} символів з Market Watch")
    return removed

# Використання
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Перевірити вибір символу з тайм-аутом

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Вибрати символ з тайм-аутом"""

    # Обчислити крайній термін
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "додано до" if select else "видалено з"
        verb = "додати" if select else "видалити"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Не вдалося {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Тайм-аут або помилка під час вибору {symbol}: {e}")
        return False

# Використання
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Підготувати символи для стратегії

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Підготувати Market Watch для торгової стратегії

    Аргументи:
        strategy_symbols: словник {symbol: should_select}
    """

    print("Налаштування Market Watch для стратегії...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Додавання" if should_select else "Видалення"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "до" if should_select else "з"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nРезультати: {success_count} успішно, {fail_count} невдало")

    if fail_count > 0:
        print("WARNING: Деякі символи не вдалися - перевірте імена символів")
        return False

    return True

# Використання
strategy_config = {
    "EURUSD": True,   # Додати
    "GBPUSD": True,   # Додати
    "USDJPY": True,   # Додати
    "XAUUSD": False,  # Видалити
    "BTCUSD": False   # Видалити
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch успішно налаштовано!")
```

---

## 📚 Дивіться також

* [symbol_exist](./symbol_exist.md) - Перевірити, чи існує символ на сервері
* [symbol_name](./symbol_name.md) - Отримати ім'я символу за індексом
* [symbols_total](./symbols_total.md) - Отримати загальну кількість символів
* [symbol_info_tick](./symbol_info_tick.md) - Отримати дані tick символу (спочатку символ потрібно вибрати)
