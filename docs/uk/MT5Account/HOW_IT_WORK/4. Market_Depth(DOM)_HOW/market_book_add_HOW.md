## market_book_add / market_book_get / market_book_release — Як це працює

---

## 📌 Огляд

Цей приклад показує **повний життєвий цикл роботи з глибиною ринку (DOM)**:

1. підписка на DOM для символу
2. періодичне отримання поточного стану книги ордерів
3. відображення рівнів ордерів
4. коректне закриття підписки

Тут DOM використовується як **живий стан ринку**, що оновлюється з часом, а низькорівневі методи виступають джерелами даних і операціями керування.

---

## Використані методи

Цей приклад використовує три низькорівневі методи:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Їхні ролі:

* `market_book_add` — відкриває DOM і реєструє підписку
* `market_book_get` — повертає поточний знімок книги ордерів
* `market_book_release` — закриває DOM і звільняє ресурси

---

## 🧩 Приклад коду — Підписка на DOM і моніторинг

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Підписатися на DOM і вести моніторинг протягом заданого часу"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Підписка на DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Не вдалося підписатися на DOM для {symbol}")
            return

        print(f"[SUBSCRIBED] Моніторинг DOM для {symbol} протягом {duration} секунд\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Періодичне зчитування знімка DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # очистити екран

            print(f"=== Глибина ринку {symbol} ===")
            print(f"Усього рівнів: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Тип':<10} {'Ціна':<15} {'Обсяг':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Скасування підписки на DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Моніторинг DOM для {symbol} зупинено")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Детальне пояснення

---

### 1️⃣ Підписка на DOM

```python
result = await account.market_book_add(symbol)
```

На цьому кроці:

* термінал відкриває книгу ордерів для символу
* сервер починає підтримувати стан DOM
* повертається прапорець успішності операції

Без цього кроку `market_book_get` не працюватиме.

---

### 2️⃣ Цикл моніторингу

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Цикл:

* виконується протягом заданого часу
* регулярно запитує поточний стан DOM
* не зберігає історію — лише поточний знімок

---

### 3️⃣ Отримання поточного стану книги ордерів

```python
dom_data = await account.market_book_get(symbol)
```

Метод повертає:

* список рівнів ордерів
* кожен рівень містить ціну, обсяг і тип

Це **знімок стану ринку на поточний момент часу**.

---

### 4️⃣ Відображення рівнів

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Код користувача:

* обирає, скільки рівнів відображати
* інтерпретує тип ордера (BUY / SELL)
* форматує виведення

API не бере участі у візуалізації.

---

### 5️⃣ Закриття підписки

```python
await account.market_book_release(symbol)
```

Важливо:

* DOM потрібно явно закрити
* це звільняє ресурси на сервері й терміналі
* без цього підписка залишиться активною

---

## Роль низькорівневих методів

Чітка межа відповідальності:

**`market_book_add`**:

* відкриває DOM
* реєструє підписку

**`market_book_get`**:

* повертає поточний знімок книги ордерів
* не передає дані потоком

**`market_book_release`**:

* закриває DOM
* звільняє ресурси

**Код користувача**:

* визначає частоту опитування
* форматує дані
* вирішує, як довго вести моніторинг ринку

---

## Підсумок

Цей приклад ілюструє стандартний патерн роботи з DOM:

> **підписатися → регулярно отримувати стан → обробляти → коректно скасувати підписку**

Низькорівневі методи керують доступом до DOM, тоді як уся логіка моніторингу й використання даних залишається на боці користувача.
