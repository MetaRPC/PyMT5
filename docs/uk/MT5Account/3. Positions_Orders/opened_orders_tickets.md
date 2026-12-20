# Отримання ticket ID відкритих ордерів і позицій

> **Запит:** ticket ID усіх поточно відкритих ордерів і позицій (легка альтернатива повним відомостям).

**Інформація про API:**

* **Низькорівневий API:** `MT5Account.opened_orders_tickets(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Proto-визначення:** `OpenedOrdersTickets` (визначено в `mt5-term-api-account-helper.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Низькорівневий клієнт (згенерований):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Лише найнеобхідніше

* **Що це.** Отримати лише ticket ID відкритих ордерів і позицій без повних відомостей.
* **Навіщо це потрібно.** Легка перевірка того, які ордери/позиції існують. Ефективніше, ніж `opened_orders()`.
* **Коли використовувати.** Використовуйте, коли вам потрібні лише ticket ID. Використовуйте `opened_orders()` для повних відомостей.

---

## 🎯 Призначення

Використовуйте для отримання лише ticket ID:

* Перевірити, які ордери/позиції зараз відкриті
* Відстежувати ticket ID для подальших запитів
* Ефективно відстежувати нові/закриті ордери
* Легше навантаження, ніж повний `opened_orders()`
* Швидка перевірка наявності перед отриманням повних відомостей

---

## 📚 Навчальний матеріал

Детальне пояснення рядок за рядком з прикладами дивіться тут:
**-> [opened_orders_tickets - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Сигнатура методу

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Повідомлення запиту:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Повідомлення відповіді:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (необов'язково) | Крайній термін для виклику gRPC (datetime у UTC)     |
| `cancellation_event` | `asyncio.Event` (необов'язково) | Подія для скасування операції               |

**Немає додаткових параметрів** - цей метод повертає лише ticket ID.

**Опції deadline:**

```python
from datetime import datetime, timedelta, timezone

# З deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Без deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Вивід - `OpenedOrdersTicketsData`

| Поле                        | Тип                 | Тип Python     | Опис                                             |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Список ticket ID відкладених ордерів             |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Список ticket ID відкритих позицій               |

**Значення, що повертається:** метод повертає об'єкт `OpenedOrdersTicketsData`, у якому обидва списки доступні як атрибути.

---

## 🧱 Пов'язані enums (з proto)

Цей метод не використовує enums.

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** усі методи `MT5Account` мають вбудований захист від тимчасових помилок gRPC.
* **Легкий:** повертаються лише ticket ID - значно менше навантаження, ніж `opened_orders()`.
* **Два окремі списки:** тікети ордерів і тікети позицій знаходяться в окремих списках.
* **Потрібне підключення:** спершу потрібно викликати `connect_by_host_port()` або `connect_by_server_name()`.
* **Потокобезпека:** безпечно викликати одночасно з кількох задач asyncio.
* **Обробка UUID:** UUID екземпляра терміналу генерується сервером автоматично, якщо не надано. Для явного контролю (наприклад, у сценаріях стрімінгу) передайте `id_=uuid4()` до конструктора.

---

## 🔗 Приклади використання

### 1) Отримати всі ticket ID

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Тікети ордерів: {data.opened_orders_tickets}")
        print(f"Тікети позицій: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Перевірити, чи існує тікет

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Перевірити, чи існує ticket ID серед відкритих ордерів/позицій"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Тікет #{ticket} знайдено")
    else:
        print(f"[INFO] Тікет #{ticket} не знайдено")

    return exists

# Використання:
if await ticket_exists(account, 123456):
    print("Ордер/позиція все ще відкриті")
```

### 3) Відстежувати зміни тікетів

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Відстежувати зміни в ticket ID"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Новий тікет: #{ticket}")
                for ticket in closed:
                    print(f"[-] Закритий тікет: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Використання:
# await monitor_tickets(account, interval=5.0)
```

### 4) Отримати всі тікети разом

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Отримати всі тікети ордерів і позицій разом"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Усього тікетів: {len(all_tickets)}")
    return all_tickets

# Використання:
tickets = await get_all_tickets(account)
print(f"Усі тікети: {tickets}")
```

### 5) Порівняти з попереднім знімком

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Порівняти поточні тікети з попереднім знімком"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Нові ордери: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Закриті ордери: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Нові позиції: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Закриті позиції: {result['closed_positions']}")

    return result

# Використання:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Поширені патерни

### Швидка перевірка кількості

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Отримати кількість ордерів і позицій"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Операції з множинами тікетів

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Отримати ticket ID як множини для легкого порівняння"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Дивіться також

* [opened_orders](./opened_orders.md) - Отримати повні відомості про ордери та позиції
* [positions_total](./positions_total.md) - Отримати лише кількість (ще легше)
* [positions_history](./positions_history.md) - Отримати історичні закриті позиції
