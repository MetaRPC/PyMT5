# Отримання історичних ордерів

> **Запит:** історичні дані про ордери в межах указаного діапазону часу з підтримкою пагінації.

**Інформація про API:**

* **Низькорівневий API:** `MT5Account.order_history(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Proto-визначення:** `OrderHistory` (визначено в `mt5-term-api-account-helper.proto`)
* **Enums у цьому методі:** 8 enums із 66 константами загалом (1 вхідний, 7 вихідних)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Низькорівневий клієнт (згенерований):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Лише найнеобхідніше

* **Що це.** Отримати історичні ордери та угоди в межах діапазону часу із сортуванням і пагінацією.
* **Навіщо це потрібно.** Аналізувати історію торгівлі, розраховувати статистику, проводити аудит ордерів.
* **Коли використовувати.** Використовуйте для історії ордерів. Використовуйте `positions_history()` для закритих позицій.

---

## 🎯 Призначення

Використовуйте для отримання історичних торгових даних:

* Отримати минулі ордери та угоди в межах діапазону дат
* Аналізувати результати торгівлі
* Розраховувати статистику прибутку/збитку
* Проводити аудит торгової активності
* Експортувати історію торгівлі
* Підтримка пагінації для великих наборів даних

---

## 📚 Навчальний матеріал

Детальне пояснення рядок за рядком з прикладами дивіться тут:
**-> [order_history - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Сигнатура методу

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Повідомлення запиту:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Повідомлення відповіді:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Вхідні дані

| Параметр        | Тип                                  | Опис                                                 |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (обов'язково)             | Час початку запиту історії (час сервера)             |
| `to_dt`         | `datetime` (обов'язково)             | Час закінчення запиту історії (час сервера)          |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Режим сортування (за часом або ticket ID)     |
| `page_number`   | `int` (необов'язково)                | Номер сторінки для пагінації (за замовчуванням 0)    |
| `items_per_page`| `int` (необов'язково)                | Елементів на сторінку (за замовчуванням 0 = усі)     |
| `deadline`      | `datetime` (необов'язково)           | Крайній термін для виклику gRPC (datetime у UTC)     |
| `cancellation_event` | `asyncio.Event` (необов'язково) | Подія для скасування операції                        |

**Використання:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати історію за останні 7 днів
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Вивід - `OrdersHistoryData`

| Поле            | Тип                     | Тип Python            | Опис                                     |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Загальна кількість записів (усі сторінки) |
| `pageNumber`    | `int32`                 | `int`                 | Номер поточної сторінки                  |
| `itemsPerPage`  | `int32`                 | `int`                 | Елементів на сторінку                    |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Список історичних записів ордерів/угод   |
| `next_page_token` | `string`              | `str`                 | Курсор для наступної сторінки (порожній, якщо остання) |

**Кожен HistoryData містить:**

| Поле            | Тип                | Опис                                                 |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Індекс у наборі результатів                          |
| `history_order` | `OrderHistoryData` | Відомості про ордер (якщо застосовно)                |
| `history_deal`  | `DealHistoryData`  | Відомості про угоду (якщо застосовно)                |

**Поля OrderHistoryData:**

- `ticket` (uint64) - Номер тікета ордера
- `setup_time` (Timestamp) - Час створення ордера
- `done_time` (Timestamp) - Час виконання ордера
- `state` (BMT5_ENUM_ORDER_STATE) - Стан ордера
- `price_current` (double) - Поточна ціна
- `price_open` (double) - Ціна відкриття ордера
- `stop_limit` (double) - Ціна stop limit
- `stop_loss` (double) - Рівень stop loss
- `take_profit` (double) - Рівень take profit
- `volume_current` (double) - Поточний обсяг
- `volume_initial` (double) - Початковий обсяг
- `magic_number` (int64) - ID Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Тип ордера
- `time_expiration` (Timestamp) - Час закінчення дії ордера
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Тип виконання
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Термін дії ордера
- `position_id` (uint64) - Тікет позиції
- `symbol` (string) - Ім'я символу
- `external_id` (string) - Зовнішній ID
- `comment` (string) - Коментар до ордера
- `account_login` (int64) - Логін рахунку
- `setup_time_utc` (Timestamp) - Час створення ордера (UTC)
- `done_time_utc` (Timestamp) - Час виконання ордера (UTC)
- `time_expiration_utc` (Timestamp) - Час закінчення дії ордера (UTC)

**Поля DealHistoryData:**

- `ticket` (uint64) - Номер тікета угоди
- `profit` (double) - Прибуток угоди
- `commission` (double) - Комісія
- `fee` (double) - Додатковий збір
- `price` (double) - Ціна угоди
- `stop_loss` (double) - Рівень stop loss на момент угоди
- `take_profit` (double) - Рівень take profit на момент угоди
- `swap` (double) - Swap
- `volume` (double) - Обсяг угоди
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Тип входу
- `time` (Timestamp) - Час угоди
- `type` (BMT5_ENUM_DEAL_TYPE) - Тип угоди
- `reason` (BMT5_ENUM_DEAL_REASON) - Причина угоди
- `position_id` (uint64) - ID позиції
- `comment` (string) - Коментар до угоди
- `symbol` (string) - Ім'я символу
- `external_id` (string) - Зовнішній ID
- `account_login` (int64) - Логін рахунку
- `time_utc` (Timestamp) - Час угоди (UTC)
- `order` (uint64) - Тікет ордера, що згенерував угоду
- `magic` (int64) - Magic number Expert Advisor

---

## 🧱 Пов'язані enums (з proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Сортувати за часом відкриття, за зростанням |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Сортувати за часом відкриття, за спаданням |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Сортувати за часом закриття, за зростанням |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Сортувати за часом закриття, за спаданням |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Сортувати за ticket ID, за зростанням |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Сортувати за ticket ID, за спаданням |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `OrderHistoryData` для позначення стану ордера.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ордер перевірено, але ще не прийнято брокером |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ордер прийнято |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ордер скасовано клієнтом |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ордер частково виконано |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ордер повністю виконано |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ордер відхилено |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Термін дії ордера завершився |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Ордер реєструється (додається до торгової системи) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ордер змінюється (зміна його параметрів) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ордер видаляється (видалення з торгової системи) |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити стан ордера в історії
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Ордер {item.history_order.ticket} було виконано")
```

