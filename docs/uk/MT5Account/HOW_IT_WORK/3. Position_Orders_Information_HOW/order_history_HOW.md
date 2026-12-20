## order_history — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий асинхронний метод `order_history()`, щоб отримати **історичні торгові дані за заданий проміжок часу** та виконати **власний аналіз угод** на боці клієнта.

У цьому сценарії метод використовується як джерело необроблених даних для обчислення:

* кількості прибуткових угод
* кількості збиткових угод
* частки прибуткових угод (win rate)
* загального прибутку та збитку

Уся аналітична логіка реалізується в коді користувача.

---

## Сигнатура методу

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* Метод є асинхронним і викликається з `await`
* `from_dt` / `to_dt` визначають проміжок часу для отримання історії
* `items_per_page=0` вимикає пагінацію й повертає всі дані одразу
* Метод повертає історичні записи без будь-якого аналізу

---

## 🧩 Приклад коду — Аналіз прибуткових і збиткових угод

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Аналіз прибуткових і збиткових угод"""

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

    print("Статистика торгівлі:")
    print(f"  Усього угод: {total_trades}")
    print(f"  Прибуткові: {wins} ({win_rate:.1f}%)")
    print(f"  Збиткові: {losses}")
    print(f"  Прибуток прибуткових: ${total_win_profit:.2f}")
    print(f"  Результат збиткових: ${total_loss_profit:.2f}")
    print(f"  Чистий прибуток: ${result['net_profit']:+.2f}")

    return result
```

Цей приклад демонструє повний робочий процес аналізу на рівні користувача, побудований поверх необроблених історичних даних.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Виклик методу order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

На цьому кроці:

* виконується один асинхронний запит
* сервер повертає всі історичні записи в межах заданого проміжку часу
* не застосовується жодної фільтрації, агрегації чи класифікації

Результат представляє **необроблені історичні торгові дані**.

---

### 2️⃣ Ініціалізація лічильників і акумуляторів

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Ці змінні є частиною логіки користувача:

* API не веде статистики прибутків/збитків
* усі лічильники ініціалізуються вручну

---

### 3️⃣ Перебір історичних записів

```python
for item in data.history_data:
```

`history_data` — це список історичних записів.

Кожен запис може представляти різні сутності (ордери, deals тощо), тому код користувача має вирішити, що обробляти.

---

### 4️⃣ Фільтрація лише виконаних deals

```python
if item.history_deal:
```

У цьому прикладі:

* аналізуються лише виконані deals
* записи без deal пропускаються

Це правило фільтрації повністю визначається користувачем.

---

### 5️⃣ Класифікація угод за прибутком

```python
profit = item.history_deal.profit
```

Потім значення прибутку класифікується:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API не визначає, що вважати прибутковою, а що збитковою угодою.

---

### 6️⃣ Обчислення підсумкової статистики

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Усі статистичні обчислення, зокрема обробка граничних випадків, виконуються в коді користувача.

---

### 7️⃣ Побудова об'єкта результату

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Підсумковий аналітичний результат — це суто клієнтська конструкція.

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`order_history()`**:

* отримує історичні торгові записи
* фільтрує за проміжком часу
* підтримує сортування та пагінацію
* не аналізує й не агрегує дані

**Код користувача**:

* обирає, які записи обробляти
* визначає логіку прибутку/збитку
* обчислює статистику
* формує аналітичний вивід

---

## Підсумок

Цей приклад ілюструє стандартний патерн роботи з історичними даними:

> **отримати необроблену історію → відфільтрувати записи → проаналізувати результати → побудувати статистику**

Метод `order_history()` надає доступ до історичних даних, тоді як уся аналітична логіка та логіка ухвалення рішень залишається на боці користувача.
