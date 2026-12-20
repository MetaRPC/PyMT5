## symbol_info_double — Як це працює

---

## 📌 Огляд

Цей приклад демонструє, як отримати **числову властивість торгового символу** за допомогою низькорівневого асинхронного методу `symbol_info_double()`.

Метод використовується для читання параметрів символу, які в MetaTrader представлені як числа з плаваючою комою: swap, spread, крок ціни, мінімальні дистанції та інші торгові характеристики.

Кожен виклик методу запитує **одну конкретну числову властивість одного символу**.

---

## Сигнатура методу

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* Метод є асинхронним і має викликатися з `await`
* `symbol` — назва торгового символу (наприклад, `"GBPUSD"`)
* `property` визначає, **яку числову властивість символу** отримати
* `deadline` та `cancellation_event` керують часом виконання
* Метод повертає об'єкт зі значенням числової властивості

---

## 🧩 Приклад коду — Отримання ставок swap для символу

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Отримати swap для довгих позицій
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Отримати swap для коротких позицій
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap для {symbol}:")
    print(f"  Довгі: {long_swap_data.value:.2f}")
    print(f"  Короткі: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

У цьому прикладі `symbol_info_double()` використовується для отримання значень swap для довгих і коротких позицій одного символу.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Запит числової властивості символу

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

На цьому кроці виконується один асинхронний виклик.

* Назва символу передається методу
* Другий аргумент визначає тип числової властивості
* Виконується запит до термінала

Результат — об'єкт відповіді, що містить значення властивості.

---

### 2️⃣ Повторний виклик для іншої властивості

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Метод викликається знову, але з іншим значенням `property`.

Важливо:

* Кожен виклик запитує **рівно одну властивість**
* Значення не кешуються
* Кожен параметр отримується окремим запитом

---

### 3️⃣ Витягування числового значення

```python
long_swap_data.value
short_swap_data.value
```

Об'єкт, що повертається, містить поле `value`.

* Це поле зберігає числове значення властивості
* Тип значення — `float`

Після витягування `.value` з числом можна працювати як зі звичайним значенням Python.

---

### 4️⃣ Використання отриманих даних

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Отримані значення об'єднуються у словник.

Це робиться виключно для зручності коду, що викликає, — метод `symbol_info_double()`:

* Не об'єднує властивості
* Не інтерпретує значення
* Не знає, як вони будуть використані

---

## Підсумок

У цьому прикладі `symbol_info_double()` використовується як джерело числових параметрів торгового символу.

Метод викликається стільки разів, скільки властивостей потрібно отримати, а вся логіка обробки й об'єднання даних виконується на боці користувача.
