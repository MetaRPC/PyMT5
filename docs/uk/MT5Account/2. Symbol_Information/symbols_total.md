# Отримання загальної кількості символів

> **Запит:** загальна кількість доступних символів на торговій платформі.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbols_total(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolsTotal` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати загальну кількість символів, доступних на платформі.
* **Навіщо це потрібно.** Перевірити, скільки символів доступно — усі символи або лише символи Market Watch.
* **Коли використовувати.** Використовуйте для швидкого підрахунку символів. Для перебору символів віддавайте перевагу `symbol_params_many()` (один виклик), а не кільком викликам `symbol_name()`.

---

## 🎯 Призначення

Використовуйте його для отримання кількості символів:

* Перевірити загальну кількість символів на платформі
* Порахувати символи в Market Watch
* Перевірити доступність символів
* Швидка перевірка перед перебором символів
* Відстежувати зміни у списку символів

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbols_total - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Сигнатура методу

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Повідомлення запиту:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Зіставлення параметрів:**
- Параметр Python `selected_only` зіставляється з полем protobuf `mode`

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = рахувати лише символи Market Watch, False = рахувати всі |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

**Використання:**

```python
from datetime import datetime, timedelta

# Порахувати всі символи
data = await account.symbols_total(selected_only=False)

# Порахувати лише символи Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Вихідні дані - `SymbolsTotalData`

| Поле    | Тип     | Тип Python  | Опис                                             |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Загальна кількість символів                      |

**Повертане значення:** метод повертає об'єкт `SymbolsTotalData` з полем `total`.

---

## 🧱 Пов'язані enum (з proto)

Цей метод не використовує enum.

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC.
* **Market Watch vs усі:** `selected_only=True` рахує лише символи, видимі в Market Watch; `False` рахує всі доступні символи.
* **Потрібне підключення:** спочатку викличте `connect_by_host_port()` або `connect_by_server_name()`.
* **Потокобезпека:** безпечно викликати одночасно з кількох завдань asyncio.
* **Продуктивність:** це легкий виклик — використовуйте його вільно для перевірки перед операціями.
* **Тип, що повертається:** метод повертає protobuf-об'єкт `SymbolsTotalData` (тип Python відповідає типам полів).

---

## 🔗 Приклади використання

### 1) Отримати загальну кількість символів

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Порахувати всі символи
        data_all = await account.symbols_total(selected_only=False)
        print(f"Усього доступних символів: {data_all.total}")

        # Порахувати символи Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Символи Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Порівняти Market Watch з усіма символами

```python
async def compare_symbol_counts(account: MT5Account):
    """Порівняти Market Watch з усіма доступними символами"""
    # Отримати кількості
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nСтатистика символів:")
    print(f"  Усі доступні: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Не в Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Використання:
stats = await compare_symbol_counts(account)
```

### 3) Перевірити, чи доступні символи

```python
async def has_symbols(account: MT5Account) -> bool:
    """Перевірити, чи доступні будь-які символи"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} символів доступно")
        return True
    else:
        print("[WARNING] Немає доступних символів")
        return False

# Використання:
if await has_symbols(account):
    print("Готово до торгівлі")
```

### 4) Відстежувати зміни кількості символів

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Відстежувати зміни кількості символів"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Символ додано до Market Watch: {count} усього")
                else:
                    print(f"[-] Символ видалено з Market Watch: {count} усього")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} символів")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Використання:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Перевірити перед перебором

```python
async def iterate_symbols_safe(account: MT5Account):
    """Безпечно перебрати символи з перевіркою"""
    # Спочатку перевірити кількість
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Немає символів у Market Watch")
        return []

    print(f"[OK] Знайдено {data.total} символів")

    # Тепер безпечно перебирати
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Використання:
symbols = await iterate_symbols_safe(account)
print(f"Символи: {symbols}")
```

### 6) Обчислити використання Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Обчислити статистику використання Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nВикористання Market Watch:")
    print(f"  Використано {used} з {total} символів ({usage_pct:.1f}%)")

    return result

# Використання:
usage = await calculate_mw_usage(account)
```

### 7) Чекати завантаження символів

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Чекати, доки стане доступною мінімальна кількість символів"""
    import time
    start_time = time.time()

    print(f"Очікування щонайменше {min_symbols} символу(ів)...")

    while True:
        # Перевірити тайм-аут
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Тайм-аут: символи не завантажено після {timeout_seconds}с")

        # Перевірити кількість символів
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] Завантажено {count} символів")
            return count

        print(f"[INFO] Очікування... ({count} символів)")
        await asyncio.sleep(check_interval)

# Використання:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Записати статистику символів у журнал

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Записати в журнал повну статистику символів"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("СТАТИСТИКА СИМВОЛІВ")
    logging.info("=" * 60)
    logging.info(f"Усього доступних символів: {all_data.total}")
    logging.info(f"Символи Market Watch: {mw_data.total}")
    logging.info(f"Приховані символи: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Використання:
await log_symbol_statistics(account)
```

---

## Поширені шаблони

### Швидка перевірка кількості

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Отримати кількість символів Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Перевірити, чи завантажені символи

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Перевірити, чи завантажені символи"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Дивіться також

* [symbol_params_many](./symbol_params_many.md) - Отримати повні параметри для всіх символів (РЕКОМЕНДОВАНО для перебору)
* [symbol_name](./symbol_name.md) - Отримати ім'я символу за індексом
* [symbol_exist](./symbol_exist.md) - Перевірити, чи існує конкретний символ
* [symbol_select](./symbol_select.md) - Додати/видалити символ з Market Watch
