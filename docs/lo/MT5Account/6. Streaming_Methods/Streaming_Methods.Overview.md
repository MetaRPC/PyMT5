# MT5Account - ພາບລວມ streaming method

> stream ແບບ real-time ສຳລັບ tick, ການຊື້ຂາຍ, ຂໍ້ມູນກຳໄລ ແລະບັນທຶກ transaction. ໃຊ້ໜ້ານີ້ເພື່ອເລືອກ API ທີ່ເໝາະສົມສຳລັບການສະໝັກຮັບຂໍ້ມູນແບບ real-time.

## 📁 ເນື້ອຫາໃນສ່ວນນີ້

### ການອັບເດດລາຄາແບບ real-time

* **[on_symbol_tick](./on_symbol_tick.md)** - stream tick ຂອງ symbol ແບບ real-time.

### ເຫດການຊື້ຂາຍ

* **[on_trade](./on_trade.md)** - ການປ່ຽນແປງຂອງ position/order (ເປີດ, ປິດ, ປ່ຽນ).
* **[on_trade_transaction](./on_trade_transaction.md)** - ບັນທຶກ transaction ແບບລະອຽດ (ປະຫວັດການກວດສອບຄົບຖ້ວນ).

### ການຕິດຕາມ position

* **[on_position_profit](./on_position_profit.md)** - ອັບເດດກຳໄລ/ຂາດທຶນເປັນໄລຍະ.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - ລາຍການ ticket ເປັນໄລຍະ (ໃຊ້ resource ໜ້ອຍ).

---

## 📚 ບົດສອນແບບຂັ້ນຕອນ

**ໝາຍເຫດ:** streaming method ເປັນ API ທີ່ໃຊ້ async generator. ເບິ່ງໜ້າຂອງແຕ່ລະ method ເພື່ອອ່ານຕົວຢ່າງການໃຊ້ asyncio ແລະຈັດການ event ໂດຍລະອຽດ.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - ຕົວຢ່າງການ stream tick ໂດຍລະອຽດ
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - ຮູບແບບການຕິດຕາມເຫດການຊື້ຂາຍ
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - ຕົວຢ່າງການບັນທຶກ transaction
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - ຮູບແບບການຕິດຕາມ P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ຕົວຢ່າງການຕິດຕາມ ticket

---

## 🧭 ສະຫຼຸບແບບງ່າຍໆ

* **on_symbol_tick** -> **stream ລາຄາສົດ** ຂອງ symbol (ອັບເດດ bid, ask ແລະ volume).
* **on_trade** -> **ຕິດຕາມເຫດການຊື້ຂາຍ** (ເປີດ/ປິດ/ປ່ຽນ position).
* **on_trade_transaction** -> **ບັນທຶກການກວດສອບແບບລະອຽດ** ຂອງການດຳເນີນການຊື້ຂາຍທັງໝົດ.
* **on_position_profit** -> **ອັບເດດ P/L ເປັນໄລຍະ** ສຳລັບ position ທີ່ເປີດຢູ່.
* **on_positions_and_pending_orders_tickets** -> **ລາຍການ ticket ທີ່ອັບເດດເປັນໄລຍະ** (ຕິດຕາມແບບເບົາໆ).

> ຈື່ງ່າຍໆ: ຕ້ອງການ **ລາຄາສົດ** ໃຫ້ໃຊ້ `on_symbol_tick`; ຕ້ອງການ **ການແຈ້ງເຫດການຊື້ຂາຍ** ໃຫ້ໃຊ້ `on_trade`; ຕ້ອງການ **ບັນທຶກກວດສອບລະອຽດ** ໃຫ້ໃຊ້ `on_trade_transaction`; ຕ້ອງການ **ຕິດຕາມ P/L** ໃຫ້ໃຊ້ `on_position_profit`.

---

## ເລືອກ method ໃຫ້ໄວ

| ສິ່ງທີ່ຕ້ອງການ                                   | ໃຊ້                                         | ຄ່າທີ່ຄືນກັບ (async stream)        | ຂໍ້ມູນສຳຄັນທີ່ປ້ອນ                  |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| tick ລາຄາແບບ real-time                           | `on_symbol_tick`                            | OnSymbolTickData                   | ລາຍຊື່ symbol                        |
| ການແຈ້ງເຫດການຊື້ຂາຍ                            | `on_trade`                                  | OnTradeData                        | *(ບໍ່ມີ)*                            |
| ບັນທຶກການກວດສອບ transaction ແບບລະອຽດ           | `on_trade_transaction`                      | OnTradeTransactionData             | *(ບໍ່ມີ)*                            |
| ອັບເດດກຳໄລ/ຂາດທຶນແບບ real-time                  | `on_position_profit`                        | OnPositionProfitData               | ໄລຍະຫ່າງ (ms), flag ignore_empty       |
| ການປ່ຽນລາຍການ ticket ແບບ real-time               | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | ໄລຍະຫ່າງ (ms)                    |

