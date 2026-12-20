# MT5Account - Handelsoperationer - Oversigt

> Udfør, modificer og administrer handler: send ordrer, luk positioner, valider anmodninger, beregn margin.

## 📁 Hvad findes her

### Ordreudførelse

* **[order_send](./order_send.md)** - send markeds- eller afventende ordrer.
* **[order_close](./order_close.md)** - luk positioner eller slet afventende ordrer.
* **[order_modify](./order_modify.md)** - modificer SL/TP, pris eller udløb.

### Ordrevalidering og -beregning

* **[order_check](./order_check.md)** - valider ordrer før udførelse.
* **[order_calc_margin](./order_calc_margin.md)** - beregn påkrævet margin.
* **[order_calc_profit](./order_calc_profit.md)** - beregn potentiel fortjeneste/tab.

---

## 📚 Trin-for-trin-vejledninger

**Bemærk:** Alle handelsoperationer er async-metoder. Se de enkelte metodesider for detaljerede eksempler.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Eksempler på ordreudførelse
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Mønstre for lukning af positioner
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Eksempler på SL/TP-modifikation
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Mønstre for ordrevalidering
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Eksempler på marginberegning
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Eksempler på fortjeneste-/tabsberegning

---

## 🧭 På almindeligt dansk

* **order_send** -> **åbn positioner** eller placer afventende ordrer (BUY, SELL, LIMIT, STOP).
* **order_close** -> **luk positioner** helt eller delvist, eller slet afventende ordrer.
* **order_modify** -> **ændr SL/TP** eller modificer parametre for afventende ordrer.
* **order_check** -> **valider ordrer** før afsendelse (tjek margin, parametre).
* **order_calc_margin** -> **beregn margin** påkrævet for planlagte handler.
* **order_calc_profit** -> **beregn fortjeneste/tab** for planlagte handler (risiko/reward-analyse).

> Tommelfingerregel: **åbn** -> `order_send`; **luk** -> `order_close`; **juster** -> `order_modify`; **valider** -> `order_check`; **planlæg margin** -> `order_calc_margin`; **planlæg fortjeneste** -> `order_calc_profit`.

---

## Hurtigt valg

| Hvis du har brug for...                          | Brug                | Returnerer                 | Vigtige input                       |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Åbne markedsposition (BUY/SELL)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Placere afventende ordre (LIMIT/STOP)            | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Lukke position helt                              | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Lukke position delvist                           | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Slette afventende ordre                          | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Tilføje/modificere Stop Loss eller Take Profit   | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Ændre pris på afventende ordre                   | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validere ordre før afsendelse                    | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (i OrderCheckRequest)                    |
| Beregne margin for planlagt handel              | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Beregne fortjeneste/tab for planlagt handel      | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Bemærk: hver metode modtager et `request`-objekt; værdierne i sidste kolonne er **felter inde i den anmodning**, ikke løse metodeargumenter.

---

## ℹ️ Krydsreferencer og faldgruber

* **Returkoder:** Tjek altid `returned_code == 10009` for succes (order_send/close), `== 0` for valideringsmetoder.
* **Async-metoder:** Alle handelsoperationer er async - brug `await`.
* **Automatisk genopkobling:** Alle metoder har indbygget genopkobling via `execute_with_reconnect`.
* **Volume = 0:** I `order_close` betyder volume=0, at hele positionen lukkes.
* **Tickets:** `order_send` returnerer `deal` (deal-ID) og `order` (ordre-ticket); **ingen af dem er automatisk et positions-ticket**. For at modificere eller lukke en position skal du hente dens `ticket` fra `opened_orders().position_infos`.
* **Slippage:** Angiv passende slippage for markedsordrer (f.eks. 20 points).
* **SL/TP = 0:** I `order_modify` bruges 0 til at fjerne SL eller TP.
* **Tjek før afsendelse:** Brug altid `order_check` før `order_send` for store ordrer.
* **Marginberegning:** `order_check` inkluderer margin, `order_calc_margin` beregner kun margin.
* **Fortjenesteberegning:** `order_calc_profit` beregner potentiel fortjeneste/tab til risiko/reward-analyse.
* **Freeze level:** Kan ikke modificere ordrer for tæt på markedsprisen (broker-indstilling).
* **Min. afstand:** Brokeren håndhæver en minimumsafstand fra den aktuelle pris for SL/TP.

---

## 🟢 Minimale snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Send markeds-BUY-ordre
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
            print(f"[SUCCES] Deal: #{result.deal}, Pris: {result.price}")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Luk position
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
            volume=0,  # Luk alt
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] Position lukket")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modificer Stop Loss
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
            take_profit=0,  # 0 fjerner TP; for at beholde den skal du sende dens aktuelle værdi
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCES] SL ændret til {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Tjek ordre før afsendelse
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

        # Opret handelsanmodning
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Tjek først
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[GYLDIG] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Send ordre
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCES] Deal: #{send_result.deal}")
        else:
            print(f"[UGYLDIG] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Beregn margin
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
            print(f"Påkrævet margin: ${result.margin:,.2f}")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Komplet handelsforløb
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

        # 1. Beregn margin
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. Tjek ordre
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
            print(f"[2] Tjek mislykkedes: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Ordre gyldig, fri margin efter: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Send ordre
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Afsendelse mislykkedes: {send_result.returned_code_description}")
            return

        print(f"[3] Ordre sendt! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modificer for at tilføje SL/TP
        await asyncio.sleep(1)  # Vent et øjeblik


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
        print(f"[4] SL/TP tilføjet: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Senere... luk position
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position lukket")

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
        # Åbn flere positioner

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
                print(f"[ÅBNET] {symbol}: #{result.deal}")

        # Vent...
        await asyncio.sleep(10)

        # Luk alle positioner
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[LUKKET] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Se også

* **Positioner:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hent aktuelle positioner
* **Historik:** [order_history](../3.%20Positions_Orders/order_history.md) - hent ordrehistorik
* **Konto:** [account_summary](../1.%20Account_Information/account_summary.md) - hent kontotilstand
* **Priser:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hent aktuelle priser
