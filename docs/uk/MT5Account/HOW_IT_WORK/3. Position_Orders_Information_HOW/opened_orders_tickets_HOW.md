## opened_orders_tickets — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий асинхронний метод `opened_orders_tickets()`, щоб відстежувати **зміни стану торгового рахунку за ідентифікаторами (ticket ID)**.

На відміну від `opened_orders()`, який повертає детальну інформацію, цей метод призначений для **легкого моніторингу змін**:

* поява нових ордерів чи позицій
* закриття наявних

Він особливо корисний для фонового моніторингу та реактивної логіки.

---

## Сигнатура методу

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* метод є асинхронним і викликається з `await`
* не приймає параметрів фільтрації
* повертає лише ідентифікатори (tickets)
* не містить детальної інформації про ордери чи позиції

---

## 🧩 Приклад коду — Моніторинг змін за tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Новий ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Закритий ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Цей приклад реалізує простий цикл спостереження для відстеження змін торгового стану.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Зберігання попереднього стану

```python
previous_tickets = set()
```

* `set` використовується для швидкого порівняння
* у ньому зберігаються tickets з попередньої ітерації

---

### 2️⃣ Отримання поточного списку tickets

```python
data = await account.opened_orders_tickets()
```

На цьому кроці:

* виконується один асинхронний виклик
* сервер повертає:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Це два незалежні списки числових ідентифікаторів.

---

### 3️⃣ Об'єднання ордерів і позицій

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Тут:

* списки об'єднуються
* перетворюються на `set`
* формується поточний стан tickets рахунку

---

### 4️⃣ Порівняння станів

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Використовується стандартна логіка операцій над множинами:

* `new` — tickets, що з'явилися з моменту останнього опитування
* `closed` — tickets, що зникли

---

### 5️⃣ Реакція на зміни

```python
for ticket in new:
    print(f"[+] Новий ticket: #{ticket}")
```

Код користувача:

* самостійно вирішує, як реагувати
* може журналювати, оновлювати UI, запускати логіку

Метод API не інтерпретує зміни.

---

### 6️⃣ Оновлення стану

```python
previous_tickets = current_tickets
```

Поточний стан зберігається для наступної ітерації циклу.

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`opened_orders_tickets()`**:

* повертає лише ідентифікатори ордерів і позицій
* не містить цін, обсягів чи прибутку
* не відстежує зміни з часом

**`monitor_tickets()`**:

* реалізує цикл опитування
* порівнює стани
* визначає, що з'явилося й що зникло
* ухвалює рішення

---

## Підсумок

Цей приклад демонструє патерн **легкого моніторингу стану**:

> **отримати ідентифікатори → порівняти стани → відреагувати на зміни**

Метод `opened_orders_tickets()` надає мінімальний набір даних для відстеження змін, тоді як уся логіка моніторингу та інтерпретації реалізується на боці коду користувача.