---

## ℹ️ ລິ້ງທີ່ກ່ຽວຂ້ອງ ແລະຂໍ້ຄວນລະວັງ

* **streaming = async generator** - method ຄືນຄ່າເປັນ async generator. ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນ.
* **ການຍົກເລີກ** - ໃຊ້ `asyncio.Event` ແລະເອີ້ນ `event.set()` ເພື່ອຢຸດ stream ຢ່າງຮຽບຮ້ອຍ.
* **async generator (ບໍ່ແມ່ນ `await`)** - streaming method ຄືນຄ່າເປັນ async generator ແລະຮັບຂໍ້ມູນດ້ວຍ `async for`, ບໍ່ແມ່ນເອີ້ນດ້ວຍ `await` ທົ່ວໄປ.
* **on_symbol_tick** - ມີຄວາມຖີ່ສູງ ແລະອາດສ້າງການອັບເດດຫຼາຍຄັ້ງຕໍ່ວິນາທີ.
* **on_trade** - ຖືກກະຕຸ້ນເມື່ອເກີດເຫດການຊື້ຂາຍແຕ່ລະຄັ້ງ (ເປີດ, ປິດ, ປ່ຽນ ຫຼືລຶບ).
* **on_trade_transaction** - ມີລາຍລະອຽດສູງສຸດ ແລະລວມ transaction type ກັບ state ທຸກປະເພດ.
* **on_position_profit** - ອັບເດດຕາມໄລຍະຫ່າງທີ່ກຳນົດ (ຕົວຢ່າງ ທຸກ 500ms).
* **ການຈັດການ resource** - ເມື່ອໃຊ້ສຳເລັດ ໃຫ້ຍົກເລີກ stream ເພື່ອປິດ connection ແລະຄືນ resource.
* **error-handling** - error ຈະຖືກສົ່ງຂຶ້ນມາເປັນ exception. ຄອບການເອີ້ນໃນ try/except ເພື່ອເຮັດ error-handling.
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ** - stream ທັງໝົດມີການເຊື່ອມຕໍ່ຄືນໃນຕົວຜ່ານ `execute_stream_with_reconnect`.

---

## 🟢 ຕົວຢ່າງສັ້ນໆ

```python
import asyncio
from MetaRpcMT5 import MT5Account

# stream tick ສົດຂອງ EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("ກຳລັງຢຸດ...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# ຕິດຕາມເຫດການຊື້ຂາຍ
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"position ໃໝ່: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"position ທີ່ປິດແລ້ວ: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# ຕິດຕາມກຳໄລ/ຂາດທຶນຂອງ position
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# ຕິດຕາມ ticket ຂອງ position
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"position ທີ່ເປີດຢູ່: {len(update.position_tickets)}")
            print(f"order ທີ່ລໍຖ້າ: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# ບັນທຶກ transaction ແບບລະອຽດ
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"ເຫດການ transaction: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# ຫຼາຍ stream ທີ່ສາມາດຍົກເລີກໄດ້
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] ຮັບ event ແລ້ວ")

    try:
        # ເຮັດວຽກຫຼາຍ stream ພ້ອມກັນ
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # ຢຸດທັງໝົດຫຼັງ 30 ວິນາທີ
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# ໃຊ້ event ຍົກເລີກເພື່ອຢຸດການເຮັດວຽກຢ່າງຮຽບຮ້ອຍ
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """ລໍຖ້າ Ctrl+C ແລະສັ່ງຍົກເລີກ"""
        try:
            await asyncio.Event().wait()  # ລໍຖ້າຕະຫຼອດໄປ
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # ສ້າງ task ເພື່ອຈັດການການກົດຢຸດຈາກແປ້ນພິມ
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # ເລີ່ມ stream ທີ່ຮອງຮັບການຍົກເລີກ
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nກຳລັງຢຸດ stream ຢ່າງຮຽບຮ້ອຍ...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* **ຂໍ້ມູນບັນຊີ:** [account_summary](../1.%20Account_Information/account_summary.md) - ອ່ານ state ບັນຊີປັດຈຸບັນ
* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - ອ່ານ snapshot position ປັດຈຸບັນ
* **ຂໍ້ມູນ symbol:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ອ່ານ snapshot ລາຄາປັດຈຸບັນ
