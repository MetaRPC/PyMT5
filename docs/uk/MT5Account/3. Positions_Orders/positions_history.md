# Отримання історичних закритих позицій

> **Запит:** історичні закриті позиції в межах діапазону часу з підтримкою сортування та пагінації.

**Інформація про API:**

* **Низькорівневий API:** `MT5Account.positions_history(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Proto-визначення:** `PositionsHistory` (визначено в `mt5-term-api-account-helper.proto`)
* **Enums у цьому методі:** 2 enums із 13 константами загалом (1 вхідний, 1 вихідний)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Низькорівневий клієнт (згенерований):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Лише найнеобхідніше

* **Що це.** Отримати історичні закриті позиції, відфільтровані за діапазоном часу відкриття.
* **Навіщо це потрібно.** Аналізувати результати торгівлі, розраховувати статистику закритих позицій.
* **Коли використовувати.** Використовуйте для закритих позицій. Використовуйте `order_history()` для історії ордерів/угод.

---

## 🎯 Призначення

Використовуйте для отримання історичних закритих позицій:

* Отримати закриті позиції в межах діапазону дат
* Аналізувати результати позицій
* Розраховувати прибуток/збиток за позицією
* Переглядати закриті угоди
* Фільтрувати за часом відкриття
* Підтримка пагінації для великих наборів даних

---

## 📚 Навчальний матеріал

Детальне пояснення рядок за рядком з прикладами дивіться тут:
**-> [positions_history - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Сигнатура методу

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Повідомлення запиту:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Повідомлення відповіді:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Вхідні дані

| Параметр        | Тип                                         | Опис                                                 |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, обов'язково) | Режим сортування позицій                |
| `open_from`     | `datetime` (необов'язково)                  | Початок фільтра за часом відкриття (UTC)             |
| `open_to`       | `datetime` (необов'язково)                  | Кінець фільтра за часом відкриття (UTC)              |
| `page`          | `int` (необов'язково)                       | Номер сторінки для пагінації (за замовчуванням 0)    |
| `size`          | `int` (необов'язково)                       | Елементів на сторінку (за замовчуванням 0 = усі)     |
| `deadline`      | `datetime` (необов'язково)                  | Крайній термін для виклику gRPC (datetime у UTC)     |
| `cancellation_event` | `asyncio.Event` (необов'язково)        | Подія для скасування операції                        |

**Використання:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати позиції, відкриті за останні 7 днів
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Вивід - `PositionsHistoryData`

| Поле                | Тип                            | Тип Python                   | Опис                                     |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Список історичних записів позицій        |
| `total_count`       | `int32`                        | `int`                        | Загальна кількість відповідних позицій на всіх сторінках |
| `next_page_token`   | `string`                       | `str`                        | Курсор для наступної сторінки (порожній, якщо остання) |

**Кожен PositionHistoryInfo містить:**

| Поле               | Тип                | Опис                                                 |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Індекс у наборі результатів                          |
| `position_ticket`  | `uint64`           | Ticket ID позиції                                    |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Тип ордера (BUY, SELL тощо)          |
| `open_time`        | `Timestamp`        | Час відкриття позиції (час сервера)                  |
| `open_time_utc`    | `Timestamp`        | Час відкриття позиції (UTC)                          |
| `close_time`       | `Timestamp`        | Час закриття позиції (час сервера)                   |
| `close_time_utc`   | `Timestamp`        | Час закриття позиції (UTC)                           |
| `volume`           | `double`           | Обсяг позиції у lots                                 |
| `open_price`       | `double`           | Ціна відкриття                                       |
| `close_price`      | `double`           | Ціна закриття                                        |
| `stop_loss`        | `double`           | Рівень stop loss                                     |
| `take_profit`      | `double`           | Рівень take profit                                   |
| `market_value`     | `double`           | Ринкова вартість                                     |
| `commission`       | `double`           | Нарахована комісія                                   |
| `fee`              | `double`           | Додаткові збори                                      |
| `profit`           | `double`           | Прибуток/збиток позиції                              |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Коментар                                             |
| `symbol`           | `string`           | Ім'я символу                                         |
| `magic`            | `int64`            | Magic number (ідентифікатор EA)                      |

---

## 🧱 Пов'язані enums (з proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Сортувати за часом відкриття, за зростанням |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Сортувати за часом відкриття, за спаданням |
| `AH_POSITION_TICKET_ASC` | 2 | Сортувати за ticket ID, за зростанням |
| `AH_POSITION_TICKET_DESC` | 3 | Сортувати за ticket ID, за спаданням |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `PositionHistoryInfo` для позначення типу ордера.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Ринковий ордер Buy |
| `AH_ORDER_TYPE_SELL` | 1 | Ринковий ордер Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Відкладений ордер Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Відкладений ордер Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Відкладений ордер Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Відкладений ордер Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Відкладений ордер Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Відкладений ордер Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Закриття протилежною позицією |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Відфільтрувати позиції на купівлю
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Позиція на купівлю: {pos.position_ticket}")
```

