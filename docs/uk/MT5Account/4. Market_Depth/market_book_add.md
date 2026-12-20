# Підписка на глибину ринку (DOM)

> **Запит:** Підписатися на оновлення глибини ринку (книги ордерів) для символу.

**Інформація про API:**

* **Python API:** `MT5Account.market_book_add(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.MarketInfo`
* **Proto-визначення:** `MarketBookAdd` (визначено у `mt5-term-api-market-info.proto`)
* **Enums у цьому методі:** 0 enums (простий булевий результат)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Низькорівневий клієнт (згенерований):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Відкриває глибину ринку (DOM) для символу та підписується на оновлення.

        Returns:
            MarketBookAddData: Результат підписки.
        """
```

**Повідомлення запиту:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Назва символу
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Назва символу (наприклад, "EURUSD")           |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

---

## ⬆️ Вихідні дані

Повертає об'єкт `MarketBookAddData`.

**Поля `MarketBookAddData`:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True, якщо підписка була успішною    |

---

## 💬 Лише найважливіше

* **Що це.** Підписується на ринкові дані рівня 2 (книга ордерів) для символу.
* **Навіщо це потрібно.** Необхідно перед тим, як викликати `market_book_get` для отримання даних DOM.
* **Одноразова підписка.** Викличте один раз на символ, а потім використовуйте `market_book_get` для отримання даних.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Підписатися на оновлення глибини ринку (DOM)
* Увімкнути доступ до даних рівня 2 для символу
* Підготуватися до аналізу книги ордерів
* Відстежувати рівні ліквідності bid/ask
* Аналізувати мікроструктуру ринку

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[market_book_add - Як це працює](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Підписка обов'язкова:** Потрібно викликати це перед `market_book_get`.
* **Символ має бути вибраний:** Переконайтеся, що символ є в Market Watch, перш ніж підписуватися.
* **Підтримка брокера:** Не всі брокери надають дані DOM.
* **Очищення ресурсів:** Викличте `market_book_release`, коли закінчите, щоб скасувати підписку.
* **Одна підписка:** Вам потрібно підписатися лише один раз на символ.
* **Перевіряйте успіх:** Завжди перевіряйте `opened_successfully == True`.

---

## 🔗 Приклади використання

### 1) Підписка на DOM для EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # Підписка на DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Підписка на DOM EURUSD виконана")
        else:
            print(f"[FAILED] Не вдалося підписатися на DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Підписка та перевірка

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Спочатку переконайтеся, що символ вибрано в Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Символ {symbol} вибрано в Market Watch")

        # Тепер підписка на DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Підписка на DOM {symbol} виконана успішно")

            # Перевірка шляхом отримання даних DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM містить {len(dom_data.mql_book_infos)} рівнів")
        else:
            print(f"[2] Не вдалося підписатися на DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Підписка на кілька символів

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM підписано")
            else:
                print(f"[FAIL] {symbol} - Не вдалося підписатися")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Підписка з обробкою помилок

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # Підписка на DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Підписка на DOM {symbol} виконана")
            return True
        else:
            print(f"[WARNING] Підписка повернула false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[ПОМИЛКА API] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Неочікувана помилка: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Перевірка підтримки DOM брокером

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Перевірка підтримки DOM для символів:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Спроба отримати дані DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # Очищення
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Підписка та моніторинг DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Підписується та відстежує DOM протягом заданого часу"""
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
        # Підписка на DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Не вдалося підписатися на DOM {symbol}")
            return

        print(f"[SUBSCRIBED] Моніторинг DOM {symbol} протягом {duration} секунд\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Отримати поточний стан DOM
            dom_data = await account.market_book_get(symbol)

            # Очистити екран
            print("\033[2J\033[H")

            print(f"=== Глибина ринку {symbol} ===")
            print(f"Усього рівнів: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Тип':<10} {'Ціна':<15} {'Обсяг':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Показати перші 10 рівнів
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Оновлювати щосекунди

        # Скасувати підписку після завершення
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Моніторинг DOM {symbol} зупинено")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Див. також

* [MarketBookGet](./market_book_get.md) - Отримати поточні дані DOM
* [MarketBookRelease](./market_book_release.md) - Скасувати підписку на DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Додати символ до Market Watch
