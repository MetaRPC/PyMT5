# ກວດສອບຄວາມຖືກຕ້ອງຂອງ order

> **Request:** ກວດວ່າສາມາດດຳເນີນການ request ຊື້ຂາຍໄດ້ຫຼືບໍ່ ພາຍໃຕ້ສະພາບຕະຫຼາດປັດຈຸບັນ.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.order_check(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradeFunctions`
* **ຄຳນິຍາມ proto:** `OrderCheck` (ກຳນົດໄວ້ໃນ `mt5-term-api-trade-functions.proto`)
* **Enum ໃນ method ນີ້:** 4 enum ມີ constant 23 ຄ່າ (input 4 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradeFunctions`
* **method:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ກວດສອບ request ຊື້ຂາຍກ່ອນດຳເນີນການ.
* **ໃຊ້ເພື່ອຫຍັງ.** ກວດວ່າບັນຊີມີ margin ພຽງພໍຫຼືບໍ່ ແລະກວດຄ່າກຳນົດຂອງ order.
* **ໃຊ້ກ່ອນສົ່ງ.** ກວດ order ກ່ອນສົ່ງທຸກຄັ້ງ ເພື່ອຫຼີກລ່ຽງການຖືກປະຕິເສດ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ກວດຢືນຢັນວ່າ margin ພຽງພໍກ່ອນເປີດ position
* ກວດຄ່າກຳນົດຂອງ order (ລາຄາ, ປະລິມານ, SL/TP)
* ກວດຂໍ້ຈຳກັດຂອງ broker
* ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້
* ຄາດຄະເນການປ່ຽນແປງຂອງຍອດເງິນ/ມູນຄ່າທຶນ
* ປ້ອງກັນ order ຖືກປະຕິເສດ


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        ກວດວ່າສາມາດດຳເນີນການ request ຊື້ຂາຍໄດ້ສຳເລັດຫຼືບໍ່.

        ຄ່າທີ່ຄືນກັບ:
            OrderCheckData: ຜົນການກວດ request ຊື້ຂາຍ.
        """
```

**message ຂອງ request:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // request ຊື້ຂາຍທີ່ຈະກວດ
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // ປະເພດ operation ຊື້ຂາຍ
  uint64 expert_advisor_magic_number = 2;      // ID ຂອງ Expert Advisor
  uint64 order = 3;                            // ticket ຂອງ order
  string symbol = 4;                           // ຊື່ symbol
  double volume = 5;                           // ປະລິມານເປັນ lot
  double price = 6;                            // ລາຄາ
  double stop_limit = 7;                       // ລາຄາ Stop Limit
  double stop_loss = 8;                        // ລາຄາ Stop Loss
  double take_profit = 9;                      // ລາຄາ Take Profit
  uint64 deviation = 10;                       // ຄ່າຄາດເຄື່ອນສູງສຸດຈາກລາຄາ
  ENUM_ORDER_TYPE_TF order_type = 11;          // ປະເພດ order
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // ວິທີດຳເນີນ order
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // ໄລຍະເວລາຂອງ order
  google.protobuf.Timestamp expiration = 14;   // ເວລາໝົດອາຍຸ
  string comment = 15;                         // comment
  uint64 position = 16;                        // ticket ຂອງ position
  uint64 position_by = 17;                     // ticket ຂອງ position ທິດທາງກົງກັນຂ້າມ
  google.protobuf.Timestamp expiration_utc = 18;  // ເວລາໝົດອາຍຸ (UTC)
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| Parameter            | Type                           | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | request ຊື້ຂາຍທີ່ຈະກວດ                     |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດຂອງ operation (ບໍ່ບັງຄັບ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

---

## ⬆️ ຂໍ້ມູນຂາອອກ

ຄືນຄ່າເປັນອັອບເຈັກ `OrderCheckData` ພ້ອມຜົນການກວດສອບ.

**field ຂອງ OrderCheckData:**

| Field                    | Type                          | ຄຳອະທິບາຍ                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | ໂຄງສ້າງຜົນການກວດສອບ                  |

**field ຂອງ MrpcMqlTradeCheckResult:**

| Field                | Type      | ຄຳອະທິບາຍ                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | ລະຫັດຜົນການເຮັດວຽກ (0 = ສຳເລັດ)      |
| `balance_after_deal` | `double`  | ຍອດເງິນຫຼັງດຳເນີນການ order            |
| `equity_after_deal`  | `double`  | ມູນຄ່າທຶນຫຼັງດຳເນີນການ order           |
| `profit`             | `double`  | ກຳໄລ/ຂາດທຶນທີ່ຄາດຄະເນ                 |
| `margin`             | `double`  | margin ທີ່ຕ້ອງໃຊ້                      |
| `free_margin`        | `double`  | margin ຄົງເຫຼືອຫຼັງ order                 |
| `margin_level`       | `double`  | ລະດັບ margin ເປັນເປີເຊັນ                |
| `comment`            | `string`  | comment ຫຼືຄຳອະທິບາຍ error                |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

ໃຊ້ໃນ `MrpcMqlTradeRequest` ເພື່ອລະບຸປະເພດ operation ຊື້ຂາຍ.

| ຊື່ constant           | Value | ຄຳອະທິບາຍ                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | ສົ່ງ order ແບບ MARKET                   |
| `TRADE_ACTION_PENDING`  | 1     | ສົ່ງ order ທີ່ລໍຖ້າ                    |
| `TRADE_ACTION_SLTP`     | 2     | ແກ້ໄຂ SL/TP                         |
| `TRADE_ACTION_MODIFY`   | 3     | ແກ້ໄຂ order                         |
| `TRADE_ACTION_REMOVE`   | 4     | ລຶບ order                            |
| `TRADE_ACTION_CLOSE_BY` | 5     | ປິດ position ດ້ວຍ position ທິດທາງກົງກັນຂ້າມ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# ເຂົ້າເຖິງຄ່າ enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

ໃຊ້ໃນ `MrpcMqlTradeRequest` ເພື່ອລະບຸປະເພດ order.

| ຊື່ constant                  | Value | ຄຳອະທິບາຍ                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | order BUY ແບບ MARKET                     |
| `ORDER_TYPE_TF_SELL`           | 1     | order SELL ແບບ MARKET                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | order ທີ່ລໍຖ້າແບບ BUY LIMIT              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | order ທີ່ລໍຖ້າແບບ SELL LIMIT             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | order ທີ່ລໍຖ້າແບບ BUY STOP               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | order ທີ່ລໍຖ້າແບບ SELL STOP              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | order ທີ່ລໍຖ້າແບບ BUY STOP LIMIT         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | order ທີ່ລໍຖ້າແບບ SELL STOP LIMIT        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | ປິດ position ດ້ວຍ position ທິດທາງກົງກັນຂ້າມ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# ເຂົ້າເຖິງຄ່າ enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

ໃຊ້ໃນ `MrpcMqlTradeRequest` ເພື່ອລະບຸວິທີດຳເນີນການ order.

| ຊື່ constant           | Value | ຄຳອະທິບາຍ                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | ດຳເນີນການໃຫ້ຄົບທັງຈຳນວນ ຫຼືຍົກເລີກ                         |
| `ORDER_FILLING_IOC`     | 1     | ດຳເນີນການທັນທີ ຫຼືຍົກເລີກ                  |
| `ORDER_FILLING_RETURN`  | 2     | ດຳເນີນການຕາມປະລິມານທີ່ມີ ແລະປ່ອຍສ່ວນທີ່ເຫຼືອຄ້າງໄວ້ໃນລະບົບ                         |
| `ORDER_FILLING_BOC`     | 3     | ລົງໃນ order book ຫຼືຍົກເລີກ                       |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# ເຂົ້າເຖິງຄ່າ enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

ໃຊ້ໃນ `MrpcMqlTradeRequest` ເພື່ອລະບຸໄລຍະເວລາຂອງ order.

| ຊື່ constant              | Value | ຄຳອະທິບາຍ                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | ໃຊ້ໄດ້ຈົນກວ່າຈະຍົກເລີກ                  |
| `ORDER_TIME_DAY`           | 1     | ໃຊ້ໄດ້ຈົນສິ້ນສຸດມື້ຊື້ຂາຍປັດຈຸບັນ        |
| `ORDER_TIME_SPECIFIED`     | 2     | ໃຊ້ໄດ້ຈົນຮອດວັນທີແລະເວລາທີ່ກຳນົດ             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | ໃຊ້ໄດ້ຈົນຮອດມື້ທີ່ກຳນົດ              |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# ເຂົ້າເຖິງຄ່າ enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[OrderCheck - ວິທີເຮັດວຽກ](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ບໍ່ດຳເນີນການ order:** method ນີ້ບໍ່ສົ່ງ order ໄປດຳເນີນການ, ແຕ່ກວດສອບຢ່າງດຽວ.
* **ໂຄງສ້າງຊ້ອນກັນ:** request ໃຊ້ `OrderCheckRequest` ຊຶ່ງມີ `MrpcMqlTradeRequest` ຢູ່ພາຍໃນ.
* **ກວດ margin:** ຄືນຄ່າ margin ທີ່ຕ້ອງໃຊ້ ແລະ margin ຄົງເຫຼືອຫຼັງ order.
* **ລະຫັດຜົນການເຮັດວຽກ:** ກວດ field `returned_code` (0 = ສຳເລັດ).
* **ແນວປະຕິບັດທີ່ດີ:** ກວດສອບກ່ອນສົ່ງທຸກຄັ້ງ, ໂດຍສະເພາະເມື່ອໃຊ້ປະລິມານຫຼາຍ.
* **ບໍ່ໄດ້ຮັບປະກັນວ່າຈະດຳເນີນການສຳເລັດ:** ການກວດຜ່ານບໍ່ໄດ້ຮັບປະກັນວ່າ order ຈະຖືກຈັບຄູ່; ສະພາບຕະຫຼາດ (ລາຄາ, Spread, margin) ອາດປ່ຽນກ່ອນເອີ້ນ `order_send`.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດສອບ order ແບບພື້ນຖານ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # ສ້າງ request ເພື່ອກວດ order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # ກວດຄວາມຖືກຕ້ອງຂອງ order
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = ຖືກຕ້ອງ
            print(f"[VALID] ສາມາດດຳເນີນການ order ໄດ້!")
            print(f"  margin ທີ່ຕ້ອງໃຊ້: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  margin ຄົງເຫຼືອຫຼັງ order: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  ຍອດເງິນຫຼັງດຳເນີນການ: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] ບໍ່ສາມາດດຳເນີນການ order ໄດ້!")
            print(f"  ລະຫັດ: {result.mql_trade_check_result.returned_code}")
            print(f"  comment: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) ຮູບແບບການກວດແລ້ວສົ່ງ order

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # ສ້າງ request ເພື່ອກວດ order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # ກ່ອນອື່ນ ກວດ order
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] order ຖືກຕ້ອງ")
            print(f"  margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # ຈາກນັ້ນສົ່ງ order ແບບ market.
            # OrderSendRequest ໃຊ້ໂຄງສ້າງແບບຮາບພຽງ (ບໍ່ມີ mql_trade_request) ແລະຢູ່ໃນ trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] ດຳເນີນການ order ແລ້ວ!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  ລາຄາ: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] ບໍ່ສາມາດສົ່ງ order ໄດ້")
            print(f"  ເຫດຜົນ: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) ກວດຫຼາຍຂະໜາດປະລິມານ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("ກຳລັງກວດປະລິມານຂອງ EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lot - "
                      f"margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"ຄົງເຫຼືອ: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lot - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) ຊອກຫາປະລິມານສູງສຸດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # ຄົ້ນຫາປະລິມານສູງສຸດດ້ວຍ binary search
        current = 0.01

        while current <= 10.0:  # ກວດໄດ້ສູງສຸດ 10 lot
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] ປະລິມານສູງສຸດ: {max_volume:.2f} lot")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) ຄຳນວນການໃຊ້ margin

> **ໝາຍເຫດ:** margin ທີ່ຕ້ອງໃຊ້ບໍ່ແມ່ນຄ່າຂາດທຶນສູງສຸດຂອງການຊື້ຂາຍ. ຕົວຢ່າງນີ້ວັດ **ການໃຊ້ margin**, ບໍ່ແມ່ນຄວາມສ່ຽງ; ຖ້າຈະຄຳນວນຄວາມສ່ຽງຈິງ (ການຂາດທຶນຈົນເຖິງ SL) ໃຫ້ໃຊ້ `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # ດຶງຍອດເງິນປັດຈຸບັນ
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # ກວດ order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  ປະລິມານ: {volume:.2f} lot")
            print(f"  ຍອດເງິນປັດຈຸບັນ: ${current_balance:,.2f}")
            print(f"  margin ທີ່ຕ້ອງໃຊ້: ${margin_required:,.2f}")
            print(f"  ການໃຊ້ margin: {margin_use_percent:.2f}% ຂອງຍອດເງິນ")
            print(f"  margin ຄົງເຫຼືອຫຼັງ order: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) ກວດ order ກ່ອນຊື້ຂາຍອັດຕະໂນມັດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """ກວດສອບ order ກ່ອນດຳເນີນການ"""

        # ກວດ order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # ກວດເກນ margin ຄົງເຫຼືອ (ຕົວຢ່າງ ຂັ້ນຕ່ຳ 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'margin ຄົງເຫຼືອບໍ່ພຽງພໍ (< 30%)'
            }

        # ດຳເນີນການ order. OrderSendRequest ໃຊ້ໂຄງສ້າງແບບຮາບພຽງ (ບໍ່ມີ mql_trade_request) ແລະຢູ່ໃນ
        # trading_helper; ນຳ field ທີ່ກວດຜ່ານແລ້ວໄປໃສ່ request ໃໝ່ (ປະເພດ order TF ແລະ TMT5
        # ໃຊ້ຄ່າຕົວເລກດຽວກັນ, ຈຶ່ງໃຊ້ order_type ເປັນ operation ໄດ້).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # ສ້າງ request ຊື້ຂາຍ
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, ລາຄາ: {result['price']}")
        else:
            print(f"[FAILED] ຂັ້ນຕອນ: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OrderSend](./order_send.md) - ສົ່ງ order ຫຼັງຈາກກວດສອບແລ້ວ
* [OrderCalcMargin](./order_calc_margin.md) - ຄຳນວນສະເພາະ margin
* [OrderCalcProfit](./order_calc_profit.md) - ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ
* [AccountSummary](../1.%20Account_Information/account_summary.md) - ດຶງຍອດເງິນ/margin ຂອງບັນຊີ
