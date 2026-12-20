# Отримання часу сесії котирування символу

> **Запит:** отримати час початку та завершення сесії котирування для символу.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_session_quote(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoSessionQuote` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати час початку та завершення сесії котирування для символу в конкретний день тижня.
* **Навіщо це потрібно.** Знати, коли можна отримувати котирування цін для символів, розуміти години роботи ринку.
* **Коли використовувати.** Використовуйте для перевірки доступності котирувань символу, планування розкладів автоматизованої торгівлі, перевірки часу відкриття ринку.

---

## 🎯 Призначення

Використовуйте його для запиту розкладів сесій котирування:

* Отримати години сесії котирування символу для кожного дня
* Перевірити, коли доступні оновлення цін
* Перевірити час відкриття/закриття ринку
* Планувати розклади моніторингу котирувань
* Зрозуміти перерви в сесіях
* Координувати з торговими сесіями

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_session_quote - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Вхідні дані

| Параметр        | Тип                       | Опис                         |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | Ім'я символу                  |
| `day_of_week`   | `DayOfWeek` (enum)        | День тижня (SUNDAY, MONDAY тощо) |
| `session_index` | `int` (required)          | Індекс сесії (зазвичай 0 для основної сесії) |
| `deadline`    | `datetime` (optional)     | Крайній термін для виклику gRPC (дата й час UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції |

---

## ⬆️ Вихідні дані

| Поле   | Тип         | Тип Python  | Опис                  |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Час початку сесії (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Час завершення сесії (google.protobuf.Timestamp)   |

**Повертане значення:** метод повертає об'єкт `SymbolInfoSessionQuoteData` з полями Timestamp `from` та `to`.

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** у коді Python використовуйте константи безпосередньо з модуля market_info.

### `DayOfWeek`

Визначено в `mt5-term-api-market-info.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `SUNDAY` | 0 | Неділя |
| `MONDAY` | 1 | Понеділок |
| `TUESDAY` | 2 | Вівторок |
| `WEDNESDAY` | 3 | Середа |
| `THURSDAY` | 4 | Четвер |
| `FRIDAY` | 5 | П'ятниця |
| `SATURDAY` | 6 | Субота |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати сесію котирування понеділка
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Від: {getattr(session, 'from').seconds}s, До: {session.to.seconds}s")
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Формат Timestamp:** поля `from` та `to` — це об'єкти `google.protobuf.Timestamp` з атрибутами `seconds` та `nanos`.
* **Інтерпретація часу:** час представляє секунди від півночі (00:00) для вказаного дня.
* **Індекс сесії:** більшість символів мають одну основну сесію (індекс 0). Деякі можуть мати кілька сесій (обідні перерви тощо).
* **Кілька сесій:** якщо символ має кілька сесій котирування на день, використовуйте різні значення session_index (0, 1, 2...).
* **Часовий пояс:** час у часовому поясі сервера брокера, не в UTC.
* **Немає сесії:** якщо сесія не існує, метод може повернути помилку або нульові часові мітки.

---

## 🔗 Приклади використання

### 1) Отримати сесію котирування понеділка

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати сесію котирування понеділка
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Сесія котирування понеділка:")
print(f"  Від: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  До: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Отримати всі тижневі сесії котирування

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Неділя",
    market_info_pb2.MONDAY: "Понеділок",
    market_info_pb2.TUESDAY: "Вівторок",
    market_info_pb2.WEDNESDAY: "Середа",
    market_info_pb2.THURSDAY: "Четвер",
    market_info_pb2.FRIDAY: "П'ятниця",
    market_info_pb2.SATURDAY: "Субота"
}

print("Сесії котирування EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Немає сесії")
```

### 3) Перетворити часову мітку на читабельний час

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Перетворити protobuf Timestamp на datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Отримати сесію
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Перетворити на об'єкти time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Сесія котирування: {from_time} - {to_time}")
# Вивід: Сесія котирування: 00:00:00 - 23:59:59
```

### 4) Перевірити, чи має символ сесію котирування в конкретний день

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Перевірити, чи має символ сесію котирування у вказаний день"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Перевірити, чи сесія має дійсні часи (не нульові)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Використання
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD має котирування в суботу")
else:
    print("EURUSD НЕ має котирувань у суботу")
```

### 5) Отримати сесію з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Сесію успішно отримано")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

### 6) Перевірити наявність кількох сесій (обідні перерви)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Отримати всі сесії котирування для символу в конкретний день"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Макс. 10 сесій
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Перевірити, чи сесія дійсна
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Використання
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Знайдено {len(sessions)} сесію(ій) котирування:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Сесія {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Дивіться також

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Отримати час торгових сесій
* [symbol_info_integer](./symbol_info_integer.md) - Отримати інші властивості символу типу integer
* [symbol_info_double](./symbol_info_double.md) - Отримати властивості символу типу double
