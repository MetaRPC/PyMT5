# ສົ່ງຄຳສັ່ງຕະຫຼາດ ຫຼືຄຳສັ່ງລໍຖ້າ

> **Request:** ສົ່ງຄຳສັ່ງຕະຫຼາດ ຫຼືຄຳສັ່ງລໍຖ້າໄປຍັງ server ຊື້ຂາຍ.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.order_send(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradingHelper`
* **ຄຳນິຍາມ proto:** `OrderSend` (ກຳນົດໄວ້ໃນ `mt5-term-api-trading-helper.proto`)
* **enum ໃນ method ນີ້:** 2 enum ມີ 13 constant (input 2 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradingHelper`
* **method:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** ສົ່ງຄຳສັ່ງຕະຫຼາດ ຫຼືຄຳສັ່ງລໍຖ້າໄປຍັງ server ຊື້ຂາຍ MT5.
* **ໃຊ້ເມື່ອໃດ.** ເປັນ method ຫຼັກສຳລັບເປີດ position ແລະວາງຄຳສັ່ງລໍຖ້າ.
* **ລະຫັດເມື່ອສຳເລັດ.** ລະຫັດຜົນການເຮັດວຽກ 10009 ໝາຍເຖິງສຳເລັດ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ເປີດ position ຕະຫຼາດ (BUY ຫຼື SELL)
* ວາງຄຳສັ່ງລໍຖ້າ (LIMIT, STOP, STOP_LIMIT)
* ກຳນົດລະດັບ Stop Loss ແລະ Take Profit
* ລະບຸເວລາໝົດອາຍຸຂອງຄຳສັ່ງ
* ເພີ່ມ comment ແລະ magic number ໃຫ້ຄຳສັ່ງ

---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OrderSend - ວິທີເຮັດວຽກ](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        ສົ່ງຄຳສັ່ງຕະຫຼາດ ຫຼືຄຳສັ່ງລໍຖ້າໄປຍັງ server ຊື້ຂາຍໂດຍບໍ່ຂັດຈັງຫວະການເຮັດວຽກ.

        Returns:
            OrderSendData: response ທີ່ມີຂໍ້ມູນຢືນຢັນ deal/order.
        """
```

**message ຂອງ request:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // symbol ທີ່ຊື້ຂາຍ
  TMT5_ENUM_ORDER_TYPE operation = 2;            // ປະເພດຄຳສັ່ງ (BUY, SELL, BUY_LIMIT ແລະອື່ນໆ)
  double volume = 3;                             // ຂະໜາດຄຳສັ່ງເປັນ lot
  double price = 4;                              // ລາຄາຄຳສັ່ງ (ສຳລັບຄຳສັ່ງລໍຖ້າ)
  uint64 slippage = 5;                           // slippage ສູງສຸດເປັນ point
  double stop_loss = 6;                          // ລາຄາ Stop Loss (ບໍ່ບັງຄັບ)
  double take_profit = 7;                        // ລາຄາ Take Profit (ບໍ່ບັງຄັບ)
  string comment = 8;                            // comment ຂອງຄຳສັ່ງ
  uint64 expert_id = 9;                          // ID ຂອງ Expert Advisor (magic number)
  double stop_limit_price = 10;                  // ລາຄາ Stop Limit (ສຳລັບຄຳສັ່ງ STOP_LIMIT)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // ປະເພດເວລາໝົດອາຍຸ (GTC, DAY ແລະອື່ນໆ)
  google.protobuf.Timestamp expiration_time = 12;       // ເວລາໝົດອາຍຸ
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | request ຂອງຄຳສັ່ງ (ເບິ່ງ field ຂ້າງເທິງ)      |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດຂອງ operation (ບໍ່ບັງຄັບ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

---

## ⬆️ ຂໍ້ມູນຂາອອກ

ຄືນຄ່າເປັນອັອບເຈັກ `OrderSendData`.

**field ໃນ OrderSendData:**

| field                         | ປະເພດ    | ຄຳອະທິບາຍ                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | ລະຫັດຜົນການເຮັດວຽກ (10009 = ສຳເລັດ)       |
| `deal`                        | `uint32`  | ticket ຂອງ deal (ສຳລັບຄຳສັ່ງຕະຫຼາດ)          |
| `order`                       | `uint32`  | ticket ຂອງ order (ສຳລັບຄຳສັ່ງລໍຖ້າ)          |
| `volume`                      | `double`  | ປະລິມານທີ່ດຳເນີນການແລ້ວ                  |
| `price`                       | `double`  | ລາຄາທີ່ດຳເນີນການ                         |
| `bid`                         | `double`  | ລາຄາ Bid ປັດຈຸບັນ                          |
| `ask`                         | `double`  | ລາຄາ Ask ປັດຈຸບັນ                          |
| `comment`                     | `string`  | comment ຈາກ broker                         |
| `request_id`                  | `uint32`  | ID ຂອງ request                              |
| `ret_code_external`           | `uint64`  | ລະຫັດຜົນພາຍນອກ                             |
| `returned_string_code`        | `string`  | ລະຫັດຜົນການເຮັດວຽກແບບ string              |
| `returned_code_description`   | `string`  | ຄຳອະທິບາຍລະຫັດຜົນການເຮັດວຽກ               |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `TMT5_ENUM_ORDER_TYPE`

ໃຊ້ໃນ `OrderSendRequest` ເພື່ອລະບຸປະເພດຄຳສັ່ງ.

| ຊື່ constant                     | ຄ່າ   | ຄຳອະທິບາຍ                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | ຄຳສັ່ງ BUY ແບບຕະຫຼາດ                   |
| `TMT5_ORDER_TYPE_SELL`            | 1     | ຄຳສັ່ງ SELL ແບບຕະຫຼາດ                  |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | ຄຳສັ່ງ BUY LIMIT ແບບລໍຖ້າ               |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | ຄຳສັ່ງ SELL LIMIT ແບບລໍຖ້າ              |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | ຄຳສັ່ງ BUY STOP ແບບລໍຖ້າ                |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | ຄຳສັ່ງ SELL STOP ແບບລໍຖ້າ               |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | ຄຳສັ່ງ BUY STOP LIMIT ແບບລໍຖ້າ          |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | ຄຳສັ່ງ SELL STOP LIMIT ແບບລໍຖ້າ         |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | ປິດດ້ວຍ position ຝັ່ງກົງກັນຂ້າມ          |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ເຂົ້າເຖິງຄ່າ enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

ໃຊ້ໃນ `OrderSendRequest` ເພື່ອລະບຸອາຍຸຂອງຄຳສັ່ງ.

| ຊື່ constant                   | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | ໃຊ້ໄດ້ຈົນກວ່າຈະຍົກເລີກ                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | ໃຊ້ໄດ້ຈົນຮອດທ້າຍມື້ຊື້ຂາຍປັດຈຸບັນ       |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | ໃຊ້ໄດ້ຈົນຮອດວັນທີ່ກຳນົດ                 |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | ໃຊ້ໄດ້ຮອດມື້ທີ່ກຳນົດ                    |

**Usage:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ເຂົ້າເຖິງຄ່າ enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຂຶ້ນຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **ລະຫັດຜົນ:** ກວດສອບ `returned_code == 10009` ທຸກຄັ້ງເພື່ອຢືນຢັນວ່າສຳເລັດ.
* **ຄຳສັ່ງຕະຫຼາດ ແລະຄຳສັ່ງລໍຖ້າ:** ໃຊ້ operation 0 (BUY) ຫຼື 1 (SELL) ສຳລັບຄຳສັ່ງຕະຫຼາດ, ແລະໃຊ້ລະຫັດອື່ນສຳລັບຄຳສັ່ງລໍຖ້າ.
* **slippage:** ກຳນົດ slippage ທີ່ເໝາະສົມໃຫ້ຄຳສັ່ງຕະຫຼາດ ເພື່ອໃຫ້ລາຄາປ່ຽນແປງໄດ້ຕາມທີ່ຍອມຮັບ.
* **volume:** ລະບຸ volume ເປັນ lot (ຕົວຢ່າງ 0.01 = 1 micro lot).
* **SL/TP:** ສາມາດກຳນົດຕອນວາງຄຳສັ່ງ ຫຼືປ່ຽນພາຍຫຼັງໄດ້.
* **magic number:** ໃຊ້ `expert_id` ເພື່ອລະບຸຄຳສັ່ງທີ່ມາຈາກ EA ຂອງທ່ານ.
* **ຜົນລັບ (deal/order):** `order_send` ຄືນຄ່າ `deal` (ID ຂອງ deal) ແລະ `order` (ticket ຂອງ order ທີ່ລໍຖ້າ). ຫາກຕ້ອງການປ່ຽນ ຫຼືປິດ **position** ທີ່ເປີດແລ້ວ, ຢ່າໃຊ້ `deal` ເປັນ ticket ຂອງ position. ໃຫ້ອ່ານ ticket ຈາກ `opened_orders().position_infos`.
* **ກວດສອບກ່ອນສົ່ງ:** ໃຊ້ `order_check` ເພື່ອກວດສອບຄຳສັ່ງກ່ອນສົ່ງ.

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ສົ່ງຄຳສັ່ງ BUY ແບບຕະຫຼາດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # ສ້າງ request ສຳລັບຄຳສັ່ງ BUY ແບບຕະຫຼາດ
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (1 micro lot)
            price=0,      # ໃຊ້ 0 ສຳລັບຄຳສັ່ງຕະຫຼາດ
            slippage=20,  # slippage ສູງສຸດ 20 point
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # ສົ່ງຄຳສັ່ງ
        result = await account.order_send(request)

        # ກວດເບິ່ງຜົນລັບ
        if result.returned_code == 10009:
            print(f"[SUCCESS] ດຳເນີນຄຳສັ່ງແລ້ວ!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Price: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Description: {result.returned_code_description}")
            print(f"  Comment: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) ສົ່ງຄຳສັ່ງຕະຫຼາດພ້ອມ SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # ອ່ານລາຄາປັດຈຸບັນກ່ອນ
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # ຄຳນວນລະດັບ SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips below
        tp_price = current_ask + (50 * pip_size)  # 50 pips above

        # ສ້າງຄຳສັ່ງ BUY ພ້ອມ SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ດຳເນີນຄຳສັ່ງພ້ອມ SL/TP ແລ້ວ!")
            print(f"  Entry: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) ວາງຄຳສັ່ງ BUY LIMIT ແບບລໍຖ້າ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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

        # ວາງ BUY LIMIT ຕ່ຳກວ່າລາຄາປັດຈຸບັນ 20 pips
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # ສ້າງຄຳສັ່ງ BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Not used for pending orders
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ວາງຄຳສັ່ງ BUY LIMIT ແລ້ວ!")
            print(f"  Order: #{result.order}")
            print(f"  Price: {limit_price:.5f}")
            print(f"  Current: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) ວາງຄຳສັ່ງ BUY STOP ພ້ອມກຳນົດເວລາໝົດອາຍຸ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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

        current_ask = tick.ask

        # ວາງ BUY STOP ສູງກວ່າລາຄາປັດຈຸບັນ 20 pips
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # ກຳນົດໃຫ້ໝົດອາຍຸອີກ 1 ຊົ່ວໂມງນັບຈາກຕອນນີ້
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # ສ້າງຄຳສັ່ງ BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ວາງຄຳສັ່ງ BUY STOP ແລ້ວ!")
            print(f"  Order: #{result.order}")
            print(f"  Price: {stop_price:.5f}")
            print(f"  Expires: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) ສົ່ງຫຼາຍຄຳສັ່ງພ້ອມ error-handling

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Successful: {successful}, Failed: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) ສົ່ງຄຳສັ່ງພ້ອມ logic ສຳລັບລອງໃໝ່

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # seconds

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] ດຳເນີນຄຳສັ່ງສຳເລັດໃນການລອງຄັ້ງທີ {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Price: {result.price}")
                break
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"  Description: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Retrying in {retry_delay} seconds...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  ລອງຄົບຈຳນວນສູງສຸດແລ້ວ. ຢຸດລອງ.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 See also

* [OrderCheck](./order_check.md) - ກວດສອບຄຳສັ່ງກ່ອນສົ່ງ
* [OrderModify](./order_modify.md) - ປ່ຽນຄຳສັ່ງທີ່ມີຢູ່
* [OrderClose](./order_close.md) - ປິດ position
* [OrderCalcMargin](./order_calc_margin.md) - ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້
* [OrderCalcProfit](./order_calc_profit.md) - ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ
