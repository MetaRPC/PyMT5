# MT5Account - ប្រតិបត្តិការជួញដូរ - ទិដ្ឋភាពទូទៅ

> ប្រតិបត្តិ កែ និងគ្រប់គ្រងការជួញដូរ៖ ដាក់ order, បិទទីតាំង, ផ្ទៀងសំណើ, គណនា margin។

## 📁 អ្វីនៅទីនេះ

### ប្រតិបត្តិ order

* **[order_send](./order_send.md)** - ដាក់ order តាមទីផ្សារ ឬ order រង់ចាំ។
* **[order_close](./order_close.md)** - បិទទីតាំង ឬលុប order រង់ចាំ។
* **[order_modify](./order_modify.md)** - កែ SL/TP, តម្លៃ, ឬពេលផុតកំណត់។

### ផ្ទៀង និងគណនា order

* **[order_check](./order_check.md)** - ផ្ទៀង order មុនប្រតិបត្តិ។
* **[order_calc_margin](./order_calc_margin.md)** - គណនា margin ដែលត្រូវការ។
* **[order_calc_profit](./order_calc_profit.md)** - គណនាចំណេញ/ខាតដែលគិតទុក។

---

## 📚 មេរៀនម្តងមួយជំហាន

**ចំណាំ៖** ប្រតិបត្តិការជួញដូរទាំងអស់ជាវិធី async។ មើលទំព័រវិធីនីមួយៗសម្រាប់ឧទាហរណ៍លម្អិត។

* **[order_send](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_send_HOW.md)** - ឧទាហរណ៍ប្រតិបត្តិ order
* **[order_close](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_close_HOW.md)** - លំនាំបិទទីតាំង
* **[order_modify](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_modify_HOW.md)** - ឧទាហរណ៍កែ SL/TP
* **[order_check](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_check_HOW.md)** - លំនាំផ្ទៀង order
* **[order_calc_margin](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_margin_HOW.md)** - ឧទាហរណ៍គណនា margin
* **[order_calc_profit](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_profit_HOW.md)** - ឧទាហរណ៍គណនាចំណេញ/ខាត

---

## 🧭 ពន្យល់ឱ្យងាយ

* **order_send** -> **បើកទីតាំង** ឬដាក់ order រង់ចាំ (BUY, SELL, LIMIT, STOP)។
* **order_close** -> **បិទទីតាំង** ទាំងស្រុង ឬមួយផ្នែក ឬលុប order រង់ចាំ។
* **order_modify** -> **កែ SL/TP** ឬកែប៉ារ៉ាម៉ែត្រ order រង់ចាំ។
* **order_check** -> **ផ្ទៀង order** មុនដាក់ (ពិនិត្យ margin និងប៉ារ៉ាម៉ែត្រ)។
* **order_calc_margin** -> **គណនា margin** ដែលត្រូវការ សម្រាប់ការជួញដូរដែលគ្រោង។
* **order_calc_profit** -> **គណនាចំណេញ/ខាត** សម្រាប់ការជួញដូរដែលគ្រោង (វិភាគហានិភ័យ/ផល)។

> គោលការណ៍៖ **បើក** -> `order_send`; **បិទ** -> `order_close`; **កែ** -> `order_modify`; **ផ្ទៀង** -> `order_check`; **គ្រោង margin** -> `order_calc_margin`; **គ្រោងចំណេញ** -> `order_calc_profit`។

---

## ជ្រើសរហ័ស

