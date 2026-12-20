# Отримання імені символу за індексом

> **Запит:** отримати ім'я символу за позицією індексу.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_name(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolName` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати ім'я символу за його числовою позицією індексу у списку символів.
* **Навіщо це потрібно.** Послідовно перелічувати символи, програмно перебирати доступні символи.
* **Коли використовувати.** Використовуйте з `symbols_total()` для перебору всіх символів або символів Market Watch.

---

## 🎯 Призначення

Використовуйте його для перелічення символів:

* Перебирати всі доступні символи
* Отримувати символи Market Watch за позицією
* Програмно будувати списки символів
* Реалізувати UI вибору символів
* Виявляти доступні торгові інструменти
* Зіставляти позиції індексів з іменами символів

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_name - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Повідомлення запиту:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | Індекс символу (з нуля, починаючи з 0)                |
| `selected`    | `bool` (required)       | True = лише Market Watch, False = усі доступні символи |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)               |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

---

## ⬆️ Вихідні дані

| Поле   | Тип      | Тип Python  | Опис                               |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Ім'я символу за вказаним індексом |

**Повертане значення:** метод повертає об'єкт `SymbolNameData` з полем `name`, що містить ім'я символу.

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Доступ до значення:** повернутий об'єкт має поле `.name`, що містить рядок з ім'ям символу.
* **Діапазон індексів:** дійсні індекси — від 0 до `symbols_total() - 1`. Індекси поза діапазоном викличуть помилку.
* **Selected vs усі:** використовуйте `selected=True` для символів Market Watch, `selected=False` для всіх символів брокера.
* **Залежність від порядку:** порядок символів може змінюватися між викликами, якщо змінити Market Watch.
* **Індексація з нуля:** перший символ має індекс 0, а не 1.
* **Поєднуйте з symbols_total:** завжди спочатку викликайте `symbols_total()`, щоб отримати дійсний діапазон індексів.

---

## 🔗 Приклади використання

### 1) Отримати всі символи Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Отримати список усіх символів у Market Watch"""

    # Отримати загальну кількість символів Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Знайдено {total} символів у Market Watch")

    # Перебрати та зібрати всі імена символів
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Використання
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Символи Market Watch: {mw_symbols}")
```

### 2) Отримати всі доступні символи від брокера

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Отримати список УСІХ символів, доступних у брокера"""

    # Отримати загальну кількість усіх символів
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Знайдено {total} символів у брокера")

    # Перебрати та зібрати всі імена символів
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Використання
all_symbols = await get_all_broker_symbols(account)
print(f"Усього доступних символів: {len(all_symbols)}")
```

### 3) Вивести перші 10 символів Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Показати перші N символів з Market Watch"""

    print(f"Перші {count} символів Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Індекс {i}: {e}")
            break

# Використання
await print_first_symbols(account, count=10)
```

### 4) Знайти символи за шаблоном

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Знайти символи, що відповідають текстовому шаблону"""

    # Отримати загальну кількість
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Шукати відповідні символи
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Використання
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Знайдено {len(usd_symbols)} символів, що містять 'USD': {usd_symbols}")
```

### 5) Порівняти Market Watch з усіма доступними символами

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Порівняти символи Market Watch з усіма доступними символами"""

    # Отримати символи Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Отримати всі символи брокера
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Статистика символів:")
    print(f"  Market Watch: {mw_total} символів")
    print(f"  Доступно у брокера: {all_total} символів")
    print(f"  Не в Market Watch: {all_total - mw_total} символів")

# Використання
await compare_symbol_lists(account)
```

### 6) Отримати символи з обробкою помилок

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Отримати символи з надійною обробкою помилок"""

    symbols = []

    try:
        # Отримати загальну кількість
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Перебрати з обробкою помилок
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Помилка отримання символу за індексом {i}: {e}")
                # Продовжити з наступним символом
                continue

        print(f"Успішно отримано {len(symbols)} з {total} символів")

    except Exception as e:
        print(f"Помилка отримання кількості символів: {e}")

    return symbols

# Використання
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Отримати ім'я символу з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Встановити крайній термін
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Перший символ: {symbol_data.name}")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

### 8) Побудувати словник символів з метаданими

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Побудувати словник, що зіставляє індекси з інформацією про символ"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Отримати додаткову інформацію
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Використання
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Дивіться також

* [symbols_total](./symbols_total.md) - Отримати загальну кількість символів (використовуйте перед викликом symbol_name)
* [symbol_exist](./symbol_exist.md) - Перевірити, чи існує конкретний символ
* [symbol_select](./symbol_select.md) - Додати/видалити символи з Market Watch
