# MT5Account - Mga Operasyon sa Trading - Pangkalahatang-ideya

> I-execute, baguhin, at pamahalaan ang mga trade: magpadala ng order, isara ang posisyon, i-validate ang request, kalkulahin ang margin.

## 📁 Ano ang matatagpuan dito

### Pag-execute ng order

* **[order_send](./order_send.md)** - magpadala ng market o pending order.
* **[order_close](./order_close.md)** - isara ang posisyon o tanggalin ang pending order.
* **[order_modify](./order_modify.md)** - baguhin ang SL/TP, presyo, o expiration.

### Order validation at kalkulasyon

* **[order_check](./order_check.md)** - i-validate ang order bago i-execute.
* **[order_calc_margin](./order_calc_margin.md)** - kalkulahin ang kinakailangang margin.
* **[order_calc_profit](./order_calc_profit.md)** - kalkulahin ang potensyal na tubo/lugi.

---

## 📚 Mga tutorial hakbang-hakbang

**Tandaan:** Lahat ng trading operation ay async na metode. Tingnan ang bawat page ng metode para sa detalyadong halimbawa.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Mga halimbawa ng pag-execute ng order
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Mga pattern sa pagsasara ng posisyon
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Mga halimbawa ng pagbabago sa SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Mga pattern ng order validation
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Mga halimbawa ng margin calculation
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Mga halimbawa ng kalkulasyon ng tubo/lugi

---

## 🧭 Sa madaling salita

* **order_send** — **magbukas ng posisyon** o maglagay ng pending order (BUY, SELL, LIMIT, STOP).
* **order_close** — **isara ang posisyon** nang buo o bahagi, o kanselahin ang pending order.
* **order_modify** — **baguhin ang SL/TP** o i-update ang parameter ng pending order.
* **order_check** — **i-validate ang order** bago ipadala (suriin ang margin at mga parameter).
* **order_calc_margin** — **kalkulahin ang margin** para sa planadong trade.
* **order_calc_profit** — **kalkulahin ang tubo/lugi** para sa planadong trade (suri ng risk/reward).

> Praktikal na alituntunin: **magbukas** → `order_send`; **isara** → `order_close`; **i-adjust** → `order_modify`; **i-validate** → `order_check`; **planuhin ang margin** → `order_calc_margin`; **planuhin ang tubo** → `order_calc_profit`.

---

## Mabilisang pagpili

| Kung kailangan mo...                                   | Gamitin                 | Nagbabalik                    | Pangunahing input                          |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Magbukas ng posisyon sa market (BUY/SELL)        | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Maglagay ng pending order (LIMIT/STOP)           | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Isara ang posisyon nang buo                      | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Bahagyang isara ang posisyon                     | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Kanselahin ang pending order                     | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Magdagdag o baguhin ang Stop Loss / Take Profit  | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Baguhin ang presyo ng pending order              | `order_modify`      | OrderModifyData            | ticket, price                       |
| I-validate ang order bago ipadala                | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (sa OrderCheckRequest) |
| Kalkulahin ang margin para sa planadong trade    | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price |
| Kalkulahin ang tubo/lugi para sa planadong trade | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Tandaan: bawat metode ay tumatanggap ng `request` object; ang mga halaga sa huling column ay **field sa loob ng request na iyon**, hindi hiwalay na argumento ng metode.

---

## ℹ️ Mga cross-ref at babalang dapat malaman

* **Return code:** Laging suriin ang `returned_code == 10009` kung tagumpay (`order_send` / `order_close`), at `== 0` para sa mga validation metode.
* **Async metode:** Lahat ng trading operation ay async — gamitin ang `await`.
* **Awtomatikong reconnect:** May built-in na reconnection ang lahat ng metode sa pamamagitan ng `execute_with_reconnect`.
* **Volume = 0:** Sa `order_close`, ang `volume=0` ay nangangahulugang isasara ang buong posisyon.
* **Ticket:** Ibinabalik ng `order_send` ang `deal` (deal ID) at `order` (order ticket); **hindi awtomatikong ticket ng posisyon ang alinman sa dalawa**. Para baguhin o isara ang posisyon, kunin ang `ticket` mula sa `opened_orders().position_infos`.
* **Slippage:** Mag-set ng angkop na slippage para sa market order (hal. 20 points).
* **SL/TP = 0:** Sa `order_modify`, gamitin ang `0` para alisin ang SL o TP.
* **Check bago magpadala:** Gamitin ang `order_check` bago ang `order_send` lalo na sa malalaking order.
* **Kalkulasyon ng margin:** Kasama sa `order_check` ang margin; ang `order_calc_margin` ay margin lang ang kinakalkula.
* **Kalkulasyon ng tubo:** Kinakalkula ng `order_calc_profit` ang potensyal na tubo/lugi para sa risk/reward analysis.
* **Freeze level:** Hindi maaaring baguhin ang order na napakalapit sa presyo ng market (setting ng broker).
* **Minimum na distansya:** Ipapatupad ng broker ang minimum na layo mula sa kasalukuyang presyo para sa SL/TP.

---

## 🟢 Maikling snippet

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Send market BUY order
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
# Close position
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
# Modify Stop Loss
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
# Check order before sending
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
# Calculate margin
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
# Complete trading workflow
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
# Batch operations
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

## 📚 Tingnan din

* **Posisyon:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) — kunin ang kasalukuyang posisyon
* **Kasaysayan:** [order_history](../3.%20Positions_Orders/order_history.md) — kunin ang kasaysayan ng order
* **Account:** [account_summary](../1.%20Account_Information/account_summary.md) — kunin ang estado ng account
* **Presyo:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — kunin ang kasalukuyang presyo
