# MT5Account - Handelsoperasjoner - Oversikt

> Utfør, endre og administrer handler: legg inn ordre, lukk posisjoner, valider forespørsler, beregn margin.

## 📁 Hva som ligger her

### Ordreutførelse

* **[order_send](./order_send.md)** - legg inn markedsordre eller ventende ordre.
* **[order_close](./order_close.md)** - lukk posisjoner eller slett ventende ordre.
* **[order_modify](./order_modify.md)** - endre SL/TP, pris eller utløp.

### Ordrevalidering og beregning

* **[order_check](./order_check.md)** - valider ordre før utførelse.
* **[order_calc_margin](./order_calc_margin.md)** - beregn nødvendig margin.
* **[order_calc_profit](./order_calc_profit.md)** - beregn potensiell fortjeneste/tap.

---

## 📚 Steg-for-steg-veiledninger

**Merknad:** Alle handelsoperasjoner er asynkrone metoder. Se de enkelte metodesidene for detaljerte eksempler.

* **[order_send](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_send_HOW.md)** - Eksempler på ordreutførelse
* **[order_close](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_close_HOW.md)** - Mønstre for å lukke posisjoner
* **[order_modify](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_modify_HOW.md)** - Eksempler på endring av SL/TP
* **[order_check](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_check_HOW.md)** - Mønstre for ordrevalidering
* **[order_calc_margin](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_margin_HOW.md)** - Eksempler på marginberegning
* **[order_calc_profit](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_profit_HOW.md)** - Eksempler på beregning av fortjeneste/tap

---

## 🧭 Enkelt forklart

* **order_send** -> **åpne posisjoner** eller legge inn ventende ordre (BUY, SELL, LIMIT, STOP).
* **order_close** -> **lukke posisjoner** helt eller delvis, eller slette ventende ordre.
* **order_modify** -> **endre SL/TP** eller endre parametere på ventende ordre.
* **order_check** -> **validere ordre** før de sendes (sjekk margin, parametere).
* **order_calc_margin** -> **beregne margin** som trengs for planlagte handler.
* **order_calc_profit** -> **beregne fortjeneste/tap** for planlagte handler (risiko/gevinst-analyse).

> Tommelfingerregel: **åpne** -> `order_send`; **lukke** -> `order_close`; **justere** -> `order_modify`; **validere** -> `order_check`; **planlegge margin** -> `order_calc_margin`; **planlegge fortjeneste** -> `order_calc_profit`.

---

## Raskt valg

| Hvis du trenger...                               | Bruk                | Returnerer                 | Viktige inndata                     |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Åpne markedsposisjon (BUY/SELL)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Legge inn ventende ordre (LIMIT/STOP)            | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Lukke posisjon helt                              | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Lukke posisjon delvis                            | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Slette ventende ordre                            | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Legge til/endre Stop Loss eller Take Profit      | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Endre pris på ventende ordre                     | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validere ordre før sending                       | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (i OrderCheckRequest)                    |
| Beregne margin for planlagt handel               | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Beregne fortjeneste/tap for planlagt handel      | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Merknad: hver metode tar imot et `request`-objekt; verdiene i siste kolonne er **felt inne i den forespørselen**, ikke løse metodeargumenter.

---

## ℹ️ Kryssreferanser og fallgruver

* **Returkoder:** Sjekk alltid `returned_code == 10009` for suksess (order_send/close), `== 0` for valideringsmetoder.
* **Asynkrone metoder:** Alle handelsoperasjoner er asynkrone - bruk `await`.
* **Automatisk ny tilkobling:** Alle metoder har innebygd ny tilkobling via `execute_with_reconnect`.
* **Volume = 0:** I `order_close` betyr volume=0 at hele posisjonen lukkes.
* **Tickets:** `order_send` returnerer `deal` (handel-ID) og `order` (ordre-ticket); **ingen av dem er automatisk en posisjons-ticket**. For å endre eller lukke en posisjon, hent `ticket` fra `opened_orders().position_infos`.
* **Slippage:** Sett passende slippage for markedsordre (f.eks. 20 punkter).
* **SL/TP = 0:** I `order_modify` bruker du 0 for å fjerne SL eller TP.
* **Sjekk før sending:** Bruk alltid `order_check` før `order_send` for store ordre.
* **Marginberegning:** `order_check` inkluderer margin, `order_calc_margin` beregner bare margin.
* **Fortjenesteberegning:** `order_calc_profit` beregner potensiell fortjeneste/tap for risiko/gevinst-analyse.
* **Freeze-nivå:** Du kan ikke endre ordre som ligger for nær markedsprisen (broker-innstilling).
* **Minste avstand:** Broker krever minste avstand fra gjeldende pris for SL/TP.

---

## 🟢 Minimale utdrag

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Send markedsordre BUY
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
            print(f"[SUCCESS] Handel: #{result.deal}, Pris: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Lukk posisjon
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
            volume=0,  # Lukk alt
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posisjonen er lukket")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Endre Stop Loss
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
            take_profit=0,  # 0 fjerner TP; for å beholde den, send gjeldende verdi
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL endret til {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Sjekk ordre før sending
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

        # Opprett handelsforespørsel
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Sjekk først
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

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
                print(f"[SUCCESS] Handel: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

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
            print(f"Nødvendig margin: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Komplett handelsflyt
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

        # 2. Sjekk ordre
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
            print(f"[2] Sjekken feilet: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Ordren er gyldig, ledig margin etterpå: ${check_result.mql_trade_check_result.free_margin:.2f}")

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
            print(f"[3] Sending feilet: {send_result.returned_code_description}")
            return

        print(f"[3] Ordren er sendt! Handel: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Endre for å legge til SL/TP
        await asyncio.sleep(1)  # Vent et øyeblikk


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
        print(f"[4] SL/TP lagt til: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Senere... lukk posisjonen
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Posisjonen er lukket")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Masseoperasjoner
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
        # Åpne flere posisjoner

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

        # Vent...
        await asyncio.sleep(10)

        # Lukk alle posisjoner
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

## 📚 Se også

* **Posisjoner:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hent gjeldende posisjoner
* **Historikk:** [order_history](../3.%20Positions_Orders/order_history.md) - hent ordrehistorikk
* **Konto:** [account_summary](../1.%20Account_Information/account_summary.md) - hent kontotilstand
* **Priser:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hent gjeldende priser
