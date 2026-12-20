# MT5Account - Obchodní operace - Přehled

> Provádějte, upravujte a spravujte obchody: posílejte pokyny, zavírejte pozice, validujte požadavky, počítejte marži.

## 📁 Co zde najdete

### Provádění pokynů

* **[order_send](./order_send.md)** - posílání tržních nebo čekajících pokynů.
* **[order_close](./order_close.md)** - zavírání pozic nebo rušení čekajících pokynů.
* **[order_modify](./order_modify.md)** - úprava SL/TP, ceny nebo expirace.

### Validace a výpočet pokynů

* **[order_check](./order_check.md)** - validace pokynů před provedením.
* **[order_calc_margin](./order_calc_margin.md)** - výpočet potřebné marže.
* **[order_calc_profit](./order_calc_profit.md)** - výpočet potenciálního zisku/ztráty.

---

## 📚 Podrobné návody krok za krokem

**Poznámka:** Všechny obchodní operace jsou async metody. Podrobné příklady najdete na stránkách jednotlivých metod.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Příklady provádění pokynů
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Vzory zavírání pozic
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Příklady úpravy SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Vzory validace pokynů
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Příklady výpočtu marže
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Příklady výpočtu zisku/ztráty

---

## 🧭 Srozumitelně

* **order_send** -> **otevírání pozic** nebo zadávání čekajících pokynů (BUY, SELL, LIMIT, STOP).
* **order_close** -> **zavírání pozic** zcela nebo částečně, nebo rušení čekajících pokynů.
* **order_modify** -> **změna SL/TP** nebo úprava parametrů čekajícího pokynu.
* **order_check** -> **validace pokynů** před odesláním (kontrola marže, parametrů).
* **order_calc_margin** -> **výpočet marže** potřebné pro plánované obchody.
* **order_calc_profit** -> **výpočet zisku/ztráty** pro plánované obchody (analýza rizika/výnosu).

> Základní pravidlo: **otevřít** -> `order_send`; **zavřít** -> `order_close`; **upravit** -> `order_modify`; **validovat** -> `order_check`; **naplánovat marži** -> `order_calc_margin`; **naplánovat zisk** -> `order_calc_profit`.

---

## Rychlý výběr

| Pokud potřebujete...                             | Použijte            | Vrací                      | Klíčové vstupy                      |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Otevřít tržní pozici (BUY/SELL)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Zadat čekající pokyn (LIMIT/STOP)                | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Zavřít pozici zcela                              | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Zavřít pozici částečně                           | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Zrušit čekající pokyn                            | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Přidat/upravit Stop Loss nebo Take Profit        | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Změnit cenu čekajícího pokynu                    | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validovat pokyn před odesláním                   | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (v OrderCheckRequest)                    |
| Vypočítat marži pro plánovaný obchod             | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Vypočítat zisk/ztrátu pro plánovaný obchod       | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Poznámka: každá metoda přijímá objekt `request`; hodnoty v posledním sloupci jsou **pole uvnitř tohoto požadavku**, nikoli volné argumenty metody.

---

## ℹ️ Křížové odkazy a úskalí

* **Návratové kódy:** Vždy kontrolujte `returned_code == 10009` pro úspěch (order_send/close), `== 0` pro validační metody.
* **Async metody:** Všechny obchodní operace jsou async - používejte `await`.
* **Automatické opětovné připojení:** Všechny metody mají vestavěné opětovné připojení přes `execute_with_reconnect`.
* **Volume = 0:** V `order_close` znamená volume=0 zavření celé pozice.
* **Tickety:** `order_send` vrací `deal` (ID obchodu) a `order` (ticket pokynu); **ani jeden z nich není automaticky ticketem pozice**. Pro úpravu nebo zavření pozice získejte její `ticket` z `opened_orders().position_infos`.
* **Slippage:** Nastavte pro tržní pokyny vhodný slippage (např. 20 bodů).
* **SL/TP = 0:** V `order_modify` použijte 0 k odstranění SL nebo TP.
* **Zkontrolovat před odesláním:** U velkých pokynů vždy použijte `order_check` před `order_send`.
* **Výpočet marže:** `order_check` zahrnuje marži, `order_calc_margin` počítá pouze marži.
* **Výpočet zisku:** `order_calc_profit` počítá potenciální zisk/ztrátu pro analýzu rizika/výnosu.
* **Freeze level:** Pokyny příliš blízko tržní ceny nelze upravit (nastavení brokera).
* **Minimální vzdálenost:** Broker vynucuje minimální vzdálenost od aktuální ceny pro SL/TP.

---

## 🟢 Minimální ukázky

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Poslat tržní pokyn BUY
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
            print(f"[ÚSPĚCH] Obchod: #{result.deal}, Cena: {result.price}")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Zavřít pozici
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
            volume=0,  # Zavřít vše
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Pozice zavřena")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Upravit Stop Loss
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
            take_profit=0,  # 0 odstraní TP; pro jeho zachování předejte aktuální hodnotu
            price=0
        )

        result = await account.order_modify(request)
        print(f"[ÚSPĚCH] SL upraven na {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Zkontrolovat pokyn před odesláním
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

        # Vytvořit obchodní požadavek
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Nejprve zkontrolovat
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[PLATNÝ] Marže: ${check_result.mql_trade_check_result.margin:.2f}")

            # Poslat pokyn
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[ÚSPĚCH] Obchod: #{send_result.deal}")
        else:
            print(f"[NEPLATNÝ] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Vypočítat marži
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
            print(f"Potřebná marže: ${result.margin:,.2f}")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Kompletní obchodní pracovní postup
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

        # 1. Vypočítat marži
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Marže: ${margin_result.margin:.2f}")

        # 2. Zkontrolovat pokyn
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
            print(f"[2] Kontrola selhala: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Pokyn platný, volná marže poté: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Poslat pokyn
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Odeslání selhalo: {send_result.returned_code_description}")
            return

        print(f"[3] Pokyn odeslán! Obchod: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Upravit pro přidání SL/TP
        await asyncio.sleep(1)  # Chvíli počkat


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
        print(f"[4] SL/TP přidány: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Později... zavřít pozici
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Pozice zavřena")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Dávkové operace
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
        # Otevřít více pozic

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
                print(f"[OTEVŘENO] {symbol}: #{result.deal}")

        # Počkat...
        await asyncio.sleep(10)

        # Zavřít všechny pozice
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[ZAVŘENO] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Viz také

* **Pozice:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - získání aktuálních pozic
* **Historie:** [order_history](../3.%20Positions_Orders/order_history.md) - získání historie pokynů
* **Účet:** [account_summary](../1.%20Account_Information/account_summary.md) - získání stavu účtu
* **Ceny:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - získání aktuálních cen
