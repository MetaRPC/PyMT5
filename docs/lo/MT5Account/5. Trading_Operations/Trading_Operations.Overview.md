# MT5Account - ພາບລວມການດຳເນີນການຊື້ຂາຍ

> ສົ່ງ ແລະປ່ຽນຄຳສັ່ງ, ຈັດການການຊື້ຂາຍ, ປິດ position, ກວດສອບ request ແລະຄຳນວນ margin.

## 📁 ເນື້ອຫາໃນສ່ວນນີ້

### ການດຳເນີນຄຳສັ່ງ

* **[order_send](./order_send.md)** - ສົ່ງຄຳສັ່ງຕະຫຼາດ ຫຼືຄຳສັ່ງລໍຖ້າ.
* **[order_close](./order_close.md)** - ປິດ position ຫຼືລຶບຄຳສັ່ງລໍຖ້າ.
* **[order_modify](./order_modify.md)** - ປ່ຽນ SL/TP, ລາຄາ ຫຼືວັນໝົດອາຍຸ.

### ການກວດສອບ ແລະຄຳນວນຄຳສັ່ງ

* **[order_check](./order_check.md)** - ກວດສອບຄຳສັ່ງກ່ອນດຳເນີນການ.
* **[order_calc_margin](./order_calc_margin.md)** - ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້.
* **[order_calc_profit](./order_calc_profit.md)** - ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ.

---

## 📚 ບົດສອນແບບຂັ້ນຕອນ

**ໝາຍເຫດ:** ການດຳເນີນການຊື້ຂາຍທຸກຢ່າງແມ່ນ async method. ເບິ່ງໜ້າຂອງແຕ່ລະ method ເພື່ອອ່ານຕົວຢ່າງໂດຍລະອຽດ.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - ຕົວຢ່າງການສົ່ງຄຳສັ່ງ
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - ວິທີປິດ position
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - ຕົວຢ່າງການປ່ຽນ SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - ວິທີກວດສອບຄຳສັ່ງ
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - ຕົວຢ່າງການຄຳນວນ margin
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - ຕົວຢ່າງການຄຳນວນກຳໄລ/ຂາດທຶນ

---

## 🧭 ສະຫຼຸບແບບງ່າຍໆ

* **order_send** -> **ເປີດ position** ຫຼືວາງຄຳສັ່ງລໍຖ້າ (BUY, SELL, LIMIT, STOP).
* **order_close** -> **ປິດ position** ທັງໝົດ ຫຼືບາງສ່ວນ ຫຼືລຶບຄຳສັ່ງລໍຖ້າ.
* **order_modify** -> **ປ່ຽນ SL/TP** ຫຼືລາຍລະອຽດຂອງຄຳສັ່ງລໍຖ້າ.
* **order_check** -> **ກວດສອບຄຳສັ່ງ** ກ່ອນສົ່ງ (ກວດ margin ແລະພາຣາມິເຕີ).
* **order_calc_margin** -> **ຄຳນວນ margin** ທີ່ຕ້ອງໃຊ້ສຳລັບການຊື້ຂາຍທີ່ວາງແຜນໄວ້.
* **order_calc_profit** -> **ຄຳນວນກຳໄລ/ຂາດທຶນ** ທີ່ອາດເກີດຈາກການຊື້ຂາຍທີ່ວາງແຜນໄວ້ (ວິເຄາະ risk/reward).

> ຈື່ງ່າຍໆ: **ເປີດ** -> `order_send`; **ປິດ** -> `order_close`; **ປັບ** -> `order_modify`; **ກວດສອບ** -> `order_check`; **ວາງແຜນ margin** -> `order_calc_margin`; **ວາງແຜນກຳໄລ** -> `order_calc_profit`.

---

## ເລືອກ method ໃຫ້ໄວ

| ສິ່ງທີ່ຕ້ອງການ                                   | ໃຊ້                  | ຄ່າທີ່ຄືນກັບ                 | ຂໍ້ມູນສຳຄັນທີ່ປ້ອນ                 |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| ເປີດ position ແບບຕະຫຼາດ (BUY/SELL)              | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| ວາງຄຳສັ່ງລໍຖ້າ (LIMIT/STOP)                      | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| ປິດ position ທັງໝົດ                             | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| ປິດ position ບາງສ່ວນ                            | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| ລຶບຄຳສັ່ງລໍຖ້າ                                  | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| ເພີ່ມ/ປ່ຽນ Stop Loss ຫຼື Take Profit             | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| ປ່ຽນລາຄາຄຳສັ່ງລໍຖ້າ                             | `order_modify`      | OrderModifyData            | ticket, price                       |
| ກວດສອບຄຳສັ່ງກ່ອນສົ່ງ                            | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (ໃນ OrderCheckRequest) |
| ຄຳນວນ margin ສຳລັບການຊື້ຂາຍທີ່ວາງແຜນໄວ້       | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price |
| ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ               | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> ໝາຍເຫດ: ທຸກ method ຮັບອັອບເຈັກ `request`. ຄ່າໃນຖັນສຸດທ້າຍແມ່ນ **field ທີ່ຢູ່ໃນ request**, ບໍ່ແມ່ນ argument ທີ່ສົ່ງແຍກເຂົ້າ method.

