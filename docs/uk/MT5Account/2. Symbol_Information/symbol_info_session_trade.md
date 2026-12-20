# Отримання часу торгової сесії символу

> **Запит:** отримати час початку та завершення торгової сесії для символу.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_session_trade(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoSessionTrade` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати час початку та завершення торгової сесії для символу в конкретний день тижня.
* **Навіщо це потрібно.** Знати, коли можна розміщувати угоди для символів, розуміти години торгівлі vs години котирування.
* **Коли використовувати.** Використовуйте для перевірки, коли торгівля дозволена, перевірки часу розміщення ордерів, планування розкладів автоматизованої торгівлі.

---

## 🎯 Призначення

Використовуйте його для запиту розкладів торгових сесій:

* Отримати години торгової сесії символу для кожного дня
* Перевірити, коли дозволено розміщувати ордери
* Перевірити години торгівлі vs години котирування
* Планувати розклади автоматизованої торгівлі
* Зрозуміти перерви в сесіях
* Координувати з годинами роботи ринку

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_session_trade - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**Повертане значення:** метод повертає об'єкт `SymbolInfoSessionTradeData` з полями Timestamp `from` та `to`.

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

# Отримати торгову сесію понеділка
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Години торгівлі: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Формат Timestamp:** поля `from` та `to` — це об'єкти `google.protobuf.Timestamp` з атрибутами `seconds` та `nanos`.
* **Інтерпретація часу:** час представляє секунди від півночі (00:00) для вказаного дня.
* **Індекс сесії:** більшість символів мають одну основну сесію (індекс 0). Деякі можуть мати кілька сесій (обідні перерви тощо).
* **Кілька сесій:** якщо символ має кілька торгових сесій на день, використовуйте різні значення session_index (0, 1, 2...).
* **Часовий пояс:** час у часовому поясі сервера брокера, не в UTC.
* **Немає сесії:** якщо сесія не існує, метод може повернути помилку або нульові часові мітки.
* **Торгові сесії vs сесії котирування:** торгові сесії (коли можна розміщувати ордери) можуть відрізнятися від сесій котирування (коли оновлюються ціни). Використовуйте обидва методи, щоб зрозуміти повний розклад ринку.

---

## 🔗 Приклади використання

### 1) Отримати торгову сесію понеділка

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати торгову сесію понеділка
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Торгова сесія понеділка:")
print(f"  Від: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  До: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Отримати всі тижневі торгові сесії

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

print("Торгові сесії EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) Порівняти торгові сесії та сесії котирування

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати торгову сесію
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Отримати сесію котирування
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Сесії XAUUSD у понеділок:")
print(f"  Торгівля: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Котирування: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Торгова сесія та сесія котирування відрізняються!")
```

### 4) Перевірити, чи дозволена торгівля зараз

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Перевірити, чи дозволена торгівля в поточний час"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Понеділок=1 у datetime, Понеділок=1 у enum
    if day_of_week == 7:  # Неділя
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Поточний час у секундах від півночі
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Перевірити, чи в межах торгової сесії
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Використання
if await is_trading_allowed(account, "EURUSD"):
    print("Торгівля ДОЗВОЛЕНА")
else:
    print("Торгівля ЗАКРИТА")
```

### 5) Отримати всі сесії для дня (кілька сесій)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Отримати всі торгові сесії для символу в конкретний день"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Макс. 10 сесій
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Знайдено {len(sessions)} торгову(их) сесію(ій):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Сесія {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Отримати сесію з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Сесію успішно отримано")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

---

## 📚 Дивіться також

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Отримати час сесій котирування
* [symbol_info_integer](./symbol_info_integer.md) - Отримати інші властивості символу типу integer
* [symbol_info_double](./symbol_info_double.md) - Отримати властивості символу типу double
