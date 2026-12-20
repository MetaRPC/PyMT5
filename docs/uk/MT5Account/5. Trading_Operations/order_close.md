# Закриття позиції або ордера

> **Запит:** Закрити ринкову позицію або видалити відкладений ордер.

**Інформація про API:**

* **Python API:** `MT5Account.order_close(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.TradingHelper`
* **Proto-визначення:** `OrderClose` (визначено у `mt5-term-api-trading-helper.proto`)
* **Enums у цьому методі:** 1 enum з 3 константами (1 вихідний)

### RPC

* **Сервіс:** `mt5_term_api.TradingHelper`
* **Метод:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Низькорівневий клієнт (згенерований):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Лише найважливіше

* **Що це.** Закриває ринкові позиції або видаляє відкладені ордери.
* **Навіщо це потрібно.** Вийти з позицій або скасувати відкладені ордери.
* **Часткове закриття.** Встановіть volume < обсягу позиції, щоб закрити частково, або 0, щоб закрити все.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Закривати ринкові позиції повністю або частково
* Видаляти відкладені ордери
* Швидко виходити зі збиткових позицій
* Фіксувати прибуток на прибуткових позиціях
* Скасовувати невиконані відкладені ордери


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Асинхронно закриває ринковий або відкладений ордер.

        Returns:
            OrderCloseData: Результат закриття та коди повернення.
        """
```

**Повідомлення запиту:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Тикет ордера/позиції для закриття
  double volume = 2;      // Обсяг для закриття (0 = закрити все)
  int32 slippage = 5;     // Максимальний slippage у points
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Запит на закриття (див. поля вище)            |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

---

## ⬆️ Вихідні дані

Повертає об'єкт `OrderCloseData`.

**Поля `OrderCloseData`:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Код повернення (10009 = успіх)       |
| `returned_string_code`        | `string`  | Код повернення у вигляді рядка       |
| `returned_code_description`   | `string`  | Опис коду повернення                 |
| `close_mode`                  | `int32`   | Використаний режим закриття          |

---

## 🧱 Пов'язані enums (з proto)

### `MRPC_ORDER_CLOSE_MODE`

Використовується у `OrderCloseData` для позначення режиму закриття.

| Constant Name                      | Value | Description                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Повне закриття позиції               |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Часткове закриття позиції            |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Видалення відкладеного ордера        |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Доступ до значень enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OrderClose - Як це працює](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Код повернення:** Завжди перевіряйте `returned_code == 10009`, щоб підтвердити успіх.
* **Закрити все:** Встановіть `volume = 0`, щоб закрити всю позицію.
* **Часткове закриття:** Встановіть `volume` на конкретну величину, щоб закрити частково.
* **Slippage:** Встановлюйте відповідний slippage для ринкових позицій, щоб дозволити рух ціни.
* **Відкладені ордери:** Slippage ігнорується під час закриття відкладених ордерів.
* **Номер тикета:** Щоб закрити **позицію**, використовуйте тикет позиції (`opened_orders().position_infos`); щоб видалити **відкладений ордер** — тикет ордера (`opened_orders().opened_orders`). Це не `deal` з `order_send`.
  
---

## 🔗 Приклади використання

### 1) Закриття всієї позиції

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Закрити позицію з тикетом 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = закрити все
            slippage=20  # Максимальний slippage 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Позицію закрито!")
            print(f"  Режим: {result.close_mode}")
        else:
            print(f"[FAILED] Код: {result.returned_code}")
            print(f"  Опис: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Закриття всіх відкритих позицій

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Отримати всі відкриті позиції
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Закрити кожну позицію
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Закрити все
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Позиція #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Позиція #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Закрито: {closed_count}, Не вдалося: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Часткове закриття позиції

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Закрити половину позиції обсягом 0.10 лоту
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Закрити 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Часткове закриття виконано!")
            print(f"  Закритий обсяг: 0.05 lots")
            print(f"  Залишок: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Видалення відкладеного ордера

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Видалити відкладений ордер
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage не використовується для відкладених ордерів
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Відкладений ордер видалено!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Закриття позицій за символом

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Отримати всі відкриті позиції
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Закрити позиції для конкретного символу
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] Позиція {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Закрито: {len(closed)}, Не вдалося: {len(failed)}")

    finally:
        await account.channel.close()

# Закрити всі позиції EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Закриття з повторними спробами та обробкою помилок

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Перед (повторним) надсиланням закриття переконайтеся, що позиція все ще відкрита
            # (захист від уже закритого або застарілого тикета).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Позиція #{ticket} більше не відкрита; нічого закривати.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Дозволити більший slippage для повторних спроб
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Позицію закрито зі спроби {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Код: {result.returned_code}")
                    print(f"  Опис: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Повторна спроба через 1 секунду...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[ВІДМОВА] Не вдалося закрити позицію після {max_retries} спроб")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Див. також

* [OrderSend](./order_send.md) - Відкрити позиції
* [OrderModify](./order_modify.md) - Змінити позиції/ордери
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Отримати відкриті позиції
