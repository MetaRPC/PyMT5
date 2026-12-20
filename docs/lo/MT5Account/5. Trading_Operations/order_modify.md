# ແກ້ໄຂ order ຫຼື position

> **Request:** ປ່ຽນ Stop Loss, Take Profit, ລາຄາ ຫຼືວັນໝົດອາຍຸຂອງ order ຫຼື position.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.order_modify(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradingHelper`
* **ຄຳນິຍາມ proto:** `OrderModify` (ກຳນົດໄວ້ໃນ `mt5-term-api-trading-helper.proto`)
* **Enum ໃນ method ນີ້:** ມີ 1 enum ທີ່ມີ 4 constant (input 1 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradingHelper`
* **method:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** ປ່ຽນ SL/TP, ລາຄາ ຫຼືວັນໝົດອາຍຸຂອງ order ຫຼື position ທີ່ມີຢູ່.
* **ໃຊ້ເມື່ອໃດ.** ເມື່ອຕ້ອງການປັບການຄວບຄຸມຄວາມສ່ຽງ ຫຼືລາຍລະອຽດຂອງ order ທີ່ລໍຖ້າ.
* **ຕັ້ງຄ່າເປັນສູນ.** ກຳນົດ 0 ເພື່ອລຶບ SL ຫຼື TP.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເມື່ອຕ້ອງການ:

* ເພີ່ມ ຫຼືແກ້ໄຂລະດັບ Stop Loss
* ເພີ່ມ ຫຼືແກ້ໄຂລະດັບ Take Profit
* ປ່ຽນລາຄາຂອງ order ທີ່ລໍຖ້າ
* ອັບເດດເວລາໝົດອາຍຸຂອງ order
* ປັບ trailing stop
* ລຶບ SL/TP (ກຳນົດເປັນ 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ປ່ຽນ order ຫຼື position ທີ່ມີຢູ່ໂດຍບໍ່ຂັດຈັງຫວະການເຮັດວຽກ.

        ຄ່າທີ່ຄືນກັບ:
            OrderModifyData: ຜົນຕອບກັບທີ່ມີຂໍ້ມູນ order/deal ທີ່ອັບເດດແລ້ວ.
        """
```

**message ຂອງ request:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // ticket ຂອງ order/position ທີ່ຈະແກ້ໄຂ
  double stop_loss = 2;                          // ລາຄາ Stop Loss ໃໝ່ (0 = ລຶບ)
  double take_profit = 3;                        // ລາຄາ Take Profit ໃໝ່ (0 = ລຶບ)
  double price = 4;                              // ລາຄາໃໝ່ (ສຳລັບ order ທີ່ລໍຖ້າ)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // ປະເພດເວລາໝົດອາຍຸໃໝ່
  google.protobuf.Timestamp expiration_time = 6;       // ເວລາໝົດອາຍຸໃໝ່
  double stop_limit = 8;                         // ລາຄາ Stop Limit ໃໝ່
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | request ສຳລັບແກ້ໄຂ (ເບິ່ງ field ຂ້າງເທິງ)     |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດຂອງ operation (ບໍ່ບັງຄັບ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

---

## ⬆️ ຜົນທີ່ໄດ້ຮັບ

ຄືນຄ່າເປັນອັອບເຈັກ `OrderModifyData`.

**field ໃນ OrderModifyData:**

| field                         | ປະເພດ    | ຄຳອະທິບາຍ                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | ລະຫັດຜົນການເຮັດວຽກ (10009 = ສຳເລັດ)   |
| `returned_string_code`        | `string`  | ລະຫັດຜົນການເຮັດວຽກແບບ string         |
| `returned_code_description`   | `string`  | ຄຳອະທິບາຍລະຫັດຜົນການເຮັດວຽກ           |
| `deal`                        | `uint64`  | ticket ຂອງ deal (ຖ້າດຳເນີນການແລ້ວ)     |
| `order`                       | `uint64`  | ticket ຂອງ order                         |
| `volume`                      | `double`  | ປະລິມານ                               |
| `price`                       | `double`  | ລາຄາທີ່ດຳເນີນການ                     |
| `bid`                         | `double`  | ລາຄາ Bid ປັດຈຸບັນ                       |
| `ask`                         | `double`  | ລາຄາ Ask ປັດຈຸບັນ                       |
| `comment`                     | `string`  | comment ຈາກ broker                       |
| `request_id`                  | `uint64`  | ID ຂອງ request                           |
| `ret_code_external`           | `uint32`  | ລະຫັດຜົນພາຍນອກ                         |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

ໃຊ້ໃນ `OrderModifyRequest` ເພື່ອລະບຸປະເພດເວລາໝົດອາຍຸ.

| ຊື່ constant                   | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | ໃຊ້ໄດ້ຈົນກວ່າຈະຍົກເລີກ                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | ໃຊ້ໄດ້ຈົນຮອດທ້າຍມື້ຊື້ຂາຍປັດຈຸບັນ       |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | ໃຊ້ໄດ້ຈົນຮອດວັນທີ່ກຳນົດ                 |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | ໃຊ້ໄດ້ຮອດມື້ທີ່ກຳນົດ                    |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ເຂົ້າເຖິງຄ່າ enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OrderModify - ວິທີເຮັດວຽກ](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຂຶ້ນຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **ລຶບໂດຍຕັ້ງເປັນສູນ:** ຕັ້ງ `stop_loss=0` ຫຼື `take_profit=0` ເພື່ອລຶບຄ່ານັ້ນ.
* **ຄົງຄ່າໜຶ່ງໄວ້:** ເນື່ອງຈາກຄ່າ 0 ຈະລຶບລະດັບນັ້ນ, ຫາກປ່ຽນຄ່າໜຶ່ງແຕ່ຕ້ອງການຄົງອີກຄ່າໄວ້ ໃຫ້ສົ່ງຄ່າປັດຈຸບັນຂອງຄ່າທີ່ຈະຄົງໄວ້ອີກຄັ້ງ (ອ່ານໄດ້ຈາກ `opened_orders().position_infos`).
* **ticket:** ສຳລັບ position ໃຫ້ໃຊ້ ticket ຂອງ position, ສ່ວນ order ທີ່ລໍຖ້າໃຫ້ໃຊ້ ticket ຂອງ order. `deal` ຈາກ `order_send` ຢ່າງດຽວບໍ່ແມ່ນ ticket ຂອງ position.
* **order ທີ່ລໍຖ້າ:** ສາມາດປ່ຽນລາຄາ ແລະເວລາໝົດອາຍຸໄດ້.
* **position ຕະຫຼາດ:** ສາມາດປ່ຽນໄດ້ສະເພາະ SL/TP ເທົ່ານັ້ນ.
* **ໄລຍະຫ່າງຕ່ຳສຸດ:** broker ກຳນົດໄລຍະຫ່າງຕ່ຳສຸດລະຫວ່າງລາຄາປັດຈຸບັນກັບ SL/TP.
* **ລະດັບ freeze:** ບໍ່ສາມາດປ່ຽນ order ທີ່ຢູ່ໃກ້ລາຄາຕະຫຼາດເກີນໄປໄດ້ (ຂຶ້ນກັບການຕັ້ງຄ່າຂອງ broker).

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ເພີ່ມ Stop Loss ໃຫ້ position

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # ອ່ານລາຄາປັດຈຸບັນ
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # ຕັ້ງ SL ໃຫ້ຕ່ຳກວ່າລາຄາປັດຈຸບັນ 50 pips
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # ປ່ຽນ position ເພື່ອເພີ່ມ SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 ຈະລຶບ TP (ຫາກຕ້ອງການຄົງໄວ້ ໃຫ້ສົ່ງຄ່າປັດຈຸບັນຂອງມັນ)
            price=0         # ບໍ່ໄດ້ໃຊ້ກັບ position ຕະຫຼາດ
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ເພີ່ມ Stop Loss ທີ່ {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) ປ່ຽນທັງ SL ແລະ TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # ອ່ານລາຄາປັດຈຸບັນ
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 pips (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ປ່ຽນ SL/TP ແລ້ວ!")
        print(f"  SL ໃໝ່: {new_sl:.5f}")
        print(f"  TP ໃໝ່: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) ລຶບ Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # ຕັ້ງ SL ເປັນ 0 ເພື່ອລຶບມັນ
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # ລຶບ SL
            take_profit=0,   # 0 ຈະລຶບ TP (ຫາກຕ້ອງການຄົງໄວ້ ໃຫ້ສົ່ງຄ່າປັດຈຸບັນຂອງມັນ)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ລຶບ Stop Loss ແລ້ວ!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) ປ່ຽນລາຄາຂອງ order ທີ່ລໍຖ້າ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # ອ່ານລາຄາປັດຈຸບັນ
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # ກຳນົດລາຄາ BUY LIMIT ໃໝ່ (ຕ່ຳກວ່າລາຄາປັດຈຸບັນ 15 pips)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # ticket ຂອງ order ທີ່ລໍຖ້າ
            stop_loss=0,
            take_profit=0,
            price=new_price  # ລາຄາເຂົ້າໃໝ່
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ປ່ຽນລາຄາ order ທີ່ລໍຖ້າເປັນ {new_price:.5f} ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) ຕົວຢ່າງການໃຊ້ trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # ອ່ານລາຄາປັດຈຸບັນ
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # ຄຳນວນ SL ໃໝ່
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # ປ່ຽນຄ່າສະເພາະເມື່ອ SL ໃໝ່ສູງກວ່າເກົ່າ (ສຳລັບ BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] ປ່ຽນ SL ເປັນ {new_sl:.5f} ແລ້ວ")
                last_sl = new_sl

            await asyncio.sleep(1)  # ກວດເບິ່ງທຸກ 1 ວິນາທີ

    except KeyboardInterrupt:
        print("\nຢຸດ trailing stop ແລ້ວ")

    finally:
        await account.channel.close()

# ຕັ້ງ trailing stop ໃຫ້ຫ່າງຈາກລາຄາ 30 pips
asyncio.run(trailing_stop(123456, 30))
```

### 6) ຕັ້ງ Stop Loss ທີ່ຈຸດຄຸ້ມທຶນ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # ອ່ານລາຍລະອຽດຂອງ position
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] ບໍ່ພົບ position ໝາຍເລກ #{ticket}")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # ກຳໄລເປັນ pips ຂຶ້ນກັບທິດທາງຂອງ position
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # ຍ້າຍ SL ໄປທີ່ຈຸດຄຸ້ມທຶນ
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # ຕັ້ງ SL ເທົ່າກັບລາຄາເຂົ້າ
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ {entry_price:.5f} ແລ້ວ")
            print(f"  ກຳໄລປັດຈຸບັນ: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] ກຳໄລ {profit_pips:.1f} pips < ຄ່າເລີ່ມ {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# ຍ້າຍໄປຈຸດຄຸ້ມທຶນເມື່ອກຳໄລຮອດ 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OrderSend](./order_send.md) - ເປີດ position
* [OrderClose](./order_close.md) - ປິດ position
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ອ່ານລາຍລະອຽດ position
