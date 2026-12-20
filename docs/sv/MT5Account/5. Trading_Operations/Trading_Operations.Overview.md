# MT5Account - Handelsoperationer - Översikt

> Utför, modifiera och hantera affärer: skicka ordrar, stäng positioner, validera begäranden, beräkna marginal.

## 📁 Vad som finns här

### Orderutförande

* **[order_send](./order_send.md)** - skicka marknads- eller väntande ordrar.
* **[order_close](./order_close.md)** - stäng positioner eller ta bort väntande ordrar.
* **[order_modify](./order_modify.md)** - modifiera SL/TP, pris eller utgångsdatum.

### Ordervalidering och beräkning

* **[order_check](./order_check.md)** - validera ordrar före utförande.
* **[order_calc_margin](./order_calc_margin.md)** - beräkna nödvändig marginal.
* **[order_calc_profit](./order_calc_profit.md)** - beräkna potentiell vinst/förlust.

---

## 📚 Steg-för-steg-tutorials

**Obs:** alla handelsoperationer är asynkrona metoder. Se respektive metodsida för detaljerade exempel.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Exempel på orderutförande
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Mönster för att stänga positioner
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Exempel på SL/TP-modifiering
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Mönster för ordervalidering
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Exempel på marginalberäkning
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Exempel på vinst/förlust-beräkning

---

## 🧭 I klartext

* **order_send** -> **öppna positioner** eller lägg väntande ordrar (BUY, SELL, LIMIT, STOP).
* **order_close** -> **stäng positioner** helt eller delvis, eller ta bort väntande ordrar.
* **order_modify** -> **ändra SL/TP** eller modifiera parametrar för väntande ordrar.
* **order_check** -> **validera ordrar** innan de skickas (kontrollera marginal, parametrar).
* **order_calc_margin** -> **beräkna marginal** som krävs för planerade affärer.
* **order_calc_profit** -> **beräkna vinst/förlust** för planerade affärer (risk/reward-analys).

> Tumregel: **öppna** -> `order_send`; **stäng** -> `order_close`; **justera** -> `order_modify`; **validera** -> `order_check`; **planera marginal** -> `order_calc_margin`; **planera vinst** -> `order_calc_profit`.

---

## Snabbval

| Om du behöver...                                 | Använd              | Returnerar                 | Viktiga indata                      |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Öppna marknadsposition (BUY/SELL)                | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Lägg väntande order (LIMIT/STOP)                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Stäng position helt                              | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Stäng position delvis                            | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Ta bort väntande order                           | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Lägg till/modifiera Stop Loss eller Take Profit  | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Ändra pris på väntande order                     | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validera order innan den skickas                 | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (i OrderCheckRequest)                    |
| Beräkna marginal för planerad affär              | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Beräkna vinst/förlust för planerad affär         | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Obs: varje metod tar emot ett `request`-objekt; värdena i sista kolumnen är **fält inuti den begäran**, inte lösa metodargument.

---

## ℹ️ Korsreferenser och fallgropar

* **Returkoder:** kontrollera alltid `returned_code == 10009` för framgång (order_send/close), `== 0` för valideringsmetoder.
* **Asynkrona metoder:** alla handelsoperationer är asynkrona – använd `await`.
* **Automatisk återanslutning:** alla metoder har inbyggd återanslutning via `execute_with_reconnect`.
* **Volume = 0:** i `order_close` betyder volume=0 att hela positionen stängs.
* **Tickets:** `order_send` returnerar `deal` (deal-ID) och `order` (order-ticket); **ingen av dem är automatiskt ett position-ticket**. För att modifiera eller stänga en position, hämta dess `ticket` från `opened_orders().position_infos`.
* **Slippage:** ange lämplig slippage för marknadsordrar (t.ex. 20 points).
* **SL/TP = 0:** i `order_modify`, använd 0 för att ta bort SL eller TP.
* **Kontrollera före skickande:** använd alltid `order_check` före `order_send` för stora ordrar.
* **Marginalberäkning:** `order_check` inkluderar marginal, `order_calc_margin` beräknar endast marginal.
* **Vinstberäkning:** `order_calc_profit` beräknar potentiell vinst/förlust för risk/reward-analys.
* **Freeze level:** kan inte modifiera ordrar för nära marknadspriset (broker-inställning).
* **Minsta avstånd:** brokern kräver ett minsta avstånd från aktuellt pris för SL/TP.

---

## 🟢 Minimala kodsnuttar

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Skicka marknadsorder BUY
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
            print(f"[SUCCESS] Deal: #{result.deal}, Pris: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Stäng position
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
            volume=0,  # Stäng allt
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position stängd")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modifiera Stop Loss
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
            take_profit=0,  # 0 tar bort TP; för att behålla det, skicka dess aktuella värde
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL modifierad till {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Kontrollera order innan den skickas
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

        # Skapa en handelsbegäran
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Kontrollera först
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Marginal: ${check_result.mql_trade_check_result.margin:.2f}")

            # Skicka order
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
# Beräkna marginal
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
            print(f"Nödvändig marginal: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Komplett handelsflöde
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

        # 1. Beräkna marginal
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Marginal: ${margin_result.margin:.2f}")

        # 2. Kontrollera order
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
            print(f"[2] Kontroll misslyckades: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order giltig, fri marginal efter: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Skicka order
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Skickning misslyckades: {send_result.returned_code_description}")
            return

        print(f"[3] Order skickad! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modifiera för att lägga till SL/TP
        await asyncio.sleep(1)  # Vänta ett ögonblick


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
        print(f"[4] SL/TP tillagda: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Senare... stäng positionen
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position stängd")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Batch-operationer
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
        # Öppna flera positioner

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Vänta...
        await asyncio.sleep(10)

        # Stäng alla positioner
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

## 📚 Se även

* **Positioner:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hämta aktuella positioner
* **Historik:** [order_history](../3.%20Positions_Orders/order_history.md) - hämta orderhistorik
* **Konto:** [account_summary](../1.%20Account_Information/account_summary.md) - hämta kontots tillstånd
* **Priser:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hämta aktuella priser
