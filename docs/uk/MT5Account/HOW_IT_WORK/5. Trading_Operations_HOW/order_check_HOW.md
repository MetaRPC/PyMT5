## order_check — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий метод `order_check()`, щоб **перевірити можливість виконання торгового запиту** перед фактичним надсиланням його на сервер.

Метод використовується на етапі *попередньої перевірки перед угодою* й відповідає на ключове запитання:

> «Чи прийме сервер таку угоду прямо зараз за поточних умов?»

Важливо: `order_check()` **не відкриває угоди** й **не змінює стан рахунку**. Він використовується виключно для перевірки.

---

## Сигнатура методу

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Ключові моменти:

* метод є асинхронним
* приймає майже повний торговий запит
* виконує перевірку на боці сервера
* не створює ордер і не резервує кошти

---

## 🧩 Приклад коду — Перевірка кількох обсягів

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Перевірка обсягів для EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Маржа: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Вільна: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Детальне пояснення

---

### 1️⃣ Перебір потенційних обсягів

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Тут код користувача:

* визначає можливі розміри позиції
* не знає заздалегідь, які з них прийнятні
* використовує `order_check()` як інструмент перевірки

---

### 2️⃣ Формування торгового запиту

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Важливо:

* структура запиту відповідає реальному ордеру
* встановлено всі критично важливі параметри
* це *запланована*, а не фактична угода

---

### 3️⃣ Перевірка ордера на боці сервера

```python
result = await account.order_check(request)
```

На цьому етапі сервер перевіряє:

* коректність параметрів
* достатність коштів
* торгові обмеження брокера
* поточні ринкові умови
* можливість виконання (filling, deviation)

Жодних змін стану рахунку не відбувається.

---

### 4️⃣ Аналіз результату перевірки

```python
result.mql_trade_check_result.returned_code
```

Інтерпретація:

* `0` — ордер можна виконати
* ненульове значення — ордер буде відхилено

Додатково повертаються:

* обчислена маржа
* вільна маржа після угоди
* текстовий коментар із поясненням причини відхилення

---

### 5️⃣ Визначення діапазону прийнятних обсягів

Перебираючи обсяги, код користувача:

* знаходить максимальний прийнятний обсяг
* бачить, де починається відхилення
* отримує точну причину обмеження

Це фінальний етап перед фактичною торгівлею.

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`order_check()`**:

* перевіряє торговий запит на сервері
* повертає технічний результат перевірки
* не ухвалює торгових рішень

**Код користувача**:

* формує параметри угоди
* перебирає обсяги
* інтерпретує результат
* вирішує, чи надсилати ордер

---

## Підсумок

Цей приклад ілюструє останній безпечний крок перед торгівлею:

> **перевірити можливість виконання → проаналізувати результат → ухвалити рішення**

Метод `order_check()` призначений для суворої перевірки перед угодою й має використовуватися **перед `order_send()`**, особливо під час динамічного вибору обсягу та в автоматизованій торгівлі.
