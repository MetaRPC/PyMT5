# MT5Account - Trading-Operationen - Übersicht

> Trades ausführen, ändern und verwalten: Orders senden, Positionen schließen, Anfragen validieren, Margin berechnen.

## 📁 Was sich hier befindet

### Order-Ausführung

* **[order_send](./order_send.md)** - Market- oder Pending-Orders senden.
* **[order_close](./order_close.md)** - Positionen schließen oder Pending-Orders löschen.
* **[order_modify](./order_modify.md)** - SL/TP, Preis oder Verfall ändern.

### Order-Validierung & Berechnung

* **[order_check](./order_check.md)** - Orders vor der Ausführung validieren.
* **[order_calc_margin](./order_calc_margin.md)** - erforderliche Margin berechnen.
* **[order_calc_profit](./order_calc_profit.md)** - potenziellen Gewinn/Verlust berechnen.

---

## 📚 Schritt-für-Schritt-Anleitungen

**Hinweis:** Alle Trading-Operationen sind async-Methoden. Ausführliche Beispiele findest du auf den Seiten der einzelnen Methoden.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Beispiele zur Order-Ausführung
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Muster zum Schließen von Positionen
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Beispiele zur SL/TP-Änderung
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Muster zur Order-Validierung
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Beispiele zur Margin-Berechnung
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Beispiele zur Gewinn/Verlust-Berechnung

---

## 🧭 In einfachen Worten

* **order_send** -> **Positionen öffnen** oder Pending-Orders platzieren (BUY, SELL, LIMIT, STOP).
* **order_close** -> **Positionen schließen** vollständig oder teilweise, oder Pending-Orders löschen.
* **order_modify** -> **SL/TP ändern** oder Parameter einer Pending-Order ändern.
* **order_check** -> **Orders validieren** vor dem Senden (Margin, Parameter prüfen).
* **order_calc_margin** -> **Margin berechnen**, die für geplante Trades erforderlich ist.
* **order_calc_profit** -> **Gewinn/Verlust berechnen** für geplante Trades (Risiko/Rendite-Analyse).

> Faustregel: **öffnen** -> `order_send`; **schließen** -> `order_close`; **anpassen** -> `order_modify`; **validieren** -> `order_check`; **Margin planen** -> `order_calc_margin`; **Gewinn planen** -> `order_calc_profit`.

---

## Schnellauswahl

| Wenn du brauchst...                              | Verwende            | Gibt zurück                | Wichtige Eingaben                   |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Market-Position öffnen (BUY/SELL)                | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Pending-Order platzieren (LIMIT/STOP)            | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Position vollständig schließen                   | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Position teilweise schließen                     | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Pending-Order löschen                            | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss oder Take Profit hinzufügen/ändern     | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Preis einer Pending-Order ändern                 | `order_modify`      | OrderModifyData            | ticket, price                       |
| Order vor dem Senden validieren                  | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| Margin für geplanten Trade berechnen             | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Gewinn/Verlust für geplanten Trade berechnen     | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Hinweis: Jede Methode erhält ein `request`-Objekt; die Werte in der letzten Spalte sind **Felder innerhalb dieser Anfrage**, keine losen Methodenargumente.

---

## ℹ️ Querverweise & Fallstricke

* **Rückgabecodes:** Prüfe bei Erfolg immer `returned_code == 10009` (order_send/close), `== 0` für Validierungsmethoden.
* **Async-Methoden:** Alle Trading-Operationen sind asynchron - verwende `await`.
* **Automatische Wiederverbindung:** Alle Methoden verfügen über eine eingebaute Wiederverbindung über `execute_with_reconnect`.
* **Volume = 0:** In `order_close` bedeutet volume=0 das Schließen der gesamten Position.
* **Tickets:** `order_send` gibt `deal` (Deal-ID) und `order` (Order-Ticket) zurück; **keines davon ist automatisch ein Positions-Ticket**. Um eine Position zu ändern oder zu schließen, hole ihr `ticket` aus `opened_orders().position_infos`.
* **Slippage:** Setze eine passende Slippage für Market-Orders (z. B. 20 Punkte).
* **SL/TP = 0:** In `order_modify` verwende 0, um SL oder TP zu entfernen.
* **Vor dem Senden prüfen:** Verwende bei großen Orders immer `order_check` vor `order_send`.
* **Margin-Berechnung:** `order_check` schließt die Margin ein, `order_calc_margin` berechnet nur die Margin.
* **Gewinn-Berechnung:** `order_calc_profit` berechnet den potenziellen Gewinn/Verlust für die Risiko/Rendite-Analyse.
* **Freeze-Level:** Orders zu nah am Marktpreis können nicht geändert werden (Broker-Einstellung).
* **Mindestabstand:** Der Broker erzwingt einen Mindestabstand vom aktuellen Preis für SL/TP.

---

## 🟢 Minimale Snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Market-BUY-Order senden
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
            print(f"[SUCCESS] Deal: #{result.deal}, Preis: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Position schließen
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
            volume=0,  # Alles schließen
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position geschlossen")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss ändern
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
            take_profit=0,  # 0 entfernt den TP; um ihn zu behalten, übergib seinen aktuellen Wert
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL geändert auf {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Order vor dem Senden prüfen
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

        # Trade-Anfrage erstellen
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Zuerst prüfen
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Order senden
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
# Margin berechnen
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
            print(f"Erforderliche Margin: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Vollständiger Trading-Workflow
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

        # 1. Margin berechnen
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. Order prüfen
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
            print(f"[2] Prüfung fehlgeschlagen: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order gültig, freie Margin danach: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Order senden
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Senden fehlgeschlagen: {send_result.returned_code_description}")
            return

        print(f"[3] Order gesendet! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Ändern, um SL/TP hinzuzufügen
        await asyncio.sleep(1)  # Einen Moment warten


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
        print(f"[4] SL/TP hinzugefügt: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Später... Position schließen
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position geschlossen")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Batch-Operationen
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
        # Mehrere Positionen öffnen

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

        # Warten...
        await asyncio.sleep(10)

        # Alle Positionen schließen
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

## 📚 Siehe auch

* **Positionen:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - aktuelle Positionen abrufen
* **Historie:** [order_history](../3.%20Positions_Orders/order_history.md) - Order-Historie abrufen
* **Konto:** [account_summary](../1.%20Account_Information/account_summary.md) - Kontostatus abrufen
* **Preise:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - aktuelle Preise abrufen
