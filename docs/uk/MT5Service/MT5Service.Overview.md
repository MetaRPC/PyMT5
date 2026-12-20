# MT5Service — огляд API середнього рівня

---

## ⚠️ Критичне розуміння

**MT5Service — це архітектурний проміжний шар (middleware)** — він розташований між MT5Account (gRPC protobuf) і MT5Sugar (бізнес-логіка).

### Трирівнева архітектура:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Бізнес-логіка, готові патерни, операції в один рядок     │
└────────────────────┬─────────────────────────────────────┘
                     │  використовує методи Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← ви тут                          │
│ Розпаковує protobuf у dataclasses                        │
│ (одні методи додають цінність, інші — прямий прохід)     │
└────────────────────┬─────────────────────────────────────┘
                     │  викликає методи Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Прямі gRPC-виклики, повертає protobuf-об'єкти Data        │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Реальна оцінка цінності

**Не всі методи MT5Service додають однакову цінність:**

- ✅ **Цінність ВИСОКА/ДУЖЕ ВИСОКА** — складне розпакування protobuf + конвертація у dataclass

- ⚪ **Цінність СЕРЕДНЯ/НИЗЬКА** — просте витягання поля protobuf

- ⚪ **ЖОДНОЇ цінності** — прямий прохід (`return await account.method()` або `yield data`)

**Ключова думка:** MT5Service існує насамперед для **архітектурних потреб MT5Sugar**. Для прямого використання оцінюйте фактичну цінність обробки кожного методу.

---

## Швидка навігація — огляди розділів

### [1. Інформація про рахунок](./1.%20Account_Information.md)

**4 методи** — баланс/equity/маржа/кредитне плече рахунку

- ✅ 1 метод ВИСОКОЇ цінності: `get_account_summary()` — агрегує 5 RPC-викликів + конвертація datetime

- ⚪ 3 методи ЖОДНОЇ цінності: прості wrappers прямого проходу для архітектурної узгодженості

### [2. Інформація про символи](./2.%20Symbol_Information.md)

**13 методів** — властивості символів, котирування, торгові умови

- ✅ 9 методів мають цінність — MT5Account повертає protobuf Data, що потребує розпакування (від ДУЖЕ ВИСОКОЇ до НИЗЬКОЇ)
- ⚪ 4 методи ЖОДНОЇ цінності — прямий прохід для архітектурної узгодженості

### [3. Позиції та ордери](./3.%20Positions_Orders.md)

**5 методів** — відкриті позиції, відкладені ордери, історія

- ✅ 1 метод СЕРЕДНЬОЇ цінності: `get_opened_tickets()` — конвертує protobuf repeated → списки Python

- ⚪ 1 метод НИЗЬКОЇ цінності: просте розпакування

- ⚪ 3 методи ЖОДНОЇ цінності: прямий прохід

### [4. Глибина ринку](./4.%20Market_Depth.md)

**3 методи** — котирування Level II, книга ордерів (DOM)

- ✅ 1 метод ВИСОКОЇ цінності: `get_market_depth()` — конвертує protobuf repeated → List[BookInfo]

- ⚪ 2 методи СЕРЕДНЬОЇ цінності: просте розпакування bool

### [5. Торгові операції](./5.%20Trading_Operations.md)

**6 методів** — виконання ордерів, розрахунки маржі

- ✅ 1 метод ДУЖЕ ВИСОКОЇ цінності: `check_order()` — витягує глибоко вкладену структуру protobuf

- ✅ 2 методи ВИСОКОЇ цінності: `place_order()`, `modify_order()` — сплющують 10 полів → dataclass

- ⚪ 3 методи НИЗЬКОЇ цінності: просте витягання одного поля

### [6. Методи стримінгу](./6.%20Streaming_Methods.md)

**5 асинхронних генераторів** — тіки, угоди, прибутки в реальному часі

- ✅ 1 метод ВИСОКОЇ цінності: `stream_ticks()` — конвертація datetime + створення dataclass

- ⚪ 4 методи ЖОДНОЇ цінності: прямий прохід (`yield data`)

---

## Усі 36 методів — згруповані за цінністю

### ✅ Методи, які варто використовувати напряму

**Цінність ДУЖЕ ВИСОКА** (1 метод):

- `check_order()` — витягує глибоко вкладений `mql_trade_check_result` → OrderCheckResult

**Цінність ВИСОКА** (7 методів):

