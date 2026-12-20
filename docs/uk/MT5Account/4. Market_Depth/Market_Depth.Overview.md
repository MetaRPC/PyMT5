# MT5Account - Глибина ринку - Огляд

> Підписуйтеся на дані глибини ринку (DOM), отримуйте та керуйте ними: відстежуйте книгу ордерів, аналізуйте ліквідність, стежте за рівнями bid/ask.

## 📁 Що тут міститься

### Операції DOM

* **[market_book_add](./market_book_add.md)** - підписатися на оновлення DOM для символу.
* **[market_book_get](./market_book_get.md)** - отримати поточні дані DOM.
* **[market_book_release](./market_book_release.md)** - скасувати підписку на оновлення DOM.

---

## 📚 Покрокові навчальні матеріали

**Примітка:** усі операції DOM є асинхронними методами. Перегляньте сторінки окремих методів для детальних прикладів.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - приклади підписки
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - патерни аналізу DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - приклади очищення ресурсів

---

## 🧭 Простими словами

* **market_book_add** -> **підписатися** на ринкові дані Level 2 (книга ордерів).
* **market_book_get** -> **отримати** поточний знімок DOM з рівнями bid/ask.
* **market_book_release** -> **скасувати підписку** та звільнити ресурси після завершення.

> Загальне правило: **підпишіться один раз** за допомогою `market_book_add`, **опитуйте повторно** за допомогою `market_book_get`, **очищайте** за допомогою `market_book_release`.

---

## Швидкий вибір

| Якщо вам потрібно...                             | Використовуйте        | Повертає                   | Ключові вхідні дані                 |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Підписатися на оновлення DOM                     | `market_book_add`     | MarketBookAddData          | symbol                              |
| Отримати знімок поточної книги ордерів           | `market_book_get`     | MarketBookGetData          | symbol                              |
| Скасувати підписку на DOM                        | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Проаналізувати ліквідність bid/ask               | `market_book_get`     | MarketBookGetData          | symbol                              |
| Відстежувати потік ордерів                       | `market_book_get`     | MarketBookGetData          | symbol (у циклі)                    |
| Знайти рівні підтримки/опору                     | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Перехресні посилання та нюанси

* **Підтримка брокера:** не всі брокери надають дані DOM - уточніть у свого брокера.
* **Потрібна підписка:** потрібно викликати `market_book_add` перед `market_book_get`.
* **Символ має бути вибраний:** переконайтеся, що символ є в Market Watch перед підпискою.
* **Завжди звільняйте:** викликайте `market_book_release` після завершення, щоб звільнити ресурси.
* **Порожні дані:** повертає порожній список, якщо даних DOM немає або підписки немає.
* **Асинхронні методи:** усі операції DOM асинхронні - використовуйте `await`.
* **Автоматичне перепідключення:** усі методи мають вбудоване перепідключення через `execute_with_reconnect`.
* **Для кожного символу окремо:** підписуйте/скасовуйте підписку для кожного символу окремо.
* **Enum типу:** у `MrpcMqlBookInfo` типи 0 і 2 = ордери SELL, типи 1 і 3 = ордери BUY.
* **Поля обсягу:** використовуйте `volume_real` (double) замість `volume` (int64).
* **Дані в реальному часі:** DOM оновлюється в реальному часі, повторно викликайте `market_book_get` для моніторингу.

---

## 🟢 Мінімальні фрагменти

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Підписатися на DOM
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
        # Підписатися на DOM EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Підписано на DOM EURUSD")
        else:
            print(f"[FAILED] Не вдалося підписатися")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Отримати дані DOM
async def get_dom():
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
        # Спершу підписатися
        await account.market_book_add("EURUSD")

        # Отримати знімок DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD має {len(dom_data.mql_book_infos)} рівнів")

        for entry in dom_data.mql_book_infos[:5]:  # Показати перші 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Скасувати підписку на DOM
async def unsubscribe_dom():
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
        # Підписатися
        await account.market_book_add("EURUSD")

        # Виконати аналіз...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} рівнів")

        # Скасувати підписку після завершення
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM звільнено")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Повний робочий процес DOM
async def dom_workflow():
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
        # 1. Підписатися на DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Не вдалося підписатися на {symbol}")
            return

        print(f"[1] Підписано на DOM {symbol}")

        # 2. Відстежувати DOM протягом 10 секунд
        print(f"[2] Моніторинг DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Розрахувати ліквідність
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Рівні: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Скасувати підписку
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM успішно звільнено")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Проаналізувати spread між bid/ask
async def analyze_spread():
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

        # Підписатися та отримати DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Розділити ордери на купівлю та продаж
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Очищення
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Відстежувати кілька символів
async def monitor_multiple_symbols():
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
        # Підписатися на всі символи
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Відстежувати всі символи
        print("\n[MONITORING] DOM для всіх символів:")

        for _ in range(5):  # Відстежувати 5 ітерацій
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Рівні: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Скасувати підписку на всі символи
        print("\n[RELEASING] Усі підписки...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Контекстний менеджер для автоматичного очищення
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Контекстний менеджер для автоматичного очищення підписки DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Не вдалося підписатися на DOM {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # DOM автоматично звільняється під час виходу
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} рівнів")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Знайти ключові рівні ліквідності
async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Знайти 5 рівнів з найбільшим обсягом
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - Топ-5 рівнів за обсягом:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Очищення
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Дивіться також

* **Symbols:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - додати символ до Market Watch перед підпискою
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - отримати поточні ціни тіків
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - потік тіків у реальному часі
