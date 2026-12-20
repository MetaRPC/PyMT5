## market_book_get — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий асинхронний метод `market_book_get()`, щоб отримати **поточний знімок глибини ринку (DOM)** і виконати **власні обчислення ліквідності** за сторонами BUY і SELL.

У цьому сценарії DOM використовується як джерело миттєвого стану ринку, тоді як уся аналітика й інтерпретація виконуються на боці клієнта.

---

## Сигнатура методу

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Ключові моменти:

* метод є асинхронним і викликається з `await`
* повертає **поточний знімок DOM**, а не потік оновлень
* не агрегує й не аналізує дані
* припускає, що підписку на DOM уже відкрито

---

## 🧩 Приклад коду — Обчислення загальної ліквідності

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Відкрити DOM
        await account.market_book_add(symbol)

        # 2. Отримати поточний знімок DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Обчислити загальний обсяг за кожною стороною
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[ЛІКВІДНІСТЬ] {symbol}")
        print(f"  Усього рівнів DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Обсяг сторони BUY: {buy_volume:.2f} lots")
        print(f"  Обсяг сторони SELL: {sell_volume:.2f} lots")
        print(f"  Загальний обсяг: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [СИГНАЛ] Сильна ліквідність на стороні BUY")
            elif sell_percent > 60:
                print("  [СИГНАЛ] Сильна ліквідність на стороні SELL")
            else:
                print("  [СИГНАЛ] Збалансована ліквідність")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Цей приклад демонструє повне обчислення ліквідності на боці користувача на основі даних DOM.

---

## 🟢 Детальне пояснення

---

### 1️⃣ Відкриття DOM

```python
await account.market_book_add(symbol)
```

На цьому кроці:

* термінал починає підтримувати книгу ордерів для символу
* без цього виклику `market_book_get` може повернути порожні дані

---

### 2️⃣ Отримання знімка DOM

```python
dom_data = await account.market_book_get(symbol)
```

Метод повертає:

* список рівнів ордерів `mql_book_infos`
* кожен елемент представляє один рівень книги ордерів

Це **миттєвий знімок**, а не потік.

---

### 3️⃣ Розділення ордерів за сторонами

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Тип ордера визначає сторону ринку:

* SELL — пропозиція ліквідності
* BUY — попит на ліквідність

Інтерпретацію типу виконує користувач.

---

### 4️⃣ Агрегація обсягу

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

На цьому кроці:

* обсяги підсумовуються за сторонами
* API не виконує агрегації

---

### 5️⃣ Аналітика на боці користувача

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Порогові значення:

* обираються користувачем
* не мають фіксованих значень в API

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`market_book_get()`**:

* повертає поточний стан книги ордерів
* не зберігає історію
* не обчислює ліквідність
* не генерує сигнали

**Код користувача**:

* агрегує обсяги
* обчислює відсотки
* інтерпретує баланс попиту й пропозиції

---

## Підсумок

Цей приклад ілюструє патерн аналізу DOM:

> **отримати знімок книги ордерів → агрегувати рівні → оцінити ліквідність → зробити висновки**

Метод `market_book_get()` надає необроблені дані DOM, тоді як уся аналітика й сигнали повністю формуються на боці користувача.
