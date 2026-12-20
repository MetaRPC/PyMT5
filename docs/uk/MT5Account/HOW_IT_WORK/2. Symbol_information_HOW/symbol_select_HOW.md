## symbol_select — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий асинхронний метод `symbol_select()`, щоб **керувати вмістом Market Watch** — додавати й видаляти символи.

Приклад реалізує практичне завдання: очищення Market Watch від усіх символів, окрім заздалегідь визначеного списку.

---

## Сигнатура методу

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* Метод є асинхронним і викликається з `await`
* `symbol` — назва торгового символу
* `select=True` додає символ до Market Watch
* `select=False` видаляє символ з Market Watch
* Метод повертає результат операції

---

## 🧩 Приклад коду — Очищення Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Видалено: {symbol}")

    print(f"Видалено {len(removed)} символів з Market Watch")
    return removed
```

Цей приклад демонструє практичне використання `symbol_select()` для керування списком відображуваних символів.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Отримання кількості вибраних символів

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

На цьому кроці:

* запитується кількість символів у Market Watch
* це значення використовується як межа ітерації

---

### 2️⃣ Перебір символів за індексом

```python
for i in range(total):
```

Код послідовно перебирає всі символи, які наразі додано до Market Watch.

---

### 3️⃣ Отримання назви символу

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

На цьому кроці:

* назва символу отримується за індексом
* назва використовується для ухвалення рішення про видалення

---

### 4️⃣ Видалення символу з Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Якщо символу немає у списку `keep_symbols`:

* `symbol_select()` викликається з `select=False`
* терміналу надсилається команда видалити символ з Market Watch

---

### 5️⃣ Перевірка результату операції

```python
if data.success:
```

Метод повертає об'єкт із прапорцем `success`:

* `True` — операцію виконано успішно
* `False` — операцію не виконано

Код користувача вирішує, як інтерпретувати результат.

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`symbol_select()`**:

* додає або видаляє символ з Market Watch
* виконує одну конкретну операцію
* повертає результат операції

**`cleanup_market_watch()`**:

* визначає, які символи зберегти
* керує перебором списку
* ухвалює рішення про видалення
* агрегує результат

---

## Підсумок

Цей приклад ілюструє патерн керування станом через низькорівневий API:

> **отримати поточний стан → ухвалити рішення → змінити стан → перевірити результат**

Метод `symbol_select()` виконує атомарну операцію додавання або видалення символу, тоді як уся логіка керування Market Watch реалізується на боці коду користувача.