- `get_account_summary()` — Агрегує 5 RPC-викликів + конвертація datetime
- `get_symbol_params_many()` — Агрегує 17 полів + розпаковує protobuf-список
- `get_symbol_tick()` — Unix timestamp → datetime + розпаковує 8 полів
- `get_symbol_session_quote()` — 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` — 2x protobuf Timestamp → datetime
- `place_order()` — Сплющує 10 protobuf-полів → dataclass OrderResult
- `modify_order()` — Сплющує 10 protobuf-полів → dataclass OrderResult
- `get_market_depth()` — Конвертує protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` — Конвертує protobuf Timestamp → datetime + dataclass SymbolTick

**Цінність СЕРЕДНЯ** (3 методи):

- `get_symbol_margin_rate()` — Розпаковує protobuf + створює dataclass
- `get_opened_tickets()` — Конвертує protobuf repeated → списки Python
- `subscribe_market_depth()` — Розпаковує `data.opened_successfully` з protobuf
- `unsubscribe_market_depth()` — Розпаковує `data.closed_successfully` з protobuf

### ⚪ Методи з мінімальною/нульовою цінністю

**Цінність НИЗЬКА** (8 методів) — просте витягання одного поля:

- `get_symbols_total()` — Розпаковує `data.total`
- `get_symbol_double()` — Розпаковує `data.value`
- `get_symbol_integer()` — Розпаковує `data.value`
- `get_symbol_string()` — Розпаковує `data.value`
- `get_positions_total()` — Розпаковує `data.total_positions`
- `close_order()` — Розпаковує `data.returned_code`
- `calculate_margin()` — Розпаковує `data.margin`
- `calculate_profit()` — Розпаковує `data.profit`

**ЖОДНОЇ цінності** (18 методів) — прямий прохід:

- `get_account_double()` — Просто викликає `account.account_info_double()`
- `get_account_integer()` — Просто викликає `account.account_info_integer()`
- `get_account_string()` — Просто викликає `account.account_info_string()`
- `symbol_exist()` — Просто викликає `account.symbol_exist()`
- `get_symbol_name()` — Просто викликає `account.symbol_name()`
- `symbol_select()` — Просто викликає `account.symbol_select()`
- `is_symbol_synchronized()` — Просто викликає `account.symbol_is_synchronized()`
- `get_opened_orders()` — Просто викликає `account.opened_orders()`
- `get_order_history()` — Просто викликає `account.order_history()`
- `get_positions_history()` — Просто викликає `account.positions_history()`
- `stream_trade_updates()` — Просто `yield data`
- `stream_position_profits()` — Просто `yield data`
- `stream_opened_tickets()` — Просто `yield data`
- `stream_transactions()` — Просто `yield data`

---

## Коли використовувати MT5Service, а коли MT5Account

### Використовуйте MT5Service, коли:

- ✅ Метод додає значну цінність (ВИСОКА/ДУЖЕ ВИСОКА зі списку вище)
- ✅ Вам потрібен чистіший API, ніж protobuf (конвертація datetime, dataclasses)
- ✅ Ви працюєте з MT5Sugar (архітектурна вимога)

### Використовуйте MT5Account напряму, коли:

- Метод має ЖОДНОЇ/НИЗЬКУ цінність (прямий прохід або просте розпакування)
- Потрібен повний контроль над структурами protobuf
- Критична продуктивність (уникнути зайвого шару)
- Метод недоступний у MT5Service

**Доступ до MT5Account з MT5Service:**

```python
account = service.get_account()
# Тепер викликайте низькорівневі методи напряму
```

---

