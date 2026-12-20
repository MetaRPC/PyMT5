# Змінення ордера або позиції

> **Запит:** Змінити Stop Loss, Take Profit, ціну або термін дії ордера/позиції.

**Інформація про API:**

* **Python API:** `MT5Account.order_modify(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.TradingHelper`
* **Proto-визначення:** `OrderModify` (визначено у `mt5-term-api-trading-helper.proto`)
* **Enums у цьому методі:** 1 enum з 4 константами (1 вхідний)

### RPC

* **Сервіс:** `mt5_term_api.TradingHelper`
* **Метод:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Низькорівневий клієнт (згенерований):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Лише найважливіше

* **Що це.** Змінює SL/TP, ціну або термін дії наявних ордерів/позицій.
* **Навіщо це потрібно.** Коригувати рівні управління ризиками або параметри відкладених ордерів.
* **Встановіть нуль.** Використовуйте 0, щоб видалити SL або TP.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Додавати або змінювати рівні Stop Loss
* Додавати або змінювати рівні Take Profit
* Змінювати ціни відкладених ордерів
* Оновлювати терміни дії ордерів
* Коригувати trailing stops
* Видаляти SL/TP (встановити 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Асинхронно змінює наявний ордер або позицію.

        Returns:
            OrderModifyData: Відповідь з оновленою інформацією про ордер/угоду.
        """
```

**Повідомлення запиту:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Тикет ордера/позиції для змінення
  double stop_loss = 2;                          // Нова ціна Stop Loss (0 = видалити)
  double take_profit = 3;                        // Нова ціна Take Profit (0 = видалити)
  double price = 4;                              // Нова ціна (для відкладених ордерів)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // Новий тип терміну дії
  google.protobuf.Timestamp expiration_time = 6;       // Новий час закінчення терміну дії
  double stop_limit = 8;                         // Нова ціна stop limit
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Запит на змінення (див. поля вище)            |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

---

## ⬆️ Вихідні дані

Повертає об'єкт `OrderModifyData`.

**Поля `OrderModifyData`:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Код повернення (10009 = успіх)       |
| `returned_string_code`        | `string`  | Код повернення у вигляді рядка       |
| `returned_code_description`   | `string`  | Опис коду повернення                 |
| `deal`                        | `uint64`  | Тикет угоди (якщо виконано)          |
| `order`                       | `uint64`  | Тикет ордера                         |
| `volume`                      | `double`  | Обсяг                                |
| `price`                       | `double`  | Ціна виконання                       |
| `bid`                         | `double`  | Поточна ціна bid                     |
| `ask`                         | `double`  | Поточна ціна ask                     |
| `comment`                     | `string`  | Коментар брокера                     |
| `request_id`                  | `uint64`  | ID запиту                            |
| `ret_code_external`           | `uint32`  | Зовнішній код повернення             |

---

## 🧱 Пов'язані enums (з proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Використовується у `OrderModifyRequest` для визначення типу терміну дії.

| Constant Name                   | Value | Description                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Дійсний до скасування                |
| `TMT5_ORDER_TIME_DAY`           | 1     | Дійсний до кінця поточного торгового дня        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Дійсний до вказаної дати             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Дійсний до вказаного дня             |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Доступ до значень enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OrderModify - Як це працює](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Нуль для видалення:** Встановіть `stop_loss=0` або `take_profit=0`, щоб видалити їх.
* **Збереження рівня:** Оскільки 0 видаляє рівень, щоб змінити один і зберегти інший, повторно надішліть поточне значення того, який хочете зберегти (прочитайте його з `opened_orders().position_infos`).
* **Tickets:** Для позиції використовуйте тикет позиції; для відкладеного ордера — тикет ордера. `deal` з `order_send` сам по собі не є тикетом позиції.
* **Відкладені ордери:** Можна змінювати ціну та термін дії відкладених ордерів.
* **Ринкові позиції:** Для ринкових позицій можна змінювати лише SL/TP.
* **Мінімальна відстань:** Брокер встановлює мінімальну відстань від поточної ціни для SL/TP.
* **Freeze level:** Неможливо змінити ордери, розташовані надто близько до ринкової ціни (налаштування брокера).

---

## 🔗 Приклади використання

### 1) Додавання Stop Loss до позиції

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # Отримати поточну ціну
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Встановити SL на 50 pips нижче поточної ціни
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Змінити позицію, щоб додати SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 видаляє TP (щоб зберегти, передайте його поточне значення)
            price=0         # Не використовується для ринкових позицій
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss додано на {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Змінення одночасно SL і TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # Отримати поточну ціну
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 pips (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP змінено!")
        print(f"  Новий SL: {new_sl:.5f}")
        print(f"  Новий TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Видалення Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Встановити SL на 0, щоб видалити його
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Видалити SL
            take_profit=0,   # 0 видаляє TP (щоб зберегти, передайте його поточне значення)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss видалено!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Змінення ціни відкладеного ордера

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # Отримати поточну ціну
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Нова ціна BUY LIMIT (на 15 pips нижче поточної)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Тикет відкладеного ордера
            stop_loss=0,
            take_profit=0,
            price=new_price  # Нова ціна входу
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Ціну відкладеного ордера оновлено до {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Реалізація trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Отримати поточну ціну
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Обчислити новий SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Оновлювати лише якщо новий SL вищий (для BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL оновлено до {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Перевіряти щосекунди

    except KeyboardInterrupt:
        print("\nTrailing stop зупинено")

    finally:
        await account.channel.close()

# Trailing stop на 30 pips позаду ціни
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss у точці беззбитковості (Break-even)

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Отримати деталі позиції
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Позицію #{ticket} не знайдено")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Прибуток у pips залежить від напрямку позиції
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Перемістити SL у точку беззбитковості
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Встановити SL на ціну входу
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL переміщено на ціну входу {entry_price:.5f}")
            print(f"  Поточний прибуток: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Прибуток {profit_pips:.1f} pips < тригер {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Перемістити в точку беззбитковості, коли прибуток досягне 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Див. також

* [OrderSend](./order_send.md) - Відкрити позиції
* [OrderClose](./order_close.md) - Закрити позиції
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Отримати деталі позиції
