# Отримання поточного tick символу

> **Запит:** отримати дані поточного tick для символу (bid, ask, last, volume, time).

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_tick(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoTick` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати останній знімок tick для символу з цінами bid/ask, обсягом та часовими мітками.
* **Навіщо це потрібно.** Отримати дані цін у реальному часі для котирувань, розрахунку spread, перевірки свіжості перед торгівлею.
* **Коли використовувати.** Використовуйте для запитів одного tick. Для безперервних оновлень використовуйте потоковий метод `on_symbol_tick()`.

---

## 🎯 Призначення

Використовуйте його для отримання поточних ринкових даних:

* Відображати ціни bid/ask у реальному часі в UI
* Обчислювати поточний spread
* Перевіряти свіжість котирування (вік tick)
* Отримувати ціну останньої угоди та обсяги
* Перевіряти ринкові дані перед розміщенням ордера
* Відстежувати часові мітки tick для затримки

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_tick - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Вхідні дані

| Параметр   | Тип                     | Опис                 |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | Ім'я символу          |
| `deadline`    | `datetime` (optional)             | Крайній термін для виклику gRPC (дата й час UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції |

---

## ⬆️ Вихідні дані

| Поле          | Тип      | Тип Python  | Опис                                             |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Час tick, часова мітка Unix у часовому поясі сервера брокера (секунди)           |
| `time_utc`    | `int64`  | `int`       | `time`, виражений в UTC (той самий момент)    |
| `bid`         | `double` | `float`     | Поточна найкраща ціна bid                           |
| `ask`         | `double` | `float`     | Поточна найкраща ціна ask                           |
| `last`        | `double` | `float`     | Ціна останньої угоди (якщо застосовно)                  |
| `volume`      | `uint64` | `int`       | Обсяг tick (кількість tick)                    |
| `time_msc`    | `int64`  | `int`       | Час tick у часовому поясі сервера брокера (мілісекунди)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc`, виражений в UTC (той самий момент)|
| `flags`       | `uint32` | `int`       | Бітова маска прапорців tick (прапорці tick MT5)              |
| `volume_real` | `double` | `float`     | Реальний обсяг (якщо надано брокером)              |

**Повертане значення:** метод повертає об'єкт `MrpcMqlTick` з усіма полями даних tick.

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Синхронізація символу:** символ має бути вибраний і синхронізований для отримання дійсних даних. Якщо bid/ask нульові, спочатку викличте `symbol_select()` та `symbol_is_synchronized()`.
* **Поля часу:** `time` (секунди) та `time_msc` (мілісекунди) — це часові мітки Unix у часовому поясі сервера брокера. Використовуйте `time_utc` / `time_msc_utc` для тих самих моментів в UTC.
* **Розрахунок spread:** Spread = `ask - bid`. Середня ціна = `(ask + bid) / 2`.
* **Поля обсягу:** `volume` — це кількість tick (uint64), `volume_real` — це фактичний торгований обсяг (double).
* **Поле flags:** бітова маска, що вказує властивості tick (зміна bid, зміна ask, зміна last, зміна обсягу).
* **Перевірка свіжості:** порівняйте `time` з поточною часовою міткою, щоб виявити застарілі дані.
* **Нульові значення:** якщо дані tick нульові, символ може бути не синхронізований або не вибраний.

---

## 🔗 Приклади використання

### 1) Отримати поточні bid/ask та spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати поточний tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Символ: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Середнє: {(tick.bid + tick.ask) / 2}")
```

### 2) Перевірити свіжість tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Отримати tick і перевірити вік
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Вік tick: {age_seconds} секунд")

    if age_seconds > 5:
        print("Warning: дані tick можуть бути застарілими!")
    else:
        print("Дані tick свіжі")
else:
    print("Час tick недоступний")
```

### 3) Переконатися, що символ синхронізовано, перед отриманням tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Перевірити, чи синхронізовано символ
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Символ {symbol} не синхронізовано, вибираємо...")

    # Вибрати символ
    await account.symbol_select(symbol, True)

    # Чекати синхронізації
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Синхронізовано: {sync_status.is_synchronized}")

# Тепер отримати tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Показати інформацію про обсяг

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати tick з даними обсягу
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Інформація про обсяг:")
print(f"  Обсяг tick (кількість): {tick.volume}")
print(f"  Реальний обсяг: {tick.volume_real}")
print(f"  Ціна останньої угоди: {tick.last}")
```

### 5) Перетворити часові мітки на читабельний формат

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Отримати tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Перетворити часові мітки
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Час tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Час tick (мс): {time_msc_dt.isoformat()}")
    print(f"Точність до мілісекунд: {tick.time_msc_utc % 1000}ms")
```

### 6) Отримати tick з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Створити подію скасування
cancel_event = asyncio.Event()

# Встановити крайній термін
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick отримано: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

### 7) Перевірити дані tick перед торгівлею

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Перевірити, що дані tick свіжі та дійсні для торгівлі"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Перевірити, що bid/ask не нульові
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Недійсні ціни: bid={tick.bid}, ask={tick.ask}")
            return False

        # Перевірити, що spread розумний (не нульовий, не надто широкий)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Недійсний spread: {spread}")
            return False

        # Перевірити свіжість tick (менше 10 секунд)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick занадто старий: {age} секунд")
                return False

        print(f"Перевірку tick пройдено")
        return True

    except Exception as e:
        print(f"Помилка перевірки: {e}")
        return False

# Використання
if await validate_tick(account, "EURUSD"):
    print("Готово до розміщення ордера")
else:
    print("Перевірка tick не пройдена, неможливо торгувати")
```

---

## 📚 Дивіться також

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Перевірити статус синхронізації символу
* [symbol_select](./symbol_select.md) - Вибрати/скасувати вибір символу в Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Підписатися на оновлення tick у реальному часі
* [symbol_info_double](./symbol_info_double.md) - Отримати властивості символу типу double
