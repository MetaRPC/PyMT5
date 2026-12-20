# Отримання поточних відкритих ордерів і позицій

> **Запит:** повний знімок усіх поточно відкритих ордерів і позицій з повними відомостями.

**Інформація про API:**

* **Низькорівневий API:** `MT5Account.opened_orders(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Proto-визначення:** `OpenedOrders` (визначено в `mt5-term-api-account-helper.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Низькорівневий клієнт (згенерований):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Лише найнеобхідніше

* **Що це.** Отримати вичерпні відомості про всі відкладені ордери та відкриті позиції.
* **Навіщо це потрібно.** Повний огляд поточного торгового стану з детальною інформацією про ордери/позиції.
* **Коли використовувати.** Використовуйте для отримання повних відомостей. Використовуйте `positions_total()` лише для кількості, `opened_orders_tickets()` лише для ticket ID.

---

## 🎯 Призначення

Використовуйте для отримання детальної інформації про поточні ордери та позиції:

* Отримати всі відкладені ордери (Buy Limit, Sell Stop тощо)
* Отримати всі відкриті позиції (Buy/Sell з P/L)
* Відстежувати поточний торговий стан
* Реалізувати логіку керування позиціями
* Відображати поточні ордери/позиції в UI
* Розрахувати загальну експозицію

---

## 📚 Навчальний матеріал

