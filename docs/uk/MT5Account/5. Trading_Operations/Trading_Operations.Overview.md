# MT5Account - Торгові операції - Огляд

> Виконуйте, змінюйте та керуйте угодами: надсилайте ордери, закривайте позиції, перевіряйте запити, обчислюйте маржу.

## 📁 Що тут міститься

### Виконання ордерів

* **[order_send](./order_send.md)** - надсилання ринкових або відкладених ордерів.
* **[order_close](./order_close.md)** - закриття позицій або видалення відкладених ордерів.
* **[order_modify](./order_modify.md)** - змінення SL/TP, ціни або терміну дії.

### Перевірка та обчислення ордерів

* **[order_check](./order_check.md)** - перевірка ордерів перед виконанням.
* **[order_calc_margin](./order_calc_margin.md)** - обчислення необхідної маржі.
* **[order_calc_profit](./order_calc_profit.md)** - обчислення потенційного прибутку/збитку.

---

## 📚 Покрокові туторіали

**Примітка:** Усі торгові операції є асинхронними методами. Перегляньте сторінки окремих методів для детальних прикладів.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Приклади виконання ордерів
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Патерни закриття позицій
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Приклади змінення SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Патерни перевірки ордерів
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Приклади обчислення маржі
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Приклади обчислення прибутку/збитку

---

## 🧭 Простими словами

* **order_send** -> **відкрити позиції** або розмістити відкладені ордери (BUY, SELL, LIMIT, STOP).
* **order_close** -> **закрити позиції** повністю або частково, або видалити відкладені ордери.
* **order_modify** -> **змінити SL/TP** або змінити параметри відкладених ордерів.
* **order_check** -> **перевірити ордери** перед надсиланням (перевірити маржу, параметри).
* **order_calc_margin** -> **обчислити маржу**, необхідну для запланованих угод.
* **order_calc_profit** -> **обчислити прибуток/збиток** для запланованих угод (аналіз ризик/винагорода).

> Практичне правило: **відкрити** -> `order_send`; **закрити** -> `order_close`; **налаштувати** -> `order_modify`; **перевірити** -> `order_check`; **спланувати маржу** -> `order_calc_margin`; **спланувати прибуток** -> `order_calc_profit`.

---

## Швидкий вибір

| Якщо вам потрібно...                             | Використати         | Повертає                   | Ключові вхідні дані                 |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Відкрити ринкову позицію (BUY/SELL)              | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Розмістити відкладений ордер (LIMIT/STOP)        | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Закрити позицію повністю                         | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Закрити позицію частково                         | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Видалити відкладений ордер                       | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Додати/змінити Stop Loss або Take Profit         | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Змінити ціну відкладеного ордера                 | `order_modify`      | OrderModifyData            | ticket, price                       |
| Перевірити ордер перед надсиланням               | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| Обчислити маржу для запланованої угоди           | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Обчислити прибуток/збиток для запланованої угоди | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Примітка: кожен метод отримує об'єкт `request`; значення в останньому стовпці — це **поля всередині цього запиту**, а не окремі аргументи методу.

---

## ℹ️ Перехресні посилання та підводні камені

* **Коди повернення:** Завжди перевіряйте `returned_code == 10009` для успіху (order_send/close), `== 0` для методів перевірки.
* **Асинхронні методи:** Усі торгові операції асинхронні - використовуйте `await`.
* **Автоматичне перепідключення:** Усі методи мають вбудоване перепідключення через `execute_with_reconnect`.
* **Volume = 0:** У `order_close` volume=0 означає закрити всю позицію.
* **Tickets:** `order_send` повертає `deal` (ID угоди) та `order` (тикет ордера); **жоден з них не є автоматично тикетом позиції**. Щоб змінити або закрити позицію, отримайте її `ticket` з `opened_orders().position_infos`.
* **Slippage:** Встановлюйте відповідний slippage для ринкових ордерів (наприклад, 20 points).
* **SL/TP = 0:** У `order_modify` використовуйте 0, щоб видалити SL або TP.
* **Перевіряйте перед надсиланням:** Завжди використовуйте `order_check` перед `order_send` для великих ордерів.
* **Обчислення маржі:** `order_check` включає маржу, `order_calc_margin` лише обчислює маржу.
* **Обчислення прибутку:** `order_calc_profit` обчислює потенційний прибуток/збиток для аналізу ризик/винагорода.
* **Freeze level:** Неможливо змінити ордери, розташовані надто близько до ринкової ціни (налаштування брокера).
* **Мінімальна відстань:** Брокер встановлює мінімальну відстань від поточної ціни для SL/TP.

---

## 🟢 Мінімальні фрагменти

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Надіслати ринковий ордер BUY
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Deal: #{result.deal}, Ціна: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Закрити позицію
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Закрити все
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Позицію закрито")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Змінити Stop Loss
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 видаляє TP; щоб зберегти його, передайте його поточне значення
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL змінено на {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Перевірити ордер перед надсиланням
async def check_and_send():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # Створити торговий запит
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Спочатку перевірити
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Маржа: ${check_result.mql_trade_check_result.margin:.2f}")

            # Надіслати ордер
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Обчислити маржу
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Необхідна маржа: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Повний торговий процес
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Обчислити маржу
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Маржа: ${margin_result.margin:.2f}")

        # 2. Перевірити ордер
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Перевірка не пройдена: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Ордер дійсний, вільна маржа після: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Надіслати ордер
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Надсилання не пройдено: {send_result.returned_code_description}")
            return

        print(f"[3] Ордер надіслано! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Змінити, щоб додати SL/TP
        await asyncio.sleep(1)  # Зачекати мить


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP додано: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Пізніше... закрити позицію
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Позицію закрито")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Пакетні операції
async def batch_operations():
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
        # Відкрити кілька позицій

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"Позиція {symbol}"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Зачекати...
        await asyncio.sleep(10)

        # Закрити всі позиції
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Див. також

* **Позиції:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - отримати поточні позиції
* **Історія:** [order_history](../3.%20Positions_Orders/order_history.md) - отримати історію ордерів
* **Рахунок:** [account_summary](../1.%20Account_Information/account_summary.md) - отримати стан рахунку
* **Ціни:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - отримати поточні ціни
