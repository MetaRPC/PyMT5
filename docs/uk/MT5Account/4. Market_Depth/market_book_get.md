# Отримання даних глибини ринку

> **Запит:** Отримати поточні дані глибини ринку (книги ордерів) для символу з підпискою.

**Інформація про API:**

* **Python API:** `MT5Account.market_book_get(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.MarketInfo`
* **Proto-визначення:** `MarketBookGet` (визначено у `mt5-term-api-market-info.proto`)
* **Enums у цьому методі:** 1 enum з 4 константами (1 вихідний)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Низькорівневий клієнт (згенерований):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Отримує поточні дані глибини ринку (DOM) для символу.

        Returns:
            MarketBookGetData: Список записів книги для DOM символу.
        """
```

**Повідомлення запиту:**

```protobuf
MarketBookGetRequest {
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

Повертає об'єкт `MarketBookGetData`.

**Поля `MarketBookGetData`:**

| Field                  | Type                     | Description                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Список записів книги ордерів         |

**Поля `MrpcMqlBookInfo`:**

| Field                  | Type      | Description                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Тип ордера (enum)                   |
| `price`                | `double`  | Рівень ціни                          |
| `volume`               | `int64`   | Обсяг у lots (застарілий)            |
| `volume_real`          | `double`  | Реальний обсяг у lots                |

---

## 🧱 Пов'язані enums (з proto)

### `BookType`

Використовується у `MrpcMqlBookInfo` для позначення типу запису книги ордерів.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Ордер на продаж                      |
| `BOOK_TYPE_BUY`         | 1     | Ордер на купівлю                     |
| `BOOK_TYPE_SELL_MARKET` | 2     | Ордер на продаж за ринковою ціною    |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Ордер на купівлю за ринковою ціною   |

**Використання:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Доступ до значень enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Лише найважливіше

* **Що це.** Отримує поточні ринкові дані рівня 2 (книга ордерів) для символу.
* **Навіщо це потрібно.** Аналіз глибини ринку, ліквідності bid/ask та потоку ордерів.
* **Підписка обов'язкова.** Спочатку потрібно викликати `market_book_add`.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Отримати поточний знімок DOM
* Аналізувати рівні ліквідності bid/ask
* Відстежувати глибину книги ордерів
* Визначати зони підтримки/опору
* Обчислювати обсяг на рівнях ціни
* Виявляти великі ордери (виявлення айсбергів)
* Аналізувати мікроструктуру ринку

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[MarketBookGet - Як це працює](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Підписка обов'язкова:** Потрібно викликати `market_book_add` перед цим методом.
* **Порожні дані:** Повертає порожній список, якщо даних DOM немає.
* **Підтримка брокера:** Не всі брокери надають дані DOM.
* **Знімок у реальному часі:** Повертає поточний стан на момент запиту.
* **Поля обсягу:** Використовуйте `volume_real` (double) замість `volume` (int64).
* **Рівні ціни:** Відсортовані за ціною (найкращий bid/ask першим).

---

## 🔗 Приклади використання

### 1) Отримання поточних даних DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Спочатку підписка на DOM
        await account.market_book_add("EURUSD")

        # Отримати дані DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Глибина ринку EURUSD:")
        print(f"Усього рівнів: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Тип':<10} {'Ціна':<15} {'Обсяг':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Показати перші 10 рівнів
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Аналіз спреду bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Немає даних DOM для {symbol}")
            return

        # Розділити ордери на купівлю та продаж
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[АНАЛІЗ SPREAD] {symbol}")
            print(f"  Найкращий Bid: {best_bid.price:.5f} (Обсяг: {best_bid.volume_real:.2f})")
            print(f"  Найкращий Ask: {best_ask.price:.5f} (Обсяг: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Обчислення загальної ліквідності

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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Обчислити загальний обсяг за сторонами
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Усього рівнів DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Обсяг сторони BUY: {buy_volume:.2f} lots")
        print(f"  Обсяг сторони SELL: {sell_volume:.2f} lots")
        print(f"  Загальний обсяг: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Висока ліквідність на стороні BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Висока ліквідність на стороні SELL")
            else:
                print("  [SIGNAL] Збалансована ліквідність")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Пошук рівнів підтримки/опору

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[КЛЮЧОВІ РІВНІ] {symbol} - Рівні з найбільшим обсягом:\n")
        print(f"{'Ранг':<6} {'Тип':<10} {'Ціна':<15} {'Обсяг':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Великі скупчення обсягу можуть виступати як підтримка/опір")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Моніторинг дисбалансу DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Відстежує дисбаланс DOM протягом заданого часу"""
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
        print(f"[MONITORING] Дисбаланс DOM {symbol} протягом {duration} секунд\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Обчислити дисбаланс
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Очистити екран
                print("\033[2J\033[H")

                print(f"=== Дисбаланс DOM {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nДисбаланс: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Сильний тиск BUY")
                elif imbalance < -20:
                    print("\n[SIGNAL] Сильний тиск SELL")
                else:
                    print("\n[SIGNAL] Збалансований ринок")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Моніторинг завершено")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Аналіз обсягу за ціною (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # Згрупувати обсяг за інтервалами ціни (наприклад, діапазони по 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Округлити ціну до найближчого інтервалу
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Сортувати за ціною
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[ОБСЯГ ЗА ЦІНОЮ] {symbol} (інтервали по {pip_range} pip)\n")
        print(f"{'Діапазон цін':<20} {'Обсяг':<15} {'Стовпчик':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Показати перші 15 інтервалів
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Див. також

* [MarketBookAdd](./market_book_add.md) - Підписатися на оновлення DOM
* [MarketBookRelease](./market_book_release.md) - Скасувати підписку на DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Отримати поточні ціни tick
