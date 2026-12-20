# MT5Account — ພາບລວມຫຼັກ

> ໜ້າດຽວສຳລັບ **ເບິ່ງທິດທາງໄດ້ໄວ**: ແຕ່ລະສ່ວນມີຫຍັງແດ່, ຄວນເລືອກໃຊ້ API ໃດ ແລະມີລິ້ງໄປຫາ **ພາບລວມ** ແລະ **ຄູ່ມື method** ທຸກລາຍການໃນເອກະສານຊຸດນີ້.

---

## 🚦 ເລີ່ມຈາກບ່ອນນີ້ — ພາບລວມຂອງແຕ່ລະສ່ວນ

* **[ພາບລວມຂໍ້ມູນບັນຊີ](./1.%20Account_Information/Account_Information.Overview.md)**
  ຍອດເງິນ, ທຶນຄົງເຫຼືອ, margin, leverage ຂອງບັນຊີ; ອ່ານພາບລວມທັງໝົດ ຫຼືອ່ານເທື່ອລະ property.

* **[ພາບລວມຂໍ້ມູນ symbol](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  quote, property ຂອງ symbol, ກົດການຊື້ຂາຍ ແລະການຈັດການ Market Watch.

* **[ພາບລວມ position ແລະ order](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  position ທີ່ເປີດຢູ່, pending order, deal ໃນປະຫວັດ ແລະປະຫວັດ order.

* **[ພາບລວມ Market Depth (DOM)](./4.%20Market_Depth/Market_Depth.Overview.md)**
  quote ລະດັບ Level II, ຂໍ້ມູນ order book ແລະການສະໝັກຮັບ Market Depth.

* **[ພາບລວມການດຳເນີນການຊື້ຂາຍ](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  ການສົ່ງ order, ການຈັດການ position, ການຄຳນວນ margin ແລະການກວດ trade request.

* **[ພາບລວມ ສະຕຣີມ method](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  ສະຕຣີມ ແບບ real-time: tick, ການຊື້ຂາຍ, update ກຳໄລ ແລະບັນທຶກ transaction.

---

## 🧭 ວິທີເລືອກ API

| ຖ້າຕ້ອງການ... | ໄປທີ່... | method ທີ່ໃຊ້ເລື້ອຍ |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| ພາບລວມຂອງບັນຊີ | ຂໍ້ມູນບັນຊີ | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| quote ແລະ property ຂອງ symbol | ຂໍ້ມູນ symbol | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| position ແລະ order ປັດຈຸບັນ | position ແລະ order | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| ປະຫວັດການຊື້ຂາຍ | position ແລະ order | `order_history()`, `positions_history()` |
| ຄ່າ tick ສຳລັບຄຳນວນ P/L | position ແລະ order | `tick_value_with_size()` |
| Level II / order book | Market Depth (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| ການດຳເນີນການຊື້ຂາຍ | ການຊື້ຂາຍ | `order_send()`, `order_modify()`, `order_close()` |
| ການຄຳນວນກ່ອນຊື້ຂາຍ | ການຊື້ຂາຍ | `order_calc_margin()`, `order_check()` |
| update ແບບ real-time | ສະຕຣີມ method | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 ຮູບແບບການໃຊ້ (Python async/await)

ທຸກ method ໃຊ້ຮູບແບບ async ໂດຍມີ gRPC ເຮັດວຽກຢູ່ເບື້ອງຫຼັງ:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # ສ້າງ instance MT5Account ດ້ວຍ create() — ແນະນຳ
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # ເຊື່ອມຕໍ່ກັບ terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # ເອີ້ນ async method — ໃຊ້ account_summary() (ແນະນຳ)
        summary = await account.account_summary()
        print(f"ຍອດເງິນ: ${summary.account_balance:.2f}")
        print(f"ທຶນຄົງເຫຼືອ: ${summary.account_equity:.2f}")

    finally:
        # ປິດ connection ສະເໝີ
        await account.channel.close()

asyncio.run(main())
```

---

ທຸກ method ໃຊ້ຮູບແບບຄ້າຍກັນ:

* **Async/Await:** method ແບບ request-response ເປັນ `async` — ເອີ້ນດ້ວຍ `await`. ສະຕຣີມ method ຄືນ async generator ແລະໃຊ້ `async for` ວົນອ່ານ (ບໍ່ແມ່ນ `await`)
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** RPC call ທົ່ວໄປໃຊ້ wrapper `execute_with_reconnect`; ສະຕຣີມ method ໃຊ້ `execute_stream_with_reconnect`
* **Protobuf message:** request/response ໃຊ້ໂຄງສ້າງ protobuf ຢູ່ເບື້ອງຫຼັງ
* **Return code:** ຜົນການດຳເນີນການຊື້ຂາຍຈະຄືນ status code (10009 = ສຳເລັດ)
* **Streaming method:** ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນແບບ real-time

**Timestamp:** ໃຊ້ Unix timestamp (ວິນາທີນັບຈາກ epoch) ຫຼື object `datetime`.

**Streaming method:** ຄືນ async generator — ໃຊ້ loop `async for` ເພື່ອຮັບ update.

---

# 📚 ດັດຊະນີຄົບຖ້ວນ — ຄູ່ມືທຸກ method

---

## 📄 1. ຂໍ້ມູນບັນຊີ

* **ພາບລວມ:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### ພາບລວມຂໍ້ມູນຄົບຊຸດ

* [account_summary.md](./1.%20Account_Information/account_summary.md) - ອ່ານຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ (ຍອດເງິນ, ທຶນຄົງເຫຼືອ, margin ແລະອື່ນໆ)

### property ແຕ່ລະລາຍການ

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - ອ່ານຄ່າ double ລາຍການດຽວ (ຍອດເງິນ, ທຶນຄົງເຫຼືອ, margin, ກຳໄລ ແລະອື່ນໆ)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - ອ່ານຄ່າ integer ລາຍການດຽວ (login, leverage, ຈຳນວນ order ທີ່ຈຳກັດ ແລະອື່ນໆ)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - ອ່ານຄ່າ string ລາຍການດຽວ (ຊື່, server, ສະກຸນເງິນ, ບໍລິສັດ)

---

## 📊 2. ຂໍ້ມູນ symbol

* **ພາບລວມ:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### ການຈັດການ symbol

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - ນັບຈຳນວນ symbol ທີ່ມີໃຫ້ໃຊ້
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - ກວດວ່າມີ symbol ຢູ່ໃນ platform ຫຼືບໍ່
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - ອ່ານຊື່ symbol ຕາມ index
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - ເພີ່ມ symbol ເຂົ້າ Market Watch ຫຼືເອົາອອກ
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - ກວດວ່າຂໍ້ມູນ symbol ຊິງຄ໌ແລ້ວຫຼືບໍ່

### property ຂອງ symbol

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - ອ່ານ property double ລາຍການດຽວ (BID, ASK, POINT ແລະອື່ນໆ)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - ອ່ານ property integer ລາຍການດຽວ (DIGITS, SPREAD ແລະອື່ນໆ)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - ອ່ານ property string ລາຍການດຽວ (DESCRIPTION, CURRENCY_BASE ແລະອື່ນໆ)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - ອ່ານຂໍ້ມູນ tick ປັດຈຸບັນ (BID, ASK, ປະລິມານ, ເວລາ)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - ອ່ານພາຣາມິເຕີ symbol ທັງໝົດໃນຄັ້ງດຽວ (ແນະນຳ)

### ເງື່ອນໄຂການຊື້ຂາຍ

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - ອ່ານ margin rate ຕາມ symbol ແລະປະເພດ order
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - ອ່ານເວລາ quote session ຂອງແຕ່ລະມື້
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - ອ່ານເວລາ trade session ຂອງແຕ່ລະມື້

---

## 📦 3. position ແລະ order

* **ພາບລວມ:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### position ແລະ order ປັດຈຸບັນ

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - ນັບຈຳນວນ position ທີ່ເປີດຢູ່ (ອ່ານຂໍ້ມູນໜ້ອຍ)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - ອ່ານລາຍລະອຽດຄົບຂອງ order/position ທີ່ເປີດຢູ່
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - ອ່ານສະເພາະ ticket ID (payload ນ້ອຍກວ່າ)

### ຂໍ້ມູນປະຫວັດ

* [order_history.md](./3.%20Positions_Orders/order_history.md) - ອ່ານ order/deal ໃນປະຫວັດຕາມຊ່ວງເວລາ
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - ອ່ານ position ທີ່ປິດແລ້ວໃນປະຫວັດ

### ການຄຳນວນ

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - ອ່ານມູນຄ່າ tick ແລະຂະໜາດ contract ສຳລັບຄຳນວນ P/L

---

## 📈 4. Market Depth (DOM)

* **ພາບລວມ:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### quote ລະດັບ Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - ສະໝັກຮັບ Market Depth ຂອງ symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - ອ່ານຂໍ້ມູນ order book ປັດຈຸບັນ
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - ຍົກເລີກການສະໝັກຮັບ Market Depth

---

## 🛠 5. ການດຳເນີນການຊື້ຂາຍ

* **ພາບລວມ:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### ສົ່ງ ແລະຈັດການ order

* [order_send.md](./5.%20Trading_Operations/order_send.md) - ສົ່ງ order ຕະຫຼາດ ຫຼື pending order
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - ແກ້ໄຂ SL/TP ຫຼືພາຣາມິເຕີຂອງ order
* [order_close.md](./5.%20Trading_Operations/order_close.md) - ປິດ position ທັງໝົດ ຫຼືບາງສ່ວນ

### ຄຳນວນກ່ອນຊື້ຂາຍ

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບການຊື້ຂາຍ
* [order_check.md](./5.%20Trading_Operations/order_check.md) - ກວດ trade request ກ່ອນ execute

---

## 📡 6. Streaming method

* **ພາບລວມ:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### update ລາຄາແບບ real-time

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - tick ສະຕຣີມ ແບບ real-time ສຳລັບ symbol

### ເຫດການຊື້ຂາຍ

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - ການປ່ຽນແປງ position/order (ເປີດ, ປິດ, ແກ້ໄຂ)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - ບັນທຶກ transaction ລະອຽດ (ປະຫວັດກວດສອບຄົບຖ້ວນ)

### ຕິດຕາມ position

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - update ກຳໄລ/ຂາດທຶນເປັນໄລຍະ
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - ລາຍຊື່ ticket ປັບປຸງເປັນໄລຍະ (ອ່ານຂໍ້ມູນໜ້ອຍ)

---

## 🎯 ທາງລັດຕາມສິ່ງທີ່ຕ້ອງການເຮັດ

| ຂ້ອຍຕ້ອງການ... | ໃຊ້ method ນີ້ |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ຂໍ້ມູນບັນຊີ** | |
| ອ່ານພາບລວມຂໍ້ມູນບັນຊີ | [account_summary](./1.%20Account_Information/account_summary.md) |
| ອ່ານຍອດເງິນບັນຊີ | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| ອ່ານທຶນຄົງເຫຼືອ | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| ອ່ານ leverage ຂອງບັນຊີ | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| ອ່ານສະກຸນເງິນຂອງບັນຊີ | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **position ແລະ order** | |
| ນັບ position ທີ່ເປີດຢູ່ | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| ອ່ານ order/position ທີ່ເປີດຢູ່ທັງໝົດ | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| ອ່ານສະເພາະ ticket ID | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| ອ່ານປະຫວັດ order | [order_history](./3.%20Positions_Orders/order_history.md) |
| ອ່ານປະຫວັດ position ທີ່ປິດແລ້ວ | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| ອ່ານຄ່າ tick ສຳລັບຄຳນວນ P/L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **Market Depth** | |
| ສະໝັກຮັບ quote Level II | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| ອ່ານຂໍ້ມູນ order book | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| ຍົກເລີກ Level II | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **ການຊື້ຂາຍ** | |
| ເປີດ position BUY ໃນຕະຫຼາດ | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| ເປີດ position SELL ໃນຕະຫຼາດ | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| ສົ່ງ order BUY LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| ສົ່ງ order SELL LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| ສົ່ງ order BUY STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| ສົ່ງ order SELL STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| ແກ້ໄຂ SL/TP ຂອງ position | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| ປິດ position | [order_close](./5.%20Trading_Operations/order_close.md) |
| ຄຳນວນ margin ກ່ອນຊື້ຂາຍ | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| ກວດການຊື້ຂາຍກ່ອນ execute | [order_check](./5.%20Trading_Operations/order_check.md) |
| **subscription ແບບ real-time** | |
| ຮັບລາຄາສົດ | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| ຕິດຕາມເຫດການຊື້ຂາຍ | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| ຕິດຕາມການປ່ຽນແປງກຳໄລ | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| ຕິດຕາມການປ່ຽນ ticket | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| ບັນທຶກ transaction ລະອຽດ | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 ແນວຄິດສຳຄັນ

### Return code (ການດຳເນີນການຊື້ຂາຍ)

* **10009** = ສຳເລັດ / DONE
* **10004** = ໄດ້ quote ໃໝ່ (Requote)
* **10006** = ປະຕິເສດ request
* **10013** = request ບໍ່ຖືກຕ້ອງ
* **10014** = ຂະໜາດຊື້ຂາຍບໍ່ຖືກຕ້ອງ
* **10015** = ລາຄາບໍ່ຖືກຕ້ອງ
* **10016** = stop ບໍ່ຖືກຕ້ອງ
* **10018** = ຕະຫຼາດປິດ
* **10019** = ເງິນບໍ່ພຽງພໍ
* **10031** = ບໍ່ມີ connection ກັບ server ຊື້ຂາຍ

ກວດ field `returned_code` ໃນຜົນຂອງການດຳເນີນການຊື້ຂາຍສະເໝີ.

---

## ໝາຍເຫດສຳຄັນ

* **ກວດ return code:** ການດຳເນີນການຊື້ຂາຍທຸກຄັ້ງຈະຄືນ status code (10009 = ສຳເລັດ)
* **ກວດພາຣາມິເຕີ:** ໃຊ້ `order_check()` ກ່ອນ `order_send()`
* **ຈັດການ exception:** ອາດເກີດ network/protocol error
* **Async context:** ຕ້ອງເອີ້ນ method ທັງໝົດພາຍໃນ async context
* **ປິດ ສະຕຣີມ ໃຫ້ຖືກຕ້ອງ:** ຍົກເລີກ ສະຕຣີມ ດ້ວຍ `cancellation_event`
* **Timestamp:** ເວລາບໍ່ໄດ້ເປັນ UTC ທັງໝົດ. field `*_utc` (ຕົວຢ່າງ `time_utc`, `time_msc_utc`) ເປັນ UTC; `time`/`time_msc` ໃຊ້ເຂດເວລາຂອງ server broker, ສ່ວນເວລາ session ຊື້ຂາຍຈະແຍກຕາມແຕ່ລະ session. ກວດປະເພດຂອງແຕ່ລະ field.
* **ຂໍ້ຈຳກັດຂອງ broker:** broker ທຸກລາຍບໍ່ໄດ້ຮອງຮັບ feature ທຸກຢ່າງ (DOM, hedging ແລະອື່ນໆ)
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ທຸກລາຍການມີ logic reconnect ຢູ່ໃນຕົວ

---

"ຊື້ຂາຍຢ່າງຮອບຄອບ, ຂຽນ code ໃຫ້ສະອາດ ແລະຂໍໃຫ້ async ສະຕຣີມ ຂອງທ່ານໄຫຼໄດ້ລຽນລື່ນສະເໝີ."
