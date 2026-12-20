# ປິດ position ຫຼື order

> **Request:** ປິດ position ແບບ market ຫຼືລຶບ order ທີ່ລໍຖ້າຢູ່.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.order_close(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradingHelper`
* **ຄຳນິຍາມ proto:** `OrderClose` (ກຳນົດໄວ້ໃນ `mt5-term-api-trading-helper.proto`)
* **Enum ໃນ method ນີ້:** 1 enum ມີ 3 constant (output 1 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradingHelper`
* **method:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ປິດ position ແບບ market ຫຼືລຶບ order ທີ່ລໍຖ້າຢູ່.
* **ໃຊ້ເພື່ອຫຍັງ.** ອອກຈາກ position ຫຼືຍົກເລີກ order ທີ່ລໍຖ້າ.
* **ປິດບາງສ່ວນ.** ກຳນົດ volume ໃຫ້ນ້ອຍກວ່າ volume ຂອງ position ເພື່ອປິດບາງສ່ວນ, ຫຼືກຳນົດເປັນ 0 ເພື່ອປິດທັງໝົດ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ປິດ position ແບບ market ທັງໝົດ ຫຼືບາງສ່ວນ
* ລຶບ order ທີ່ລໍຖ້າຢູ່
* ອອກຈາກ position ທີ່ຂາດທຶນຢ່າງໄວ
* ຮັບກຳໄລຈາກ position ທີ່ໄດ້ກຳໄລ
* ຍົກເລີກ order ທີ່ຍັງບໍ່ຖືກດຳເນີນການ


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ປິດ order ແບບ market ຫຼື pending ແບບ asynchronous.

        ຄ່າທີ່ຄືນກັບ:
            OrderCloseData: ຜົນການປິດ ແລະລະຫັດຜົນການເຮັດວຽກ.
        """
```

**message ຂອງ request:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // ticket ຂອງ order/position ທີ່ຈະປິດ
  double volume = 2;      // ປະລິມານທີ່ຈະປິດ (0 = ປິດທັງໝົດ)
  int32 slippage = 5;     // slippage ສູງສຸດເປັນ point
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| Parameter            | Type                           | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | request ສຳລັບປິດ (ເບິ່ງ field ຂ້າງເທິງ)     |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດຂອງ operation (ບໍ່ບັງຄັບ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

---

## ⬆️ ຂໍ້ມູນຂາອອກ

ຄືນຄ່າເປັນອັອບເຈັກ `OrderCloseData`.

**field ຂອງ OrderCloseData:**

| Field                         | Type      | ຄຳອະທິບາຍ                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | ລະຫັດຜົນການເຮັດວຽກ (10009 = ສຳເລັດ)   |
| `returned_string_code`        | `string`  | ລະຫັດຜົນການເຮັດວຽກແບບ string         |
| `returned_code_description`   | `string`  | ຄຳອະທິບາຍລະຫັດຜົນການເຮັດວຽກ           |
| `close_mode`                  | `int32`   | ຮູບແບບການປິດທີ່ໃຊ້                    |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `MRPC_ORDER_CLOSE_MODE`

ໃຊ້ໃນ `OrderCloseData` ເພື່ອລະບຸຮູບແບບການປິດ.

| ຊື່ constant                      | Value | ຄຳອະທິບາຍ                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | ປິດ position ທັງໝົດ                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | ປິດ position ບາງສ່ວນ               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | ລຶບ order ທີ່ລໍຖ້າຢູ່                |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ເຂົ້າເຖິງຄ່າ enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[OrderClose - ວິທີເຮັດວຽກ](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ລະຫັດຜົນການເຮັດວຽກ:** ກວດ `returned_code == 10009` ທຸກຄັ້ງເພື່ອຢືນຢັນວ່າສຳເລັດ.
* **ປິດທັງໝົດ:** ກຳນົດ `volume = 0` ເພື່ອປິດ position ທັງໝົດ.
* **ປິດບາງສ່ວນ:** ກຳນົດ `volume` ເປັນປະລິມານທີ່ຕ້ອງການປິດ.
* **Slippage:** ກຳນົດ slippage ທີ່ເໝາະສົມສຳລັບ position ແບບ market ເພື່ອຮອງຮັບການຂະຍັບຂອງລາຄາ.
* **order ທີ່ລໍຖ້າ:** ບໍ່ໃຊ້ຄ່າ slippage ເມື່ອລຶບ order ທີ່ລໍຖ້າຢູ່.
* **ເລກ ticket:** ເພື່ອປິດ **position**, ໃຫ້ໃຊ້ ticket ຂອງ position (`opened_orders().position_infos`); ເພື່ອລຶບ **order ທີ່ລໍຖ້າ**, ໃຫ້ໃຊ້ ticket ຂອງ order (`opened_orders().opened_orders`). ຢ່າໃຊ້ `deal` ທີ່ໄດ້ຈາກ `order_send`.
  
---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ປິດ position ທັງໝົດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # ປິດ position ທີ່ມີ ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = ປິດທັງໝົດ
            slippage=20  # slippage ສູງສຸດ 20 point
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ປິດ position ແລ້ວ!")
            print(f"  ຮູບແບບ: {result.close_mode}")
        else:
            print(f"[FAILED] ລະຫັດ: {result.returned_code}")
            print(f"  ຄຳອະທິບາຍ: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) ປິດ position ທີ່ເປີດຢູ່ທັງໝົດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # ດຶງ position ທີ່ເປີດຢູ່ທັງໝົດ
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # ປິດແຕ່ລະ position
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # ປິດທັງໝົດ
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] ປິດ position #{position.ticket} ແລ້ວ")
            else:
                failed_count += 1
                print(f"[FAILED] position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] ປິດແລ້ວ: {closed_count}, ບໍ່ສຳເລັດ: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) ປິດ position ບາງສ່ວນ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # ປິດເຄິ່ງໜຶ່ງຂອງ position ຂະໜາດ 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # ປິດ 0.05 lot
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ປິດບາງສ່ວນແລ້ວ!")
            print(f"  ປະລິມານທີ່ປິດ: 0.05 lot")
            print(f"  ປະລິມານທີ່ເຫຼືອ: 0.05 lot")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) ລຶບ order ທີ່ລໍຖ້າຢູ່

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # ລຶບ order ທີ່ລໍຖ້າຢູ່
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # ບໍ່ໃຊ້ slippage ກັບ order ທີ່ລໍຖ້າ
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ລຶບ order ທີ່ລໍຖ້າແລ້ວ!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) ປິດ position ຕາມ symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # ດຶງ position ທີ່ເປີດຢູ່ທັງໝົດ
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # ປິດ position ຂອງ symbol ທີ່ກຳນົດ
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] ປິດ position {symbol} #{position.ticket} ແລ້ວ")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] ປິດແລ້ວ: {len(closed)}, ບໍ່ສຳເລັດ: {len(failed)}")

    finally:
        await account.channel.close()

# ປິດ position EURUSD ທັງໝົດ
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) ປິດໂດຍລອງຊ້ຳ ແລະຈັດການ error

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # ກ່ອນສົ່ງ request ປິດ (ຫຼືສົ່ງຊ້ຳ), ກວດວ່າ position ຍັງເປີດຢູ່ຫຼືບໍ່
            # (ປ້ອງກັນກໍລະນີທີ່ປິດໄປແລ້ວ ຫຼື ticket ເກົ່າໃຊ້ບໍ່ໄດ້).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] position #{ticket} ບໍ່ໄດ້ເປີດຢູ່ແລ້ວ, ບໍ່ມີຫຍັງໃຫ້ປິດ.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # ອະນຸຍາດໃຫ້ slippage ສູງຂຶ້ນເມື່ອລອງຊ້ຳ
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] ປິດ position ສຳເລັດໃນການລອງຄັ້ງທີ {attempt}!")
                    return True
                else:
                    print(f"[FAILED] ລະຫັດ: {result.returned_code}")
                    print(f"  ຄຳອະທິບາຍ: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  ຈະລອງຊ້ຳໃນ 1 ວິນາທີ...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] ປິດ position ບໍ່ສຳເລັດ ຫຼັງຈາກລອງແລ້ວ {max_retries} ຄັ້ງ")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OrderSend](./order_send.md) - ເປີດ position
* [OrderModify](./order_modify.md) - ແກ້ໄຂ position/order
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ດຶງ position ທີ່ເປີດຢູ່
