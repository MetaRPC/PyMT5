# ອ່ານ order ແລະ position ທີ່ເປີດຢູ່ໃນປັດຈຸບັນ

> **Request:** ດຶງພາບລວມປັດຈຸບັນຂອງ order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ ພ້ອມລາຍລະອຽດຄົບຖ້ວນ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.opened_orders(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `OpenedOrders` (ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **method:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 ສະຫຼຸບສັ້ນໆ

* **method ນີ້ແມ່ນຫຍັງ.** ອ່ານລາຍລະອຽດຄົບຖ້ວນຂອງ pending order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ.
* **ເປັນຫຍັງຈຶ່ງໃຊ້.** ເບິ່ງສະຖານະການຊື້ຂາຍປັດຈຸບັນໄດ້ຄົບຖ້ວນ ພ້ອມລາຍລະອຽດຂອງ order ແລະ position.
* **ຄວນໃຊ້ເມື່ອໃດ.** ໃຊ້ເມື່ອຕ້ອງການລາຍລະອຽດຄົບ. ໃຊ້ `positions_total()` ເມື່ອຕ້ອງການພຽງຈຳນວນ ແລະ `opened_orders_tickets()` ເມື່ອຕ້ອງການພຽງ ticket ID.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານຂໍ້ມູນລະອຽດຂອງ order ແລະ position ປັດຈຸບັນ:

* ອ່ານ pending order ທັງໝົດ (Buy Limit, Sell Stop ແລະອື່ນໆ)
* ອ່ານ position ທີ່ເປີດຢູ່ທັງໝົດ (Buy/Sell ພ້ອມ P/L)
* ຕິດຕາມສະຖານະການຊື້ຂາຍປັດຈຸບັນ
* ນຳໄປໃຊ້ຂຽນ logic ສຳລັບຈັດການ position
* ສະແດງ order ແລະ position ປັດຈຸບັນໃນ UI
* ຄຳນວນ exposure ລວມ

---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດແຕ່ລະແຖວພ້ອມຕົວຢ່າງ ໃຫ້ເບິ່ງ:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## ລາຍເຊັນ method

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**ຂໍ້ຄວາມ Request:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**ຂໍ້ຄວາມ Reply:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ     | ປະເພດ                              | ຄຳອະທິບາຍ                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | mode ຈັດລຳດັບ order (ຕາມເວລາຫຼື ticket ID) |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາກຳນົດສິ້ນສຸດສຳລັບ gRPC call (datetime ໃນ UTC)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການເຮັດວຽກ                    |

**ການກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ກຳນົດ mode ຈັດລຳດັບແລະ deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# ຈັດລຳດັບເລີ່ມຕົ້ນ (ຕາມເວລາເປີດຈາກເກົ່າໄປໃໝ່)
data = await account.opened_orders()
```

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ - `OpenedOrdersData`

| ຟິວ             | ປະເພດ                        | ປະເພດ Python               | ຄຳອະທິບາຍ                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | ລາຍຊື່ pending order                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | ລາຍຊື່ position ທີ່ເປີດຢູ່                   |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `OpenedOrdersData` ກັບມາ. ສາມາດເຂົ້າເຖິງສອງລາຍຊື່ໄດ້ຜ່ານ attribute.

### `OpenedOrderInfo` (ລາຍການໃນ `opened_orders`) — pending order

| ຟິວ                  | ປະເພດ                          | ຄຳອະທິບາຍ                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | index ເລີ່ມຈາກ 0 ໃນລາຍຊື່ຜົນລັບ                    |
| `ticket`               | `uint64`                      | ticket ຂອງ order (ID ບໍ່ຊ້ຳກັນ)                               |
| `price_current`        | `double`                      | ລາຄາຕະຫຼາດປັດຈຸບັນ                                   |
| `price_open`           | `double`                      | ລາຄາທີ່ຮ້ອງຂໍ/ລາຄາເປີດຂອງ order                      |
| `stop_limit`           | `double`                      | ລາຄາກະຕຸ້ນ stop-limit                               |
| `stop_loss`            | `double`                      | ລາຄາ Stop Loss                                        |
| `take_profit`          | `double`                      | ລາຄາ Take Profit                                      |
| `volume_current`       | `double`                      | volume ທີ່ຍັງເຫຼືອ (ຍັງບໍ່ fill) ເປັນ lot                    |
| `volume_initial`       | `double`                      | volume ເລີ່ມຕົ້ນເປັນ lot                                 |
| `magic_number`         | `int64`                       | magic number ຂອງ Expert Advisor                            |
| `reason`               | `int32`                       | code ເຫດຜົນທີ່ສ້າງ order                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | ປະເພດ order (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | ສະຖານະ order (ວາງແລ້ວ/ຈັບຄູ່ແລ້ວ/…)                          |
| `time_expiration`      | `Timestamp`                   | ເວລາໝົດອາຍຸ (ເວລາ server)                          |
| `time_setup`           | `Timestamp`                   | ເວລາວາງ order (ເວລາ server)                           |
| `time_done`            | `Timestamp`                   | ເວລາດຳເນີນການ/ຍົກເລີກ (ເວລາ server)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| ນະໂຍບາຍການ fill                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | ນະໂຍບາຍການໝົດອາຍຸ                                      |
| `position_id`          | `int64`                       | ID ຂອງ position ທີ່ order ນີ້ສັງກັດຢູ່                      |
| `position_by_id`       | `int64`                       | ID ຂອງ position ຝັ່ງກົງກັນຂ້າມ (ສຳລັບ close-by)                    |
| `symbol`               | `string`                      | symbol ທີ່ຊື້ຂາຍ                                         |
| `external_id`          | `string`                      | ID ພາຍນອກຈາກ broker                                |
| `comment`              | `string`                      | comment ຂອງ order                                          |
| `account_login`        | `int64`                       | login ບັນຊີ (ເຈົ້າຂອງ)                                  |
| `time_expiration_utc`  | `Timestamp`                   | ເວລາໝົດອາຍຸ (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | ເວລາວາງ order (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | ເວລາດຳເນີນການ/ຍົກເລີກ (UTC)                      |

### `PositionInfo` (ລາຍການໃນ `position_infos`) — position ທີ່ເປີດຢູ່

| ຟິວ                   | ປະເພດ                        | ຄຳອະທິບາຍ                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | index ເລີ່ມຈາກ 0 ໃນລາຍຊື່ຜົນລັບ         |
| `ticket`                | `uint64`                    | ticket ຂອງ position (ID ບໍ່ຊ້ຳກັນ)                 |
| `open_time`             | `Timestamp`                 | ເວລາເປີດ position (ເວລາ server)            |
| `volume`                | `double`                    | volume ຂອງ position ເປັນ lot                     |
| `price_open`            | `double`                    | ລາຄາເປີດ                                  |
| `stop_loss`             | `double`                    | ລາຄາ Stop Loss                             |
| `take_profit`           | `double`                    | ລາຄາ Take Profit                           |
| `price_current`         | `double`                    | ລາຄາຕະຫຼາດປັດຈຸບັນ                        |
| `swap`                  | `double`                    | swap ສະສົມ                            |
| `profit`                | `double`                    | ກຳໄລ/ຂາດທຶນລອຍຕົວປັດຈຸບັນ                |
| `last_update_time`      | `Timestamp`                 | ເວລາອັບເດດລ່າສຸດ (ເວລາ server)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | ປະເພດ position (buy/sell)                    |
| `magic_number`          | `int64`                     | magic number ຂອງ Expert Advisor                 |
| `identifier`            | `int64`                     | ຕົວລະບຸ position                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | ເຫດຜົນທີ່ເປີດ position              |
| `symbol`                | `string`                    | symbol ທີ່ຊື້ຂາຍ                              |
| `comment`               | `string`                    | comment ຂອງ position                            |
| `external_id`           | `string`                    | ID ພາຍນອກຈາກ broker                     |
| `position_commission`   | `double`                    | ຄ່າ commission ຂອງ position                 |
| `account_login`         | `int64`                     | login ບັນຊີ (ເຈົ້າຂອງ)                       |
| `open_time_utc`         | `Timestamp`                 | ເວລາເປີດ position (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | ເວລາອັບເດດລ່າສຸດ (UTC)                      |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ສາມາດໃຊ້ enum ຈາກ module `account_helper_pb2`. method ນີ້ໃຊ້ enum **7 ລາຍການ** ມີ constant ລວມ **40 ລາຍການ**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | ຈັດຕາມເວລາເປີດ (ລາຍການເກົ່າກ່ອນ) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | ຈັດຕາມເວລາເປີດ (ລາຍການໃໝ່ກ່ອນ) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ຈັດຕາມ ticket ID ຈາກນ້ອຍໄປຫາໃຫຍ່ |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ຈັດຕາມ ticket ID ຈາກໃຫຍ່ໄປຫານ້ອຍ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (ສຳລັບ field `OpenedOrderInfo.type`)

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | order BUY ແບບ MARKET (position ຝັ່ງ long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | order SELL ແບບ MARKET (position ຝັ່ງ short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | order ທີ່ລໍຖ້າແບບ BUY LIMIT |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | order ທີ່ລໍຖ້າແບບ SELL LIMIT |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | order ທີ່ລໍຖ້າແບບ BUY STOP |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | order ທີ່ລໍຖ້າແບບ SELL STOP |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order ທີ່ລໍຖ້າແບບ BUY STOP LIMIT |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order ທີ່ລໍຖ້າແບບ SELL STOP LIMIT |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | order ສຳລັບປິດ position ດ້ວຍ position ຝັ່ງກົງກັນຂ້າມ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດ order
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"ຄຳສັ່ງ BUY LIMIT: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (ສຳລັບ field `OpenedOrderInfo.state`)

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | ກວດ order ແລ້ວ ແຕ່ broker ຍັງບໍ່ຮັບ |
| `BMT5_ORDER_STATE_PLACED` | 1 | broker ຮັບ order ແລ້ວ |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client ຍົກເລີກ order ແລ້ວ |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | ດຳເນີນການ order ບາງສ່ວນແລ້ວ |
| `BMT5_ORDER_STATE_FILLED` | 4 | ດຳເນີນການ order ຄົບແລ້ວ |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order ຖືກປະຕິເສດ |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order ໝົດອາຍຸແລ້ວ |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | ກຳລັງລົງທະບຽນ order (ສົ່ງເຂົ້າລະບົບຊື້ຂາຍ) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | ກຳລັງແກ້ໄຂ order (ປ່ຽນພາຣາມິເຕີ) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | ກຳລັງລຶບ order ອອກຈາກລະບົບຊື້ຂາຍ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດສະຖານະ order
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"order {order.ticket} ຍັງເຮັດວຽກຢູ່")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (ສຳລັບ field `OpenedOrderInfo.type_filling`)

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - fill ໃຫ້ຄົບ ຖ້າບໍ່ຄົບໃຫ້ຍົກເລີກ |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - fill volume ສ່ວນທີ່ມີ ແລ້ວຍົກເລີກສ່ວນທີ່ເຫຼືອ |
| `BMT5_ORDER_FILLING_RETURN` | 2 | mode ສົ່ງຄືນຄຳສັ່ງທີ່ຍັງ fill ບໍ່ຄົບ |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - ວາງ order ໃນ order book ຫຼືຍົກເລີກ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດການ fill
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"order {order.ticket} ໃຊ້ Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (ສຳລັບ field `OpenedOrderInfo.type_time`)

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled (ມີຜົນຈົນກວ່າຈະຍົກເລີກ) |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (ມີຜົນຮອດທ້າຍມື້) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time (ມີຜົນຮອດເວລາທີ່ກຳນົດ) |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (ມີຜົນຮອດທ້າຍມື້ທີ່ກຳນົດ) |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດໄລຍະເວລາ
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"order {order.ticket} ເປັນ GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (ສຳລັບ field `PositionInfo.type`)

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | position BUY (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | position SELL (short) |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດ position
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"position ຝັ່ງ Long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (ສຳລັບ field `PositionInfo.reason`)

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | client ເປີດ position ດ້ວຍຕົນເອງ |
| `BMT5_POSITION_REASON_MOBILE` | 1 | ເປີດ position ຜ່ານ mobile app |
| `BMT5_POSITION_REASON_WEB` | 2 | ເປີດ position ຜ່ານແພລດຟອມເວັບ |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor ເປີດ position |
| `ORDER_REASON_SL` | 4 | ປິດ position ດ້ວຍ Stop Loss |
| `ORDER_REASON_TP` | 5 | ປິດ position ດ້ວຍ Take Profit |
| `ORDER_REASON_SO` | 6 | ປິດ position ດ້ວຍ Stop Out |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດເຫດຜົນການເປີດ position
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"EA ເປີດ position {pos.ticket}")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None`, method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ແຍກສອງລາຍຊື່:** order ແລະ position ຈະຖືກສົ່ງກັບມາແຍກກັນ ດັ່ງນັ້ນໃຫ້ກວດເບິ່ງທັງສອງລາຍຊື່.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ຕ້ອງເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນໃຊ້ method ນີ້.
* **ລາຍລະອຽດຄົບຖ້ວນ:** method ນີ້ສົ່ງຂໍ້ມູນ order ແລະ position ຄົບຖ້ວນ. ຖ້າຕ້ອງການ payload ນ້ອຍກວ່າ ໃຫ້ໃຊ້ `opened_orders_tickets()`.
* **ປອດໄພຕໍ່ການເອີ້ນພ້ອມກັນ:** ສາມາດເອີ້ນ async method ພ້ອມກັນຈາກ asyncio task ຫຼາຍລາຍການໄດ້.
* **ການຈັດການ UUID:** ຖ້າບໍ່ໄດ້ລະບຸ UUID ຂອງ terminal instance, server ຈະສ້າງໃຫ້ເອງ. ຖ້າຕ້ອງການຄວບຄຸມເອງ (ເຊັ່ນ ໃນການໃຊ້ streaming), ໃຫ້ສົ່ງ `id_=uuid4()` ໃຫ້ constructor.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"pending order: {len(data.opened_orders)} ລາຍການ")
        print(f"position ທີ່ເປີດ: {len(data.position_infos)} ລາຍການ")

        # ສະແດງ position
        for pos in data.position_infos:
            print(f"position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # ສະແດງ order
        for order in data.opened_orders:
            print(f"order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ນັບຈຳນວນ order ແລະ position ແຍກກັນ

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """ສະຫຼຸບ order ແລະ position ທີ່ເປີດຢູ່"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] pending order: {summary['orders_count']} ລາຍການ")
    print(f"[OK] position ທີ່ເປີດ: {summary['positions_count']} ລາຍການ")
    print(f"[OK] ລວມ: {summary['total_count']} ລາຍການ")

    return summary

# ວິທີໃຊ້:
summary = await get_opened_summary(account)
```

### 3) ຄຳນວນ P/L ລອຍຕົວລວມ

```python
async def get_total_profit(account: MT5Account) -> float:
    """ຄຳນວນກຳໄລ/ຂາດທຶນລອຍຕົວລວມຈາກ position ທັງໝົດ"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"P/L ລອຍຕົວລວມ: ${total_profit:+.2f}")
    return total_profit

# ວິທີໃຊ້:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] ບັນຊີຂາດທຶນ: ${profit:.2f}")
```

### 4) ຊອກຫາ position ຕາມ symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """ອ່ານ position ທີ່ເປີດຢູ່ທັງໝົດຂອງ symbol ທີ່ລະບຸ"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] ພົບ position ຂອງ {symbol} {len(positions)} ລາຍການ")
    return positions

# ວິທີໃຊ້:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) ສະແດງ position ພ້ອມລາຍລະອຽດ

```python
async def display_positions(account: MT5Account):
    """ສະແດງ position ທັງໝົດໃນຮູບແບບທີ່ຈັດໄວ້"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] ບໍ່ມີ position ເປີດຢູ່")
        return

    print(f"\n{'='*80}")
    print(f"position ທີ່ເປີດ ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'ticket':<12} {'symbol':<10} {'ປະລິມານ':<8} {'ລາຄາ':<10} {'ປັດຈຸບັນ':<10} {'ກຳໄລ':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'ລວມ:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# ວິທີໃຊ້:
await display_positions(account)
```

### 6) ຕິດຕາມ order ແລະ position ໃໝ່

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """ຕິດຕາມການປ່ຽນແປງໃນ order/position"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # ລວບລວມ ticket ປັດຈຸບັນທັງໝົດ
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # ກວດຫາລາຍການໃໝ່
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} ໃໝ່: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} ທີ່ປິດແລ້ວ: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ວິທີໃຊ້:
# await monitor_opened(account, interval=5.0)
```

### 7) ອ່ານ position ໂດຍຈັດລຳດັບຕາມກຳໄລ

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """ອ່ານ position ທີ່ມີຜົນງານຕ່ຳສຸດ"""
    data = await account.opened_orders()

    # ຈັດລຳດັບຕາມກຳໄລ (ລາຍການຂາດທຶນຫຼາຍກ່ອນ)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nposition ທີ່ຜົນງານຕ່ຳສຸດ {limit} ລາຍການ:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# ວິທີໃຊ້:
worst = await get_worst_positions(account, limit=5)
```

### 8) ກວດວ່າ symbol ມີ position ເປີດຢູ່ຫຼືບໍ່

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """ກວດວ່າ symbol ມີ position ເປີດຢູ່ຫຼືບໍ່"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] ພົບ position ຂອງ {symbol}")
    else:
        print(f"[INFO] {symbol} ບໍ່ມີ position ເປີດຢູ່")

    return has_pos

# ວິທີໃຊ້:
if not await has_position_for_symbol(account, "EURUSD"):
    print("ສາມາດເປີດ position EURUSD ໃໝ່ໄດ້")
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ຄົ້ນຫາ position ຢ່າງໄວ

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ຊອກຫາ position ຕາມ ticket ທີ່ລະບຸ"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### ຄຳນວນ exposure ຕາມ symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """ຄຳນວນ volume ລວມຕາມ symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 See also

* [positions_total](./positions_total.md) - ອ່ານສະເພາະຈຳນວນ (ໄວກວ່າ)
* [opened_orders_tickets](./opened_orders_tickets.md) - ອ່ານສະເພາະ ticket ID
* [positions_history](./positions_history.md) - ອ່ານປະຫວັດ position ທີ່ປິດແລ້ວ
* [order_history](./order_history.md) - ອ່ານປະຫວັດ order
