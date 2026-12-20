# MT5Account - Handelsoperaties - Overzicht

> Voer trades uit, wijzig en beheer ze: verzend orders, sluit posities, valideer verzoeken, bereken marge.

## 📁 Wat staat hier

### Order-uitvoering

* **[order_send](./order_send.md)** - market- of pending orders verzenden.
* **[order_close](./order_close.md)** - posities sluiten of pending orders verwijderen.
* **[order_modify](./order_modify.md)** - SL/TP, prijs of vervaldatum wijzigen.

### Ordervalidatie & -berekening

* **[order_check](./order_check.md)** - orders valideren vóór uitvoering.
* **[order_calc_margin](./order_calc_margin.md)** - de vereiste marge berekenen.
* **[order_calc_profit](./order_calc_profit.md)** - potentiële winst/verlies berekenen.

---

## 📚 Stapsgewijze tutorials

**Opmerking:** alle handelsoperaties zijn async-methoden. Bekijk de pagina's van de afzonderlijke methoden voor gedetailleerde voorbeelden.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Voorbeelden van order-uitvoering
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Patronen voor het sluiten van posities
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Voorbeelden van SL/TP-wijziging
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Patronen voor ordervalidatie
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Voorbeelden van margeberekening
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Voorbeelden van winst-/verliesberekening

---

## 🧭 In gewone taal

* **order_send** -> **posities openen** of pending orders plaatsen (BUY, SELL, LIMIT, STOP).
* **order_close** -> **posities sluiten**, volledig of gedeeltelijk, of pending orders verwijderen.
* **order_modify** -> **SL/TP wijzigen** of parameters van pending orders aanpassen.
* **order_check** -> **orders valideren** vóór het verzenden (marge, parameters controleren).
* **order_calc_margin** -> de **marge berekenen** die voor geplande trades nodig is.
* **order_calc_profit** -> **winst/verlies berekenen** voor geplande trades (risico-/rendementsanalyse).

> Vuistregel: **openen** -> `order_send`; **sluiten** -> `order_close`; **aanpassen** -> `order_modify`; **valideren** -> `order_check`; **marge plannen** -> `order_calc_margin`; **winst plannen** -> `order_calc_profit`.

---

## Snel kiezen

| Als je nodig hebt...                             | Gebruik             | Geeft terug                | Belangrijkste invoer                |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Market-positie openen (BUY/SELL)                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Pending order plaatsen (LIMIT/STOP)              | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Positie volledig sluiten                         | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Positie gedeeltelijk sluiten                     | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Pending order verwijderen                        | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss of Take Profit toevoegen/wijzigen      | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Prijs van pending order wijzigen                 | `order_modify`      | OrderModifyData            | ticket, price                       |
| Order valideren vóór het verzenden               | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| Marge berekenen voor een geplande trade          | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Winst/verlies berekenen voor een geplande trade  | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Opmerking: elke methode ontvangt een `request`-object; de waarden in de laatste kolom zijn **velden binnen dat verzoek**, geen losse methode-argumenten.

---

## ℹ️ Kruisverwijzingen & valkuilen

* **Returncodes:** controleer altijd `returned_code == 10009` voor succes (order_send/close), `== 0` voor validatiemethoden.
* **Async-methoden:** alle handelsoperaties zijn async - gebruik `await`.
* **Automatische herverbinding:** alle methoden hebben ingebouwde herverbinding via `execute_with_reconnect`.
* **Volume = 0:** in `order_close` betekent volume=0 de volledige positie sluiten.
* **Tickets:** `order_send` geeft `deal` (deal-ID) en `order` (order-ticket) terug; **geen van beide is automatisch een positie-ticket**. Om een positie te wijzigen of te sluiten, haal je het `ticket` ervan op uit `opened_orders().position_infos`.
* **Slippage:** stel een passende slippage in voor market-orders (bijv. 20 points).
* **SL/TP = 0:** gebruik in `order_modify` de waarde 0 om SL of TP te verwijderen.
* **Controleren vóór het verzenden:** gebruik altijd `order_check` vóór `order_send` voor grote orders.
* **Margeberekening:** `order_check` omvat de marge, `order_calc_margin` berekent alleen de marge.
* **Winstberekening:** `order_calc_profit` berekent de potentiële winst/verlies voor risico-/rendementsanalyse.
* **Freeze level:** je kunt orders die te dicht bij de marktprijs liggen niet wijzigen (broker-instelling).
* **Minimale afstand:** de broker handhaaft een minimale afstand tot de huidige prijs voor SL/TP.

---

## 🟢 Minimale fragmenten

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Market BUY-order verzenden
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
            print(f"[SUCCESS] Deal: #{result.deal}, Prijs: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Een positie sluiten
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
            volume=0,  # Alles sluiten
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Positie gesloten")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss wijzigen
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
            take_profit=0,  # 0 verwijdert de TP; geef de huidige waarde door om hem te behouden
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL gewijzigd naar {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Een order controleren vóór het verzenden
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

        # Een trade-request aanmaken
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Eerst controleren
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Marge: ${check_result.mql_trade_check_result.margin:.2f}")

            # De order verzenden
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
# De marge berekenen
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
            print(f"Vereiste marge: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Volledige handels-workflow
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

        # 1. De marge berekenen
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Marge: ${margin_result.margin:.2f}")

        # 2. De order controleren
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
            print(f"[2] Controle mislukt: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order geldig, vrije marge daarna: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. De order verzenden
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Verzenden mislukt: {send_result.returned_code_description}")
            return

        print(f"[3] Order verzonden! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Wijzigen om SL/TP toe te voegen
        await asyncio.sleep(1)  # Even wachten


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
        print(f"[4] SL/TP toegevoegd: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Later... de positie sluiten
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Positie gesloten")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Batch-operaties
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
        # Meerdere posities openen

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

        # Wachten...
        await asyncio.sleep(10)

        # Alle posities sluiten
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

## 📚 Zie ook

* **Posities:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - huidige posities ophalen
* **Historie:** [order_history](../3.%20Positions_Orders/order_history.md) - orderhistorie ophalen
* **Account:** [account_summary](../1.%20Account_Information/account_summary.md) - accountstatus ophalen
* **Prijzen:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - huidige prijzen ophalen
