## positions_history — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий асинхронний метод `positions_history()`, щоб отримати **історію закритих позицій за заданий період** і використати її для **експорту даних у зовнішній формат (CSV)**.

У цьому сценарії метод виступає джерелом історичних даних, тоді як уся логіка форматування, обчислень і збереження результату реалізується на боці коду користувача.

---

## Сигнатура методу

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* метод є асинхронним і викликається з `await`
* `open_from` / `open_to` визначають проміжок часу відкриття позицій
* `size=0` означає, що всі записи повертаються в одній відповіді
* метод повертає лише історичні дані без будь-якої агрегації

---

## 🧩 Приклад коду — Експорт історії позицій до CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Експорт закритих позицій до CSV"""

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
            'Прибуток', 'Комісія', 'Swap', 'Разом'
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
```

Цей приклад демонструє повний сценарій експорту даних на рівні користувача, побудований поверх низькорівневого методу.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Виклик методу positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

На цьому кроці:

* до сервера надсилається один асинхронний запит
* сервер фільтрує історичні позиції за часом відкриття
* дані повертаються як список `history_positions`

Метод не виконує жодних обчислень і не змінює дані.

---

### 2️⃣ Підготовка файлу CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Це повністю логіка користувача:

* вибір формату (CSV)
* кодування
* спосіб запису даних

API не бере участі в цьому процесі.

---

### 3️⃣ Запис заголовка

```python
writer.writerow([
    'Ticket', 'Символ', 'Час відкриття', 'Час закриття',
    'Обсяг', 'Ціна відкриття', 'Ціна закриття',
    'Прибуток', 'Комісія', 'Swap', 'Разом'
])
```

Заголовки стовпців:

* визначаються користувачем
* відображають вибраний набір полів

---

### 4️⃣ Перебір історичних позицій

```python
for pos in data.history_positions:
```

Кожен елемент `pos` представляє одну закриту позицію й містить:

* ідентифікатори
* ціни відкриття та закриття
* фінансові метрики

---

### 5️⃣ Перетворення часу

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Значення часу:

* надходять у форматі protobuf
* перетворюються на `datetime` для зручного форматування

---

### 6️⃣ Обчислення користувача

```python
total = pos.profit - pos.commission + pos.swap
```

Обчислення підсумкового результату позиції:

* виконується на боці клієнта
* API не обчислює агрегованих значень

---

### 7️⃣ Запис рядка до CSV

```python
writer.writerow([...])
```

На цьому кроці:

* обираються потрібні поля позиції
* дані перетворюються на рядковий формат
* формується один рядок файлу CSV

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`positions_history()`**:

* повертає історію позицій на основі заданих фільтрів
* виконує сортування та фільтрацію за часом
* не аналізує й не форматує дані

**Код користувача**:

* визначає формат експорту
* виконує обчислення
* керує виведенням даних

---

## Підсумок

Цей приклад ілюструє стандартний патерн роботи з історичними даними:

> **отримати історію → перетворити дані → зберегти в зовнішній формат**

Метод `positions_history()` надає доступ до історичних позицій, тоді як уся логіка експорту та обробки даних повністю реалізується на боці користувача.
