# MT5Account – kereskedési műveletek – áttekintés

> Megbízások küldése, módosítása és kezelése: pozíciók nyitása/zárása, kérések ellenőrzése, margin és P/L számítás.

## 📁 Mi található itt

### Megbízás végrehajtás

* **[order_send](./order_send.md)** – piaci vagy függő megbízás küldése.
* **[order_close](./order_close.md)** – pozíció zárása vagy függő megbízás törlése.
* **[order_modify](./order_modify.md)** – SL/TP, ár vagy lejárat módosítása.

### Ellenőrzés és számítás

* **[order_check](./order_check.md)** – megbízás érvényesítése végrehajtás előtt.
* **[order_calc_margin](./order_calc_margin.md)** – szükséges margin kiszámítása.
* **[order_calc_profit](./order_calc_profit.md)** – várható profit/veszteség számítása.

---

## 📚 Lépésről lépésre oktatóanyagok

**Megjegyzés:** Minden kereskedési művelet aszinkron. A részletes példákért lásd az egyes metódusoldalakat.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** – megbízás végrehajtási példák
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** – pozíciózárási minták
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** – SL/TP módosítási példák
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** – érvényesítési minták
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** – margin számítási példák
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** – profit/veszteség számítási példák

---

## 🧭 Röviden

* **order_send** → **pozíció nyitása** vagy függő megbízás (BUY, SELL, LIMIT, STOP).
* **order_close** → pozíció **teljes vagy részleges zárása**, vagy függő megbízás törlése.
* **order_modify** → **SL/TP módosítása** vagy függő megbízás paramétereinek állítása.
* **order_check** → megbízás **ellenőrzése** küldés előtt (margin, paraméterek).
* **order_calc_margin** → tervezett ügylethez szükséges **margin** kiszámítása.
* **order_calc_profit** → tervezett ügylet **profit/veszteségének** számítása (kockázat/nyereség elemzés).

> Ökölszabály: **nyitás** → `order_send`; **zárás** → `order_close`; **állítás** → `order_modify`; **ellenőrzés** → `order_check`; **margin tervezés** → `order_calc_margin`; **profit tervezés** → `order_calc_profit`.

---

## Gyors választó

| Ha erre van szükséged…                              | Metódus             | Kimenet                    | Fő bemeneti mezők                          |
| --------------------------------------------------- | ------------------- | -------------------------- | ------------------------------------------ |
| Piaci pozíció nyitása (BUY/SELL)                    | `order_send`        | OrderSendData              | symbol, operation, volume, price           |
| Függő megbízás (LIMIT/STOP)                         | `order_send`        | OrderSendData              | symbol, operation, volume, price         |
| Pozíció teljes zárása                               | `order_close`       | OrderCloseData             | ticket, volume=0, slippage                 |
| Pozíció részleges zárása                            | `order_close`       | OrderCloseData             | ticket, volume, slippage                   |
| Függő megbízás törlése                              | `order_close`       | OrderCloseData             | ticket, volume=0                           |
| Stop Loss / Take Profit hozzáadása vagy módosítása  | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit             |
| Függő megbízás árának módosítása                     | `order_modify`      | OrderModifyData            | ticket, price                              |
| Megbízás ellenőrzése küldés előtt                   | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (OrderCheckRequest-ben) |
| Margin számítása tervezett ügylethez                | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price     |
| Profit/veszteség számítása tervezett ügylethez      | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Megjegyzés: minden metódus `request` objektumot kap; az utolsó oszlop értékei a **kérés mezői**, nem külön metódusargumentumok.

---

## ℹ️ Kapcsolódó linkek és buktatók

* **Visszatérési kódok:** siker esetén `returned_code == 10009` (`order_send`/`order_close`), ellenőrző metódusoknál `== 0`.
* **Aszinkron metódusok:** minden kereskedési hívás aszinkron – használj `await`-et.
* **Automatikus újracsatlakozás:** minden metódus beépített újracsatlakozást használ (`execute_with_reconnect`).
* **Volume = 0:** `order_close`-nál a `volume=0` a teljes pozíció zárását jelenti.
* **Ticketek:** `order_send` visszaadja a `deal`-t (deal ID) és az `order`-t (megbízás ticket); **egyik sem pozícióticket automatikusan**. Módosításhoz/záráshoz a `ticket` értéket `opened_orders().position_infos`-ból vedd.
* **Slippage:** piaci megbízásoknál állíts reális csúszást (pl. 20 pont).
* **SL/TP = 0:** `order_modify`-nál a 0 eltávolítja az SL-t vagy TP-t.
* **Ellenőrzés küldés előtt:** nagy volumeknél mindig `order_check` → `order_send`.
* **Margin:** `order_check` margin ellenőrzést is ad; `order_calc_margin` csak marginot számol.
* **Profit:** `order_calc_profit` kockázat/nyereség elemzéshez számol várható P/L-t.
* **Freeze level:** a bróker nem enged módosítást túl közel a piaci árhoz.
* **Min. távolság:** SL/TP-hez minimális távolság kötelező a brókernél.

---

## 🟢 Minimal snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Piaci BUY megbízás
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
            print(f"[SUCCESS] Deal: #{result.deal}, Price: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Pozíció zárása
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
            volume=0,  # Close all
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position closed")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss módosítása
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
            take_profit=0,  # 0 removes the TP; to keep it, pass its current value
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL modified to {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Megbízás ellenőrzése küldés előtt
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

        # Create trade request
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Check first
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Send order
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
# Margin számítása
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
            print(f"Required margin: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Teljes kereskedési folyamat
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

        # 1. Calculate margin
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. Check order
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
            print(f"[2] Check failed: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order valid, free margin after: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Send order
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Send failed: {send_result.returned_code_description}")
            return

        print(f"[3] Order sent! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modify to add SL/TP
        await asyncio.sleep(1)  # Wait a moment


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
        print(f"[4] SL/TP added: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Later... close position
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position closed")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Kötegelt műveletek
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
        # Open multiple positions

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

        # Wait...
        await asyncio.sleep(10)

        # Close all positions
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

## 📚 Lásd még

* **Pozíciók:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) – aktuális pozíciók
* **Előzmények:** [order_history](../3.%20Positions_Orders/order_history.md) – megbízás előzmények
* **Számla:** [account_summary](../1.%20Account_Information/account_summary.md) – számlaállapot
* **Árak:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) – aktuális árak