## Патерн використання

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Низькорівневий gRPC-клієнт
from pymt5.mt5_service import MT5Service  # Wrapper середнього рівня
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Створити MT5Account (низькорівневий gRPC-клієнт)
    account = MT5Account(
        user=12345678,  # Номер логіна MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # за замовчуванням "mt5.mrpc.pro:443"
        id_=uuid4()  # необов'язковий UUID для екземпляра терміналу
    )

    # 2. Підключитися до сервера MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Ім'я сервера/кластера брокера MT5
        base_chart_symbol="EURUSD",  # символ для ініціалізації графіка
        timeout_seconds=120
    )

    # 3. Обгорнути в MT5Service (середній рівень)
    service = MT5Service(account)

    # 4. Використати методи ВИСОКОЇ цінності
    summary = await service.get_account_summary()
    print(f"Баланс: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Для методів ЖОДНОЇ цінності розгляньте прямий виклик Account
    # Замість: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Прямий виклик: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Закрити з'єднання після завершення
    await account.disconnect()

asyncio.run(main())
```

---

## Повний покажчик методів

### 1. Інформація про рахунок (4 методи)

**Огляд:** [Account_Information.md](./1.%20Account_Information.md)

| Method | Цінність | Що робить |
|--------|-------|--------------|
| `get_account_summary()` | ✅ ВИСОКА | Агрегує 5 RPC-викликів + конвертація datetime |
| `get_account_double()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.account_info_string()` |

---

### 2. Інформація про символи (13 методів)

**Огляд:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | Цінність | Що робить |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ДУЖЕ ВИСОКА | Агрегує 17 полів + розпаковує protobuf-список |
| `get_symbol_tick()` | ✅ ВИСОКА | Unix timestamp → datetime + розпаковує 8 полів |
| `get_symbol_session_quote()` | ✅ ВИСОКА | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ ВИСОКА | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ СЕРЕДНЯ | Розпаковує protobuf + створює dataclass |
| `get_symbols_total()` | ⚪ НИЗЬКА | Розпаковує `data.total` з protobuf |
| `get_symbol_double()` | ⚪ НИЗЬКА | Розпаковує `data.value` з protobuf |
| `get_symbol_integer()` | ⚪ НИЗЬКА | Розпаковує `data.value` з protobuf |
| `get_symbol_string()` | ⚪ НИЗЬКА | Розпаковує `data.value` з protobuf |
| `symbol_exist()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.symbol_is_synchronized()` |

---

### 3. Позиції та ордери (5 методів)

**Огляд:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | Цінність | Що робить |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ СЕРЕДНЯ | Конвертує protobuf repeated → списки Python |
| `get_positions_total()` | ⚪ НИЗЬКА | Розпаковує `data.total_positions` з protobuf |
| `get_opened_orders()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.order_history()` |
| `get_positions_history()` | ⚪ ЖОДНОЇ | Прямий прохід: `return await account.positions_history()` |

---

### 4. Глибина ринку (3 методи)

**Огляд:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | Цінність | Що робить |
|--------|-------|--------------|
| `get_market_depth()` | ✅ ВИСОКА | Конвертує protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ СЕРЕДНЯ | Розпаковує `data.opened_successfully` з protobuf |
| `unsubscribe_market_depth()` | ⚪ СЕРЕДНЯ | Розпаковує `data.closed_successfully` з protobuf |

---

### 5. Торгові операції (6 методів)

**Огляд:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | Цінність | Що робить |
|--------|-------|--------------|
| `check_order()` | ✅ ДУЖЕ ВИСОКА | Витягує глибоко вкладений `mql_trade_check_result` → OrderCheckResult (8 полів) |
| `place_order()` | ✅ ВИСОКА | Сплющує 10 protobuf-полів → dataclass OrderResult |
| `modify_order()` | ✅ ВИСОКА | Сплющує 10 protobuf-полів → dataclass OrderResult |
| `close_order()` | ⚪ НИЗЬКА | Розпаковує `data.returned_code` з protobuf → int |
| `calculate_margin()` | ⚪ НИЗЬКА | Розпаковує `data.margin` з protobuf → float |
| `calculate_profit()` | ⚪ НИЗЬКА | Розпаковує `data.profit` з protobuf → float |

---

### 6. Методи стримінгу (5 асинхронних генераторів)

**Огляд:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | Цінність | Що робить |
|--------|-------|--------------|
| `stream_ticks()` | ✅ ВИСОКА | Конвертує protobuf Timestamp → datetime + створює dataclass SymbolTick (8 полів) |
| `stream_trade_updates()` | ⚪ ЖОДНОЇ | Прямий прохід: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ ЖОДНОЇ | Прямий прохід: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ ЖОДНОЇ | Прямий прохід: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ ЖОДНОЇ | Прямий прохід: `async for data in account.on_trade_transaction(): yield data` |

---

## Найкращі практики

### 1. Використовуйте методи ВИСОКОЇ цінності

```python
# ДОБРЕ — використовуйте методи, що додають реальну цінність
summary = await service.get_account_summary()  # Агрегує 5 RPC-викликів
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Агрегує 17 полів
result = await service.check_order(request)  # Витягує глибоко вкладений protobuf

# РОЗГЛЯНЬТЕ — для методів ЖОДНОЇ цінності викликайте Account напряму
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Замість: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Валідуйте торгові операції

```python
# ЗАВЖДИ використовуйте check_order() перед place_order() — він має ДУЖЕ ВИСОКУ цінність!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Успіх! Order: {result.order}")
```

### 3. Обробляйте помилки

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Помилка: {e}")
```

### 4. Використовуйте події скасування для потоків

```python
import asyncio

cancel_event = asyncio.Event()

# Використовуйте stream_ticks() ВИСОКОЇ цінності
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time уже datetime!
    if should_stop:
        cancel_event.set()
```

---


**Обирайте мудро на основі фактичної цінності обробки, а не лише рівня API!**