---

## ℹ️ ລິ້ງທີ່ກ່ຽວຂ້ອງ ແລະຂໍ້ຄວນລະວັງ

* **ລະຫັດຜົນ:** ກວດສອບ `returned_code == 10009` ເມື່ອດຳເນີນ order_send/order_close ສຳເລັດ, ແລະ `== 0` ສຳລັບ method ກວດສອບ.
* **async method:** ການດຳເນີນການຊື້ຂາຍທັງໝົດເປັນ async. ໃຫ້ໃຊ້ `await`.
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ທັງໝົດມີການເຊື່ອມຕໍ່ຄືນໃນຕົວຜ່ານ `execute_with_reconnect`.
* **volume = 0:** ໃນ `order_close`, volume=0 ໝາຍເຖິງປິດ position ທັງໝົດ.
* **ticket:** `order_send` ຄືນຄ່າ `deal` (ID ຂອງ deal) ແລະ `order` (ticket ຂອງ order). **ທັງສອງຄ່ານີ້ບໍ່ແມ່ນ ticket ຂອງ position ໂດຍອັດຕະໂນມັດ.** ເມື່ອຈະປ່ຽນ ຫຼືປິດ position, ໃຫ້ອ່ານ `ticket` ຈາກ `opened_orders().position_infos`.
* **slippage:** ກຳນົດ slippage ທີ່ເໝາະສົມສຳລັບຄຳສັ່ງຕະຫຼາດ (ຕົວຢ່າງ 20 point).
* **SL/TP = 0:** ໃນ `order_modify`, ໃຊ້ 0 ເພື່ອລຶບ SL ຫຼື TP.
* **ກວດກ່ອນສົ່ງ:** ຄວນໃຊ້ `order_check` ກ່ອນ `order_send` ສຳລັບຄຳສັ່ງຂະໜາດໃຫຍ່.
* **ການຄຳນວນ margin:** `order_check` ລວມການກວດ margin, ສ່ວນ `order_calc_margin` ໃຊ້ຄຳນວນ margin ເທົ່ານັ້ນ.
* **ການຄຳນວນກຳໄລ:** `order_calc_profit` ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ ເພື່ອວິເຄາະ risk/reward.
* **ລະດັບ freeze:** ປ່ຽນ order ທີ່ຢູ່ໃກ້ລາຄາຕະຫຼາດເກີນໄປບໍ່ໄດ້ (ຂຶ້ນກັບການຕັ້ງຄ່າຂອງ broker).
* **ໄລຍະຫ່າງຕ່ຳສຸດ:** broker ກຳນົດໄລຍະຫ່າງຕ່ຳສຸດລະຫວ່າງລາຄາປັດຈຸບັນກັບ SL/TP.

---

## 🟢 ຕົວຢ່າງສັ້ນໆ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ສົ່ງຄຳສັ່ງ BUY ແບບຕະຫຼາດ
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
            print(f"[SUCCESS] Deal: #{result.deal}, ລາຄາ: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# ປິດ position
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
            volume=0,  # ປິດທັງໝົດ
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ປິດ position ແລ້ວ")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# ປ່ຽນ Stop Loss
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
            take_profit=0,  # 0 ຈະລຶບ TP; ຫາກຕ້ອງການຄົງໄວ້ ໃຫ້ສົ່ງຄ່າປັດຈຸບັນ
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ປ່ຽນ SL ເປັນ {new_sl} ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# ກວດສອບຄຳສັ່ງກ່ອນສົ່ງ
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

        # ສ້າງ request ຊື້ຂາຍ
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # ກວດສອບກ່ອນ
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # ສົ່ງຄຳສັ່ງ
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
# ຄຳນວນ margin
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
            print(f"margin ທີ່ຕ້ອງໃຊ້: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# ຂັ້ນຕອນການຊື້ຂາຍແບບຄົບຖ້ວນ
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
            print(f"[2] ກວດສອບບໍ່ຜ່ານ: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] ຄຳສັ່ງຖືກຕ້ອງ, free margin ຫຼັງດຳເນີນການ: ${check_result.mql_trade_check_result.free_margin:.2f}")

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
            print(f"[3] ສົ່ງບໍ່ສຳເລັດ: {send_result.returned_code_description}")
            return

        print(f"[3] ສົ່ງຄຳສັ່ງແລ້ວ! Deal: #{send_result.deal}")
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
            print(f"[5] ປິດ position ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# ດຳເນີນການເປັນຊຸດ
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
        # ເປີດຫຼາຍ position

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

        # ລໍຖ້າ...
        await asyncio.sleep(10)

        # ປິດ position ທັງໝົດ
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

## 📚 See also

* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - ອ່ານ position ປັດຈຸບັນ
* **ປະຫວັດ:** [order_history](../3.%20Positions_Orders/order_history.md) - ອ່ານປະຫວັດ order
* **ບັນຊີ:** [account_summary](../1.%20Account_Information/account_summary.md) - ອ່ານ state ຂອງບັນຊີ
* **ລາຄາ:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ອ່ານລາຄາປັດຈຸບັນ
