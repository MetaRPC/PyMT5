## symbols_total — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий асинхронний метод `symbols_total()`, щоб отримати **кількість торгових символів** і на її основі обчислити використання Market Watch.

Метод `symbols_total()` повертає лише числове значення — загальну кількість символів. Уся аналітика та інтерпретація виконуються на боці коду користувача.

---

## Сигнатура методу

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* Метод є асинхронним і викликається з `await`
* `selected_only=True` — рахувати лише символи з Market Watch
* `selected_only=False` — рахувати всі доступні символи на сервері
* Метод повертає об'єкт із числовим значенням `total`

---

## 🧩 Приклад коду — Обчислення використання Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Використання Market Watch:")
    print(f"  Використано {used} з {total} символів ({usage_pct:.1f}%)")

    return result
```

У цьому прикладі метод викликається двічі з різними параметрами, щоб порівняти загальну кількість символів і кількість символів, доданих до Market Watch.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Отримання загальної кількості символів

```python
all_data = await account.symbols_total(selected_only=False)
```

На цьому кроці:

* виконується один асинхронний виклик
* сервер повертає кількість усіх символів, доступних на платформі
* значення доступне в полі `all_data.total`

---

### 2️⃣ Отримання кількості символів Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Тут метод використовується знову, але для іншого зрізу даних:

* рахуються лише символи, додані до Market Watch
* результат також повертається в полі `mw_data.total`

---

### 3️⃣ Витягання числових значень

```python
total = all_data.total
used = mw_data.total
```

На цьому етапі:

* API більше не використовується
* далі йде звичайна робота з числами в Python

---

### 4️⃣ Обчислення відсотка використання

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Код користувача:

* захищає від ділення на нуль
* обчислює відсоток символів, доданих до Market Watch

---

### 5️⃣ Формування результату

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Метод `symbols_total()` повертає лише число, тоді як структура результату повністю формується на боці користувача.

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`symbols_total()`**:

* повертає кількість символів
* не порівнює значення
* не обчислює відсотки
* не робить висновків

**`calculate_mw_usage()`**:

* викликає метод з різними параметрами
* порівнює результати
* виконує обчислення
* формує статистику

---

## Підсумок

Цей приклад ілюструє простий, але важливий патерн роботи з низькорівневим API:

> **отримати числові значення → виконати обчислення → інтерпретувати результат**

Метод `symbols_total()` надає базові дані, тоді як уся аналітика та висновки залишаються на боці коду користувача.