### `BMT5_ENUM_ORDER_TYPE`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `OrderHistoryData` для позначення типу ордера.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ринковий ордер Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ринковий ордер Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Відкладений ордер Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Відкладений ордер Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Відкладений ордер Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Відкладений ордер Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Відкладений ордер Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Відкладений ордер Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Закриття протилежною позицією |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Відфільтрувати ордери на купівлю
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Ордер на купівлю: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `OrderHistoryData` для позначення типу виконання ордера.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип виконання
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ордер FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `OrderHistoryData` для позначення терміну дії ордера.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип часу
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ордер GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `DealHistoryData` для позначення типу входу угоди.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Вхід |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Вихід |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Розворот |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Закриття протилежною |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип входу угоди
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Угода на вхід: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `DealHistoryData` для позначення типу угоди.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Баланс |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Кредит |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Додаткове списання |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Корекція |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Бонус |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Додаткова комісія |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Щоденна комісія |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Щомісячна комісія |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Щоденна комісія агента |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Щомісячна комісія агента |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Відсоткова ставка |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Скасована угода на купівлю |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Скасована угода на продаж |
| `BMT5_DEAL_DIVIDEND` | 15 | Дивіденд |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Дивіденд із податковим кредитом |
| `BMT5_DEAL_TAX` | 17 | Податок |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Відфільтрувати угоди на купівлю/продаж
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Угода на купівлю: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Балансова операція: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Визначено в `mt5-term-api-account-helper.proto`. Використовується в `DealHistoryData` для позначення причини угоди.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Угоду здійснено вручну |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Угоду здійснено з мобільного |
| `BMT5_DEAL_REASON_WEB` | 2 | Угоду здійснено з вебплатформи |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Угоду здійснено експертом |
| `BMT5_DEAL_REASON_SL` | 4 | Угоду здійснено через Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Угоду здійснено через Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Угоду здійснено через Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Угода через rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Угода через варіаційну маржу |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Угода через спліт |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Угода через корпоративну дію |

**Використання:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити причину угоди
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Угода через Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Угода EA: {item.history_deal.ticket}")
```

---

## 🧩 Нотатки та поради

* **Час сервера:** параметри `from_dt` і `to_dt` використовують час сервера, а не UTC.
* **Пагінація:** використовуйте `page_number` і `items_per_page` для великих наборів даних. Установіть `items_per_page=0`, щоб отримати всі результати.
* **Загальна кількість:** поле `arrayTotal` показує загальну кількість записів на всіх сторінках.
* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC.
* **Потрібне підключення:** спершу викличте `connect_by_host_port()` або `connect_by_server_name()`.
* **Потокобезпека:** безпечно викликати одночасно з кількох задач asyncio.
* **Обробка UUID:** UUID екземпляра терміналу генерується сервером автоматично, якщо не надано. 
  Для явного контролю (наприклад, у сценаріях стрімінгу) передайте `id_=uuid4()` до конструктора.
  
---

## 🔗 Приклади використання

### 1) Отримати історію за останні 7 днів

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
        # Останні 7 днів
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Усього записів: {data.arrayTotal}")
        print(f"Повернено: {len(data.history_data)} записів")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Угода #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Отримати історію з пагінацією

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Отримати всі записи історії за допомогою пагінації"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Сторінка {page + 1}: {len(data.history_data)} записів")

        all_records.extend(data.history_data)

        # Перевірити, чи отримали всі записи
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Усього отримано записів: {len(all_records)}")
    return all_records

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Розрахувати загальний прибуток за період

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Розрахувати загальний прибуток за період часу"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Отримати всі
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Загальний прибуток ({from_dt.date()} - {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Використання:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Отримати історію торгівлі за сьогодні

```python
async def get_today_history(account: MT5Account):
    """Отримати всі угоди за сьогодні"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nТоргова активність за сьогодні:")
    print(f"Усього записів: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Використання:
await get_today_history(account)
```

### 5) Експортувати історію в CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Експортувати історію ордерів у файл CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Час', 'Символ', 'Тип', 'Обсяг',
            'Ціна', 'Прибуток', 'Комісія', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Експортовано {data.arrayTotal} записів до {filename}")

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Отримати прибуткові та збиткові угоди

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Проаналізувати прибуткові та збиткові угоди"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nСтатистика торгівлі:")
    print(f"  Усього угод: {total_trades}")
    print(f"  Прибуткові: {wins} ({win_rate:.1f}%)")
    print(f"  Збиткові: {losses}")
    print(f"  Прибуток виграшних: ${total_win_profit:.2f}")
    print(f"  Збиток програшних: ${total_loss_profit:.2f}")
    print(f"  Чистий прибуток: ${result['net_profit']:+.2f}")

    return result

# Використання:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Поширені патерни

### Отримати історію для конкретного символу

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Відфільтрувати історію за символом"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Розрахувати щоденний прибуток

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Розрахувати прибуток за день"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Дивіться також

* [positions_history](./positions_history.md) - Отримати історичні закриті позиції
* [opened_orders](./opened_orders.md) - Отримати поточно відкриті ордери
* [positions_total](./positions_total.md) - Отримати кількість відкритих позицій
