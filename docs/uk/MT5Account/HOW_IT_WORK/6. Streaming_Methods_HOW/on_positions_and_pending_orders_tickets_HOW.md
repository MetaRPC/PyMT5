## on_positions_and_pending_orders_tickets — Як це працює

---

## 📌 Огляд

Цей приклад демонструє **повний сценарій використання** потокового низькорівневого методу `on_positions_and_pending_orders_tickets()` для відстеження змін торгового стану рахунку та перетворення цих змін на визначені користувачем події.

Ключова ідея прикладу:

> Сервер **не повідомляє, що саме сталося** — він лише повертає поточний стан.
> Уся інтерпретація виконується на боці клієнта.

---

## Сигнатура методу

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Приклад коду — Логер змін ticket у файл

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Детальне покрокове пояснення

---

### 1️⃣ Ініціалізація стану користувача

```python
prev_positions = set()
prev_orders = set()
```

Код користувача заздалегідь створює **локальний стан**, який використовуватиметься для порівняння.

Метод API **не зберігає історію** й нічого не знає про попередні виклики.

---

### 2️⃣ Відкриття файлу журналу

```python
with open('ticket_changes.log', 'w') as logfile:
```

Це суто відповідальність користувача:

* формат файлу
* спосіб зберігання
* політика запису

API в цьому не бере участі.

---

### 3️⃣ Підписка на потокові оновлення

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

На цьому етапі:

* створюється довготривалий потік
* сервер періодично надсилає **повний знімок**
* цикл триває до скасування

---

### 4️⃣ Отримання поточного знімка

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Кожне оновлення містить:

* повний список ticket ID позицій
* повний список ticket ID відкладених ордерів

Це **стан**, а не подія.

---

### 5️⃣ Користувацька логіка diff

```python
current_positions - prev_positions
prev_positions - current_positions
```

Саме тут відбувається ключова робота користувача:

* визначити, що з'явилося
* визначити, що зникло

API **навмисно** не робить цього за користувача.

---

### 6️⃣ Інтерпретація diff як подій

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

На цьому етапі користувач:

* надає змінам сенс
* вводить власні типи подій
* вирішує, що вважати важливим

---

### 7️⃣ Запис результату

```python
logfile.write(...)
logfile.flush()
```

Результат обробки:

* зберігається
* може бути переданий далі
* може використовуватися для аудиту

---

### 8️⃣ Оновлення базового стану

```python
prev_positions = current_positions
prev_orders = current_orders
```

Це замикає цикл обробки й готує код до наступного знімка.

---

## Роль низькорівневого методу

**`on_positions_and_pending_orders_tickets()`**:

* повертає поточний стан ticket ID
* не аналізує зміни
* не класифікує події

**Логіка користувача**:

* зберігає стан
* обчислює diff
* інтерпретує події
* вирішує, що з ними робити

---

## Підсумок

Цей метод є основою для побудови **логіки на основі стану**:

* логери
* аудит
* сповіщення
* синхронізація із зовнішніми системами

Він свідомо залишається низькорівневим і делегує всю семантику користувачеві.
