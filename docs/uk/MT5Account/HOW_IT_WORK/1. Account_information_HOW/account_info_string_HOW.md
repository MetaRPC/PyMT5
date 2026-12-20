## account_info_string — Як це працює

---

## 📌 Огляд

Цей приклад демонструє, як отримати **рядкову властивість торгового рахунку** за допомогою низькорівневого асинхронного методу `account_info_string()`.

Метод використовується для запиту значень, які в MetaTrader представлені як рядки: назва сервера, ім'я рахунку, валюта депозиту та інші текстові параметри.

Метод виконує **один запит** і повертає **одне рядкове значення (`str`)**.

---

## Сигнатура методу

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Ключові моменти:

* Метод є асинхронним і має викликатися з `await`
* `property_id` визначає, **яку рядкову властивість** запитувати
* `deadline` та `cancellation_event` керують часом виконання
* Результат повертається як звичайний рядок Python (`str`)

---

## 🧩 Приклад коду — Перевірка підключення до сервера

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Підключено до {server}, очікувалося {expected_server}")
        return False

    print(f"[OK] Підтверджено: підключено до {server}")
    return True
```

У цьому прикладі `account_info_string()` використовується для отримання назви сервера й подальшої перевірки того, що рахунок підключений до очікуваного торгового середовища.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Запит рядкової властивості

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

На цьому кроці запитується єдина рядкова властивість рахунку.

* `ACCOUNT_SERVER` визначає, **яке значення отримати**
* метод асинхронно очікує на відповідь
* результат — звичайний рядок Python

Що тут НЕ відбувається:

* жодної валідації вмісту рядка
* жодної нормалізації регістру
* жодної інтерпретації значення

Метод просто повертає текстове значення, отримане від термінала.

---

### 2️⃣ Робота з отриманим рядком

```python
if server.lower() != expected_server.lower():
```

Після отримання значення починається логіка застосунку користувача.

У цьому прикладі:

* `server` — фактична назва сервера, отримана від термінала
* `expected_server` — назва сервера, очікувана користувачем або стратегією

Обидва значення переводяться в нижній регістр, щоб порівняння не залежало від регістру.

---

### 3️⃣ Реакція на результат перевірки

```python
print(f"[WARNING] Підключено до {server}, очікувалося {expected_server}")
return False
```

Якщо сервер не збігається:

* виводиться попередження
* функція повертає `False`

Це свідоме рішення в коді застосунку. Сам метод `account_info_string()`:

* не знає, який сервер вважається правильним
* не ухвалює рішень щодо дійсності підключення

---

```python
print(f"[OK] Підтверджено: підключено до {server}")
return True
```

Якщо сервер збігається:

* виводиться підтвердження
* функція повертає `True`

---

## Підсумок

У цьому прикладі `account_info_string()` використовується як просте джерело рядкових параметрів рахунку.

Метод повертає одне рядкове значення, тоді як уся логіка перевірки й реакція на результат повністю залишаються в коді, що викликає.