---

## 🧩 Нотатки та поради

* **Фільтр за часом відкриття:** `open_from` і `open_to` фільтрують позиції за часом їх відкриття, а не закриття.
* **Пагінація:** використовуйте `page` і `size` для великих наборів даних. Установіть `size=0`, щоб отримати всі результати.
* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC.
* **Потрібне підключення:** спершу викличте `connect_by_host_port()` або `connect_by_server_name()`.
* **Потокобезпека:** безпечно викликати одночасно з кількох задач asyncio.
* **Обробка UUID:** UUID екземпляра терміналу генерується сервером автоматично, якщо не надано. Для явного контролю (наприклад, у сценаріях стрімінгу) передайте `id_=uuid4()` до конструктора.

---

## 🔗 Приклади використання

### 1) Отримати закриті позиції за останні 30 днів

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Останні 30 днів
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Закриті позиції: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Розрахувати загальний прибуток із закритих позицій

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Розрахувати загальний прибуток із закритих позицій"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Отримати всі
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Статистика закритих позицій:")
    print(f"  Усього позицій: {len(data.history_positions)}")
    print(f"  Валовий прибуток: ${total_profit:+.2f}")
    print(f"  Комісія: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Чистий прибуток: ${net_profit:+.2f}")

    return net_profit

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Проаналізувати відсоток прибуткових угод

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Проаналізувати результати закритих позицій"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nАналіз позицій:")
    print(f"  Усього: {total}")
    print(f"  Прибуткові: {wins} ({win_rate:.1f}%)")
    print(f"  Збиткові: {losses}")
    print(f"  Середній виграш: ${avg_win:.2f}")
    print(f"  Середній програш: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Отримати найкращі та найгірші позиції

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Отримати позиції з найкращими та найгіршими результатами"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Сортувати за прибутком
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nНайкращі {limit} позицій:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nНайгірші {limit} позицій:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Отримати позиції за символом

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Отримати закриті позиції для конкретного символу"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nЗакриті позиції {symbol}: {len(symbol_positions)}")
    print(f"Загальний прибуток: ${total_profit:+.2f}")

    return symbol_positions

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Експортувати в CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Експортувати закриті позиції в CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Символ', 'Час відкриття', 'Час закриття',
            'Обсяг', 'Ціна відкриття', 'Ціна закриття',
            'Прибуток', 'Комісія', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Експортовано {len(data.history_positions)} позицій до {filename}")

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Поширені патерни

### Розрахувати щоденний прибуток

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Розрахувати прибуток за день із закритих позицій"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Отримати позиції з пагінацією

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Отримати всі позиції за допомогою пагінації"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Дивіться також

* [order_history](./order_history.md) - Отримати історичні ордери та угоди
* [opened_orders](./opened_orders.md) - Отримати поточно відкриті позиції
* [positions_total](./positions_total.md) - Отримати кількість відкритих позицій
