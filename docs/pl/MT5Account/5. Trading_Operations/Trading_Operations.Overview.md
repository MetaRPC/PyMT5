# MT5Account - Operacje handlowe - Przegląd

> Wykonuj, modyfikuj i zarządzaj transakcjami: wysyłaj zlecenia, zamykaj pozycje, waliduj żądania, obliczaj depozyt.

## 📁 Co się tu znajduje

### Wykonywanie zleceń

* **[order_send](./order_send.md)** - wysyłaj zlecenia rynkowe lub oczekujące.
* **[order_close](./order_close.md)** - zamykaj pozycje lub usuwaj zlecenia oczekujące.
* **[order_modify](./order_modify.md)** - modyfikuj SL/TP, cenę lub wygaśnięcie.

### Walidacja i obliczenia zleceń

* **[order_check](./order_check.md)** - waliduj zlecenia przed wykonaniem.
* **[order_calc_margin](./order_calc_margin.md)** - obliczaj wymagany depozyt.
* **[order_calc_profit](./order_calc_profit.md)** - obliczaj potencjalny zysk/stratę.

---

## 📚 Samouczki krok po kroku

**Uwaga:** Wszystkie operacje handlowe to metody asynchroniczne. Sprawdź strony poszczególnych metod, aby zobaczyć szczegółowe przykłady.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Przykłady wykonywania zleceń
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Wzorce zamykania pozycji
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Przykłady modyfikacji SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Wzorce walidacji zleceń
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Przykłady obliczania depozytu
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Przykłady obliczania zysku/straty

---

## 🧭 Prostymi słowami

* **order_send** -> **otwieraj pozycje** lub składaj zlecenia oczekujące (BUY, SELL, LIMIT, STOP).
* **order_close** -> **zamykaj pozycje** całkowicie lub częściowo, albo usuwaj zlecenia oczekujące.
* **order_modify** -> **zmieniaj SL/TP** lub modyfikuj parametry zleceń oczekujących.
* **order_check** -> **waliduj zlecenia** przed wysłaniem (sprawdź depozyt, parametry).
* **order_calc_margin** -> **obliczaj depozyt** wymagany dla planowanych transakcji.
* **order_calc_profit** -> **obliczaj zysk/stratę** dla planowanych transakcji (analiza ryzyka/zysku).

> Praktyczna zasada: **otwórz** -> `order_send`; **zamknij** -> `order_close`; **dostosuj** -> `order_modify`; **waliduj** -> `order_check`; **zaplanuj depozyt** -> `order_calc_margin`; **zaplanuj zysk** -> `order_calc_profit`.

---

## Szybki wybór

| Jeśli potrzebujesz...                            | Użyj                | Zwraca                     | Kluczowe dane wejściowe             |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Otworzyć pozycję rynkową (BUY/SELL)              | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Złożyć zlecenie oczekujące (LIMIT/STOP)          | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Zamknąć pozycję całkowicie                       | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Zamknąć pozycję częściowo                        | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Usunąć zlecenie oczekujące                       | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Dodać/zmodyfikować Stop Loss lub Take Profit     | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Zmienić cenę zlecenia oczekującego               | `order_modify`      | OrderModifyData            | ticket, price                       |
| Zweryfikować zlecenie przed wysłaniem            | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (w OrderCheckRequest)                    |
| Obliczyć depozyt dla planowanej transakcji       | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Obliczyć zysk/stratę dla planowanej transakcji   | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Uwaga: każda metoda otrzymuje obiekt `request`; wartości w ostatniej kolumnie to **pola wewnątrz tego żądania**, a nie luźne argumenty metody.

---

## ℹ️ Odniesienia i pułapki

* **Kody zwrotne:** zawsze sprawdzaj `returned_code == 10009` dla powodzenia (order_send/close), `== 0` dla metod walidacji.
* **Metody asynchroniczne:** wszystkie operacje handlowe są asynchroniczne - używaj `await`.
* **Automatyczne ponowne połączenie:** wszystkie metody mają wbudowane ponowne połączenie poprzez `execute_with_reconnect`.
* **Volume = 0:** w `order_close` volume=0 oznacza zamknięcie całej pozycji.
* **Tickety:** `order_send` zwraca `deal` (ID transakcji) i `order` (ticket zlecenia); **żaden nie jest automatycznie ticketem pozycji**. Aby zmodyfikować lub zamknąć pozycję, pobierz jej `ticket` z `opened_orders().position_infos`.
* **Slippage:** ustaw odpowiedni slippage dla zleceń rynkowych (np. 20 points).
* **SL/TP = 0:** w `order_modify` użyj 0, aby usunąć SL lub TP.
* **Sprawdź przed wysłaniem:** zawsze używaj `order_check` przed `order_send` dla dużych zleceń.
* **Obliczanie depozytu:** `order_check` uwzględnia depozyt, `order_calc_margin` tylko oblicza depozyt.
* **Obliczanie zysku:** `order_calc_profit` oblicza potencjalny zysk/stratę do analizy ryzyka/zysku.
* **Freeze level:** nie można modyfikować zleceń zbyt blisko ceny rynkowej (ustawienie brokera).
* **Minimalna odległość:** broker wymusza minimalną odległość od bieżącej ceny dla SL/TP.

---

## 🟢 Minimalne fragmenty kodu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Wyślij zlecenie rynkowe BUY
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
            print(f"[SUCCESS] Deal: #{result.deal}, Cena: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Zamknij pozycję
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
            volume=0,  # Zamknij wszystko
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pozycja zamknięta")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modyfikuj Stop Loss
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
            take_profit=0,  # 0 usuwa TP; aby go zachować, przekaż jego bieżącą wartość
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL zmodyfikowany na {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Sprawdź zlecenie przed wysłaniem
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

        # Utwórz żądanie transakcji
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Najpierw sprawdź
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Depozyt: ${check_result.mql_trade_check_result.margin:.2f}")

            # Wyślij zlecenie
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
# Oblicz depozyt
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
            print(f"Wymagany depozyt: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Kompletny przepływ pracy handlu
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

        # 1. Oblicz depozyt
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Depozyt: ${margin_result.margin:.2f}")

        # 2. Sprawdź zlecenie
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
            print(f"[2] Sprawdzenie nie powiodło się: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Zlecenie prawidłowe, wolny depozyt po: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Wyślij zlecenie
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Wysyłanie nie powiodło się: {send_result.returned_code_description}")
            return

        print(f"[3] Zlecenie wysłane! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modyfikuj, aby dodać SL/TP
        await asyncio.sleep(1)  # Poczekaj chwilę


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
        print(f"[4] Dodano SL/TP: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Później... zamknij pozycję
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Pozycja zamknięta")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Operacje wsadowe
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
        # Otwórz wiele pozycji

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"Pozycja {symbol}"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Czekaj...
        await asyncio.sleep(10)

        # Zamknij wszystkie pozycje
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

## 📚 Zobacz także

* **Pozycje:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - pobierz bieżące pozycje
* **Historia:** [order_history](../3.%20Positions_Orders/order_history.md) - pobierz historię zleceń
* **Konto:** [account_summary](../1.%20Account_Information/account_summary.md) - pobierz stan konta
* **Ceny:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - pobierz bieżące ceny
