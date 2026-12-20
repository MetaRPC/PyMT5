# Скасування підписки на глибину ринку

> **Запит:** Скасувати підписку на оновлення глибини ринку (книги ордерів) для символу.

**Інформація про API:**

* **Python API:** `MT5Account.market_book_release(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.MarketInfo`
* **Proto-визначення:** `MarketBookRelease` (визначено у `mt5-term-api-market-info.proto`)
* **Enums у цьому методі:** 0 enums (простий булевий результат)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Низькорівневий клієнт (згенерований):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Закриває глибину ринку (DOM) для символу та скасовує підписку на оновлення.

        Returns:
            MarketBookReleaseData: Результат скасування підписки.
        """
```

**Повідомлення запиту:**

```protobuf
MarketBookReleaseRequest {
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

Повертає об'єкт `MarketBookReleaseData`.

**Поля `MarketBookReleaseData`:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, якщо скасування підписки було успішним|

---

## 💬 Лише найважливіше

* **Що це.** Скасовує підписку на ринкові дані рівня 2 (книга ордерів) для символу.
* **Навіщо це потрібно.** Звільнити ресурси та припинити отримання оновлень DOM, коли вони більше не потрібні.
* **Найкраща практика.** Завжди викликайте, коли закінчите моніторинг DOM, щоб звільнити ресурси.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Скасувати підписку на оновлення DOM
* Звільнити системні ресурси
* Виконати очищення після аналізу DOM
* Припинити моніторинг глибини ринку
* Керувати життєвим циклом підписки
* Зменшити використання пропускної здатності

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[MarketBookRelease - Як це працює](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Очищення ресурсів:** Завжди викликайте це, коли закінчите моніторинг DOM.
* **Немає помилки, якщо немає підписки:** Безпечно викликати, навіть якщо наразі немає активної підписки.
* **За кожним символом окремо:** Кожен символ потрібно звільняти окремо.
* **У парі з add:** Кожен `market_book_add` повинен мати відповідний `market_book_release`.
* **Очищення сесії:** Підписки зберігаються, доки їх явно не скасовано або доки не завершиться сесія.
* **Перевіряйте успіх:** Завжди перевіряйте `closed_successfully == True`.

---

## 🔗 Приклади використання

### 1) Базове скасування підписки

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # Підписка на DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] DOM {symbol}")

        # Виконати певний аналіз...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} рівнів DOM")

        # Скасувати підписку після завершення
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] DOM {symbol} звільнено")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Патерн контекстного менеджера

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Контекстний менеджер для автоматичного очищення підписки DOM"""
    try:
        # Підписатися
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Не вдалося підписатися на DOM {symbol}")

        print(f"[SUBSCRIBED] DOM {symbol}")
        yield
    finally:
        # Завжди звільняти при виході
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM {symbol}")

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
        async with dom_subscription(account, "EURUSD"):
            # DOM тут активний
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} рівнів DOM")
        # DOM автоматично звільняється тут

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Звільнення кількох символів

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Підписка на кілька символів
        print("[SUBSCRIBING] На кілька символів...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} підписано")

        # Виконати аналіз...
        await asyncio.sleep(5)

        # Звільнити всі символи
        print("\n[RELEASING] Усі підписки...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} звільнено")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Обробка помилок та очищення

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Підписатися
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Не вдалося підписатися на {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] DOM {symbol}")

        # Виконати аналіз
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} рівнів")

    except ApiExceptionMT5 as e:
        print(f"[ПОМИЛКА API] {e}")

    except Exception as e:
        print(f"[ERROR] Неочікувана помилка: {e}")

    finally:
        # Завжди очищати, якщо є підписка
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] DOM {symbol} звільнено успішно")
                else:
                    print(f"[WARNING] Не вдалося звільнити DOM {symbol}")
            except Exception as e:
                print(f"[ПОМИЛКА ОЧИЩЕННЯ] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Клас-менеджер підписок

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Підписатися на DOM з відстеженням"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Не вдалося підписатися на {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Скасувати підписку на DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} немає серед активних підписок")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Залишилось: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Не вдалося скасувати підписку на {symbol}")
            return False

    async def release_all(self):
        """Звільнити всі активні підписки"""
        print(f"[RELEASING] Усі {len(self.active_subscriptions)} підписок...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Усі підписки звільнено")

    def list_active(self):
        """Перелічити всі активні підписки"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # Підписка на кілька символів
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Підписки: {manager.list_active()}")

        # Виконати аналіз...
        await asyncio.sleep(5)

        # Звільнити конкретний символ
        await manager.unsubscribe("GBPUSD")

        # Звільнити всі решту
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Допоміжна функція для тимчасового знімка DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Допоміжна функція для швидкого отримання знімка DOM з автоматичним очищенням.
    Підписатися -> Отримати дані -> Звільнити
    """
    try:
        # Підписатися
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Не вдалося підписатися на {symbol}")
            return None

        # Отримати дані DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Завжди звільняти
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Помилка очищення: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Отримання DOM {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Рівнів: {len(dom_data.mql_book_infos)}")
                print(f"  Обсяг BUY: {buy_volume:.2f} lots")
                print(f"  Обсяг SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Коротка пауза між знімками

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Див. також

* [MarketBookAdd](./market_book_add.md) - Підписатися на оновлення DOM
* [MarketBookGet](./market_book_get.md) - Отримати дані DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Керувати символами Market Watch