Детальне пояснення рядок за рядком з прикладами дивіться тут:
**-> [opened_orders - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Сигнатура методу

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Повідомлення запиту:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                               | Опис                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Режим сортування ордерів (за часом або ticket ID) |
| `deadline`    | `datetime` (необов'язково)        | Крайній термін для виклику gRPC (datetime у UTC)       |
| `cancellation_event` | `asyncio.Event` (необов'язково) | Подія для скасування операції                    |

**Опції deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# З режимом сортування та deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Сортування за замовчуванням (за часом відкриття, за зростанням)
data = await account.opened_orders()
```

---

## ⬆️ Вивід - `OpenedOrdersData`

| Поле              | Тип                         | Тип Python                | Опис                                     |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Список відкладених ордерів               |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Список відкритих позицій                 |

**Значення, що повертається:** метод повертає об'єкт `OpenedOrdersData`, у якому обидва списки доступні як атрибути.

### `OpenedOrderInfo` (елемент `opened_orders`) — відкладений ордер

| Поле                   | Тип                           | Опис                                                   |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Індекс у списку результатів (від нуля)                 |
| `ticket`               | `uint64`                      | Тікет ордера (унікальний id)                           |
| `price_current`        | `double`                      | Поточна ринкова ціна                                   |
| `price_open`           | `double`                      | Запитувана/початкова ціна ордера                       |
| `stop_limit`           | `double`                      | Ціна спрацювання stop-limit                            |
| `stop_loss`            | `double`                      | Ціна Stop Loss                                         |
| `take_profit`          | `double`                      | Ціна Take Profit                                       |
| `volume_current`       | `double`                      | Залишковий (невиконаний) обсяг у lots                  |
| `volume_initial`       | `double`                      | Початковий обсяг у lots                                |
| `magic_number`         | `int64`                       | Magic number Expert Advisor                            |
| `reason`               | `int32`                       | Код причини створення ордера                           |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Тип ордера (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Стан ордера (placed/filled/…)                          |
| `time_expiration`      | `Timestamp`                   | Час закінчення дії (час сервера)                       |
| `time_setup`           | `Timestamp`                   | Час розміщення (час сервера)                           |
| `time_done`            | `Timestamp`                   | Час виконання/скасування (час сервера)                 |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Політика виконання                                     |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Політика закінчення дії                                |
| `position_id`          | `int64`                       | Id позиції, до якої належить цей ордер                 |
| `position_by_id`       | `int64`                       | Id протилежної позиції (для close-by)                  |
| `symbol`               | `string`                      | Торговий символ                                        |
| `external_id`          | `string`                      | Зовнішній id на боці брокера                           |
| `comment`              | `string`                      | Коментар до ордера                                     |
| `account_login`        | `int64`                       | Логін рахунку (власник)                                |
| `time_expiration_utc`  | `Timestamp`                   | Час закінчення дії (UTC)                               |
| `time_setup_utc`       | `Timestamp`                   | Час розміщення (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | Час виконання/скасування (UTC)                         |

### `PositionInfo` (елемент `position_infos`) — відкрита позиція

| Поле                    | Тип                         | Опис                                        |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Індекс у списку результатів (від нуля)      |
| `ticket`                | `uint64`                    | Тікет позиції (унікальний id)               |
| `open_time`             | `Timestamp`                 | Час відкриття позиції (час сервера)         |
| `volume`                | `double`                    | Обсяг позиції у lots                        |
| `price_open`            | `double`                    | Ціна відкриття                              |
| `stop_loss`             | `double`                    | Ціна Stop Loss                              |
| `take_profit`           | `double`                    | Ціна Take Profit                            |
| `price_current`         | `double`                    | Поточна ринкова ціна                        |
| `swap`                  | `double`                    | Накопичений swap                            |
| `profit`                | `double`                    | Поточний плаваючий прибуток/збиток          |
| `last_update_time`      | `Timestamp`                 | Час останнього оновлення (час сервера)      |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Тип позиції (buy/sell)                      |
| `magic_number`          | `int64`                     | Magic number Expert Advisor                 |
| `identifier`            | `int64`                     | Ідентифікатор позиції                       |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Причина відкриття позиції                   |
| `symbol`                | `string`                    | Торговий символ                             |
| `comment`               | `string`                    | Коментар до позиції                         |
| `external_id`           | `string`                    | Зовнішній id на боці брокера                |
| `position_commission`   | `double`                    | Комісія за позицію                          |
| `account_login`         | `int64`                     | Логін рахунку (власник)                     |
| `open_time_utc`         | `Timestamp`                 | Час відкриття позиції (UTC)                 |
| `last_update_time_utc`  | `Timestamp`                 | Час останнього оновлення (UTC)              |

---

## 🧱 Пов'язані enums (з proto)

> **Примітка:** у коді Python ви можете використовувати enum з модуля account_helper_pb2. Цей метод використовує **7 enums** із **40 константами** загалом.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Сортувати за часом відкриття (спочатку найстаріші) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Сортувати за часом відкриття (спочатку найновіші) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Сортувати за ticket ID (за зростанням) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Сортувати за ticket ID (за спаданням) |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (для поля `OpenedOrderInfo.type`)

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ринковий ордер Buy (довга позиція) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ринковий ордер Sell (коротка позиція) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Відкладений ордер Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Відкладений ордер Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Відкладений ордер Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Відкладений ордер Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ордер Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ордер Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ордер на закриття протилежною позицією |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип ордера
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Ордер Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (для поля `OpenedOrderInfo.state`)

Визначено в `mt5-term-api-account-helper.proto`.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ордер змінюється (зміна параметрів) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ордер видаляється (видалення з торгової системи) |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити стан ордера
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Ордер {order.ticket} активний")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (для поля `OpenedOrderInfo.type_filling`)

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - виконати повністю або скасувати |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - виконати доступний обсяг |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Режим виконання Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - розмістити ордер у книзі |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип виконання
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ордер {order.ticket} використовує Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (для поля `OpenedOrderInfo.type_time`)

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (до кінця дня) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (до кінця вказаного дня) |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип часу
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ордер {order.ticket} є GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (для поля `PositionInfo.type`)

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Позиція Buy (довга) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Позиція Sell (коротка) |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити тип позиції
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Довга позиція: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (для поля `PositionInfo.reason`)

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Позицію відкрито вручну клієнтом |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Позицію відкрито через мобільний застосунок |
| `BMT5_POSITION_REASON_WEB` | 2 | Позицію відкрито через вебплатформу |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Позицію відкрито Expert Advisor |
| `ORDER_REASON_SL` | 4 | Позицію закрито за Stop Loss |
| `ORDER_REASON_TP` | 5 | Позицію закрито за Take Profit |
| `ORDER_REASON_SO` | 6 | Позицію закрито за Stop Out |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Перевірити причину відкриття позиції
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Позицію {pos.ticket} відкрито EA")
```

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** усі методи `MT5Account` мають вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Тайм-аут за замовчуванням:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Два окремі списки:** ордери та позиції повертаються в окремих списках - перевіряйте обидва.
* **Потрібне підключення:** перед використанням цього методу потрібно викликати `connect_by_host_port()` або `connect_by_server_name()`.
* **Повні відомості:** цей метод повертає повну інформацію про ордери/позиції - для легшого навантаження використовуйте `opened_orders_tickets()`.
* **Потокобезпека:** усі асинхронні методи безпечно викликати одночасно з кількох задач asyncio.
* **Обробка UUID:** UUID екземпляра терміналу генерується сервером автоматично, якщо не надано. Для явного контролю (наприклад, у сценаріях стрімінгу) передайте `id_=uuid4()` до конструктора.

---

## 🔗 Приклади використання

### 1) Отримати всі відкриті ордери та позиції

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Відкладені ордери: {len(data.opened_orders)}")
        print(f"Відкриті позиції: {len(data.position_infos)}")

        # Показати позиції
        for pos in data.position_infos:
            print(f"Позиція #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Показати ордери
        for order in data.opened_orders:
            print(f"Ордер #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Окремо порахувати ордери та позиції

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Отримати зведення щодо відкритих ордерів і позицій"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Відкладені ордери: {summary['orders_count']}")
    print(f"[OK] Відкриті позиції: {summary['positions_count']}")
    print(f"[OK] Усього: {summary['total_count']}")

    return summary

# Використання:
summary = await get_opened_summary(account)
```

### 3) Розрахувати загальний плаваючий P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Розрахувати загальний плаваючий прибуток/збиток з усіх позицій"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Загальний плаваючий P/L: ${total_profit:+.2f}")
    return total_profit

# Використання:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Рахунок у збитку: ${profit:.2f}")
```

### 4) Знайти позиції за символом

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Отримати всі відкриті позиції для конкретного символу"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Знайдено {len(positions)} позицію(ій) для {symbol}")
    return positions

# Використання:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Відобразити позиції з деталями

```python
async def display_positions(account: MT5Account):
    """Відобразити всі позиції з форматованим виводом"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Немає відкритих позицій")
        return

    print(f"\n{'='*80}")
    print(f"ВІДКРИТІ ПОЗИЦІЇ ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Символ':<10} {'Обсяг':<8} {'Ціна':<10} {'Поточна':<10} {'Прибуток':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Використання:
await display_positions(account)
```

### 6) Відстежувати нові ордери/позиції

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Відстежувати зміни в ордерах/позиціях"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Зібрати всі поточні тікети
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Виявити нові елементи
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Новий {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Закритий {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Використання:
# await monitor_opened(account, interval=5.0)
```

### 7) Отримати позиції, відсортовані за прибутком

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Отримати позиції з найгіршими результатами"""
    data = await account.opened_orders()

    # Сортувати за прибутком (спочатку найгірші)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nНайгірші {limit} позицій:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Використання:
worst = await get_worst_positions(account, limit=5)
```

### 8) Перевірити, чи має символ відкриту позицію

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Перевірити, чи має символ відкриту позицію"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Знайдено позицію для {symbol}")
    else:
        print(f"[INFO] Немає позиції для {symbol}")

    return has_pos

# Використання:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Можна відкрити нову позицію EURUSD")
```

---

## Поширені патерни

### Швидкий пошук позиції

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Знайти конкретну позицію за тікетом"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Розрахунок експозиції за символом

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Розрахувати загальний обсяг для кожного символу"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Дивіться також

* [positions_total](./positions_total.md) - Отримати лише кількість (швидше)
* [opened_orders_tickets](./opened_orders_tickets.md) - Отримати лише ticket ID
* [positions_history](./positions_history.md) - Отримати історичні закриті позиції
* [order_history](./order_history.md) - Отримати історичні ордери