| បើអ្នកត្រូវការ | ប្រើ | ត្រឡប់ | បញ្ចូលសំខាន់ |
| --- | --- | --- | --- |
| បើកទីតាំងតាមទីផ្សារ (BUY/SELL) | `order_send` | OrderSendData | symbol, operation, volume, price |
| ដាក់ order រង់ចាំ (LIMIT/STOP) | `order_send` | OrderSendData | symbol, operation, volume, price |
| បិទទីតាំងទាំងស្រុង | `order_close` | OrderCloseData | ticket, volume=0, slippage |
| បិទទីតាំងមួយផ្នែក | `order_close` | OrderCloseData | ticket, volume, slippage |
| លុប order រង់ចាំ | `order_close` | OrderCloseData | ticket, volume=0 |
| បន្ថែម/កែ Stop Loss ឬ Take Profit | `order_modify` | OrderModifyData | ticket, stop_loss, take_profit |
| ប្តូរតម្លៃ order រង់ចាំ | `order_modify` | OrderModifyData | ticket, price |
| ផ្ទៀង order មុនដាក់ | `order_check` | OrderCheckData | MrpcMqlTradeRequest (ក្នុង OrderCheckRequest) |
| គណនា margin សម្រាប់ការជួញដូរដែលគ្រោង | `order_calc_margin` | OrderCalcMarginData | symbol, order_type, volume, open_price |
| គណនាចំណេញ/ខាតសម្រាប់ការជួញដូរដែលគ្រោង | `order_calc_profit` | OrderCalcProfitData | order_type, symbol, volume, open_price, close_price |

> ចំណាំ៖ វិធីនីមួយៗទទួល object `request`។ តម្លៃក្នុងជួរចុងក្រោយជា **វាលក្នុង request នោះ** មិនមែនអាគុយម៉ង់វិធីដាច់ៗ។

---

## ℹ️ តំណពាក់ព័ន្ធ និងចំណុចប្រុង

* **កូដត្រឡប់៖** ពិនិត្យជានិច្ចថា `returned_code == 10009` សម្រាប់ជោគជ័យ (order_send/close) និង `== 0` សម្រាប់វិធីផ្ទៀង។
* **វិធី async៖** ប្រតិបត្តិការជួញដូរទាំងអស់ជា async - ប្រើ `await`។
* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធីទាំងអស់ភ្ជាប់ឡើងវិញតាម `execute_with_reconnect`។
* **Volume = 0៖** ក្នុង `order_close` volume=0 មានន័យថាបិទទីតាំងទាំងមូល។
* **ticket៖** `order_send` ត្រឡប់ `deal` (លេខ deal) និង `order` (ticket របស់ order)។ **គ្មានមួយណាក្នុងនោះជា ticket ទីតាំងដោយស្វ័យប្រវត្តិទេ**។ បើចង់កែ ឬបិទទីតាំង យក `ticket` ពី `opened_orders().position_infos`។
* **slippage៖** កំណត់ slippage ឲ្យសមស្របសម្រាប់ order តាមទីផ្សារ (ឧ. 20 point)។
* **SL/TP = 0៖** ក្នុង `order_modify` ប្រើ 0 ដើម្បីដក SL ឬ TP។
* **ផ្ទៀងមុនដាក់៖** ប្រើ `order_check` មុន `order_send` ជានិច្ច សម្រាប់ order ធំ។
* **គណនា margin៖** `order_check` រួម margin។ `order_calc_margin` គណនាតែ margin។
* **គណនាចំណេញ៖** `order_calc_profit` គណនាចំណេញ/ខាតដែលគិតទុក សម្រាប់វិភាគហានិភ័យ/ផល។
* **កម្រិត freeze៖** កែ order មិនបាន បើនៅជិតតម្លៃទីផ្សារពេក (ការកំណត់របស់ broker)។
* **ចម្ងាយអប្បបរមា៖** broker កំណត់ចម្ងាយអប្បបរមាពីតម្លៃបច្ចុប្បន្នសម្រាប់ SL/TP។

---

## 🟢 កូដខ្លី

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

## 📚 មើលផងដែរ

* **ទីតាំង៖** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - យកទីតាំងបច្ចុប្បន្ន
* **ប្រវត្តិ៖** [order_history](../3.%20Positions_Orders/order_history.md) - យកប្រវត្តិ order
* **គណនី៖** [account_summary](../1.%20Account_Information/account_summary.md) - យកស្ថានភាពគណនីពេលនេះ
* **តម្លៃ៖** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - យកតម្លៃបច្ចុប្បន្ន
