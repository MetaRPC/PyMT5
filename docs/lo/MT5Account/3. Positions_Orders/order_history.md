# ດຶງປະຫວັດ order

> **Request:** ດຶງຂໍ້ມູນ order ຍ້ອນຫຼັງຕາມຊ່ວງເວລາທີ່ກຳນົດ ແລະຮອງຮັບການແບ່ງໜ້າ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.order_history(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `OrderHistory` (ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`)
* **Enum ໃນ method ນີ້:** 8 enum ມີ constant ທັງໝົດ 66 ຄ່າ (input 1 ຄ່າ, output 7 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **method:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ດຶງ order ແລະ deal ຍ້ອນຫຼັງຕາມຊ່ວງເວລາ ໂດຍຈັດລຽງແລະແບ່ງໜ້າໄດ້.
* **ໃຊ້ເພື່ອຫຍັງ.** ວິເຄາະປະຫວັດການຊື້ຂາຍ, ຄຳນວນສະຖິຕິ ແລະກວດສອບ order.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ method ນີ້ເພື່ອດຶງປະຫວັດ order. ສ່ວນ position ທີ່ປິດແລ້ວ ໃຫ້ໃຊ້ `positions_history()`.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອດຶງຂໍ້ມູນການຊື້ຂາຍຍ້ອນຫຼັງ:

* ດຶງ order ແລະ deal ໃນຊ່ວງວັນທີທີ່ລະບຸ
* ວິເຄາະຜົນການຊື້ຂາຍ
* ຄຳນວນສະຖິຕິກຳໄລ/ຂາດທຶນ
* ກວດສອບກິດຈະກຳການຊື້ຂາຍ
* ສົ່ງອອກປະຫວັດການຊື້ຂາຍ
* ຮອງຮັບການແບ່ງໜ້າເມື່ອມີຂໍ້ມູນຈຳນວນຫຼາຍ

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**-> [order_history - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## ລາຍເຊັນ method

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**message ຂອງ request:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**message ຂອງ reply:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Input

| Parameter       | Type                                 | ຄຳອະທິບາຍ                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (required)                | ເວລາເລີ່ມຕົ້ນຂອງການຄົ້ນຫາປະຫວັດ (ເວລາ server) |
| `to_dt`         | `datetime` (required)                | ເວລາສິ້ນສຸດຂອງການຄົ້ນຫາປະຫວັດ (ເວລາ server) |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | ວິທີຈັດລຽງ (ຕາມເວລາ ຫຼື ticket ID) |
| `page_number`   | `int` (optional)                     | ເລກໜ້າສຳລັບການແບ່ງໜ້າ (ຄ່າເລີ່ມຕົ້ນ 0) |
| `items_per_page`| `int` (optional)                     | ຈຳນວນລາຍການຕໍ່ໜ້າ (ຄ່າເລີ່ມຕົ້ນ 0 = ທັງໝົດ) |
| `deadline`      | `datetime` (optional)                | ເວລາສິ້ນສຸດສຳລັບການເອີ້ນ gRPC (datetime ໃນ UTC) |
| `cancellation_event` | `asyncio.Event` (optional)      | event ສຳລັບຍົກເລີກ operation |

**ວິທີໃຊ້:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ດຶງປະຫວັດຂອງ 7 ມື້ຫຼ້າສຸດ
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ ຜົນລັບ - `OrdersHistoryData`

| Field           | Type                    | Python Type           | ຄຳອະທິບາຍ                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | ຈຳນວນລາຍການທັງໝົດ (ລວມທຸກໜ້າ)      |
| `pageNumber`    | `int32`                 | `int`                 | ເລກໜ້າປັດຈຸບັນ                      |
| `itemsPerPage`  | `int32`                 | `int`                 | ຈຳນວນລາຍການຕໍ່ໜ້າ                   |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | ລາຍການຂໍ້ມູນ order/deal ຍ້ອນຫຼັງ    |
| `next_page_token` | `string`              | `str`                 | cursor ສຳລັບໜ້າຕໍ່ໄປ (ວ່າງຖ້າເປັນໜ້າສຸດທ້າຍ) |

**ແຕ່ລະ HistoryData ປະກອບມີ:**

| Field           | Type               | ຄຳອະທິບາຍ                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | ລຳດັບໃນຊຸດຜົນລັບ                              |
| `history_order` | `OrderHistoryData` | ລາຍລະອຽດ order (ຖ້າມີ)                        |
| `history_deal`  | `DealHistoryData`  | ລາຍລະອຽດ deal (ຖ້າມີ)                         |

**field ຂອງ OrderHistoryData:**

- `ticket` (uint64) - ເລກ ticket ຂອງ order
- `setup_time` (Timestamp) - ເວລາສ້າງ order
- `done_time` (Timestamp) - ເວລາດຳເນີນການ order
- `state` (BMT5_ENUM_ORDER_STATE) - ສະຖານະຂອງ order
- `price_current` (double) - ລາຄາປັດຈຸບັນ
- `price_open` (double) - ລາຄາເປີດ order
- `stop_limit` (double) - ລາຄາ Stop Limit
- `stop_loss` (double) - ລະດັບ Stop Loss
- `take_profit` (double) - ລະດັບ Take Profit
- `volume_current` (double) - ປະລິມານປັດຈຸບັນ
- `volume_initial` (double) - ປະລິມານເລີ່ມຕົ້ນ
- `magic_number` (int64) - ID ຂອງ Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - ປະເພດ order
- `time_expiration` (Timestamp) - ເວລາໝົດອາຍຸຂອງ order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - ປະເພດການຈັດການຄຳສັ່ງ
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - ໄລຍະເວລາຂອງ order
- `position_id` (uint64) - ticket ຂອງ position
- `symbol` (string) - ຊື່ symbol
- `external_id` (string) - ID ພາຍນອກ
- `comment` (string) - comment ຂອງ order
- `account_login` (int64) - ເລກ login ບັນຊີ
- `setup_time_utc` (Timestamp) - ເວລາສ້າງ order (UTC)
- `done_time_utc` (Timestamp) - ເວລາດຳເນີນການ order (UTC)
- `time_expiration_utc` (Timestamp) - ເວລາໝົດອາຍຸຂອງ order (UTC)

**field ຂອງ DealHistoryData:**

- `ticket` (uint64) - ເລກ ticket ຂອງ deal
- `profit` (double) - ກຳໄລຈາກ deal
- `commission` (double) - ຄ່າຄອມມິດຊັນ
- `fee` (double) - ຄ່າທຳນຽມເພີ່ມເຕີມ
- `price` (double) - ລາຄາຂອງ deal
- `stop_loss` (double) - ລະດັບ Stop Loss ໃນເວລາເຮັດ deal
- `take_profit` (double) - ລະດັບ Take Profit ໃນເວລາເຮັດ deal
- `swap` (double) - ຄ່າ swap
- `volume` (double) - ປະລິມານຂອງ deal
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - ປະເພດການເຂົ້າຕະຫຼາດ
- `time` (Timestamp) - ເວລາຂອງ deal
- `type` (BMT5_ENUM_DEAL_TYPE) - ປະເພດ deal
- `reason` (BMT5_ENUM_DEAL_REASON) - ເຫດຜົນຂອງ deal
- `position_id` (uint64) - ID ຂອງ position
- `comment` (string) - comment ຂອງ deal
- `symbol` (string) - ຊື່ symbol
- `external_id` (string) - ID ພາຍນອກ
- `account_login` (int64) - ເລກ login ບັນຊີ
- `time_utc` (Timestamp) - ເວລາຂອງ deal (UTC)
- `order` (uint64) - ticket ຂອງ order ທີ່ເຮັດໃຫ້ເກີດ deal ນີ້
- `magic` (int64) - magic number ຂອງ Expert Advisor

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | ຈັດລຽງຕາມເວລາເປີດ ຈາກເກົ່າໄປໃໝ່ |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | ຈັດລຽງຕາມເວລາເປີດ ຈາກໃໝ່ໄປເກົ່າ |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | ຈັດລຽງຕາມເວລາປິດ ຈາກເກົ່າໄປໃໝ່ |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | ຈັດລຽງຕາມເວລາປິດ ຈາກໃໝ່ໄປເກົ່າ |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ຈັດລຽງຕາມ ticket ID ຈາກນ້ອຍໄປໃຫຍ່ |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | ຈັດລຽງຕາມ ticket ID ຈາກໃຫຍ່ໄປນ້ອຍ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `OrderHistoryData` ເພື່ອລະບຸສະຖານະຂອງ order.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | ກວດສອບ order ແລ້ວ ແຕ່ broker ຍັງບໍ່ຮັບ |
| `BMT5_ORDER_STATE_PLACED` | 1 | broker ຮັບ order ແລ້ວ |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client ຍົກເລີກ order ແລ້ວ |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | ດຳເນີນການ order ພຽງບາງສ່ວນ |
| `BMT5_ORDER_STATE_FILLED` | 4 | ດຳເນີນການ order ຄົບທັງໝົດແລ້ວ |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order ຖືກປະຕິເສດ |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order ໝົດອາຍຸແລ້ວ |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | ກຳລັງລົງທະບຽນ order (ສົ່ງເຂົ້າລະບົບຊື້ຂາຍ) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | ກຳລັງແກ້ໄຂ order (ປ່ຽນຄ່າກຳນົດຂອງ order) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | ກຳລັງລຶບ order ອອກຈາກລະບົບຊື້ຂາຍ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດສະຖານະ order ໃນປະຫວັດ
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"ດຳເນີນການ order {item.history_order.ticket} ຄົບແລ້ວ")
```

### `BMT5_ENUM_ORDER_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `OrderHistoryData` ເພື່ອລະບຸປະເພດ order.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | order BUY ແບບ Market |
| `BMT5_ORDER_TYPE_SELL` | 1 | order SELL ແບບ Market |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | order ທີ່ລໍຖ້າແບບ BUY LIMIT |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | order ທີ່ລໍຖ້າແບບ SELL LIMIT |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | order ທີ່ລໍຖ້າແບບ BUY STOP |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | order ທີ່ລໍຖ້າແບບ SELL STOP |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order ທີ່ລໍຖ້າແບບ BUY STOP LIMIT |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order ທີ່ລໍຖ້າແບບ SELL STOP LIMIT |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | ປິດ position ດ້ວຍ position ທິດທາງກົງກັນຂ້າມ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ຄັດກອງ order BUY
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"ຄຳສັ່ງ BUY: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `OrderHistoryData` ເພື່ອລະບຸວິທີຈັດການການດຳເນີນການ order.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | ດຳເນີນການໃຫ້ຄົບທັງຈຳນວນ ຫຼືຍົກເລີກ |
| `BMT5_ORDER_FILLING_IOC` | 1 | ດຳເນີນການທັນທີ ຫຼືຍົກເລີກ |
| `BMT5_ORDER_FILLING_RETURN` | 2 | ສ່ວນທີ່ຍັງບໍ່ທັນດຳເນີນການໃຫ້ຄົງຄ້າງໄວ້ |
| `BMT5_ORDER_FILLING_BOC` | 3 | ລົງໃນ order book ຫຼືຍົກເລີກ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດການດຳເນີນ order
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"order ແບບ FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `OrderHistoryData` ເພື່ອລະບຸໄລຍະເວລາຂອງ order.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | ໃຊ້ໄດ້ຈົນກວ່າຈະຍົກເລີກ |
| `BMT5_ORDER_TIME_DAY` | 1 | ໃຊ້ໄດ້ຈົນສິ້ນສຸດມື້ຊື້ຂາຍປັດຈຸບັນ |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | ໃຊ້ໄດ້ຈົນຮອດວັນທີກຳນົດ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | ໃຊ້ໄດ້ຈົນຮອດມື້ທີ່ກຳນົດ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດໄລຍະເວລາ
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"order ແບບ GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `DealHistoryData` ເພື່ອລະບຸປະເພດການເຂົ້າຕະຫຼາດຂອງ deal.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | ເປີດ deal |
| `BMT5_DEAL_ENTRY_OUT` | 1 | ປິດ deal |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | ກັບທິດທາງ position |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | ປິດດ້ວຍ position ທີ່ກົງກັນຂ້າມ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດປະເພດການເຂົ້າຕະຫຼາດຂອງ deal
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"deal ເປີດ position: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `DealHistoryData` ເພື່ອລະບຸປະເພດ deal.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | ຊື້ |
| `BMT5_DEAL_TYPE_SELL` | 1 | ຂາຍ |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | ປັບຍອດເງິນ |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | ເຄຣດິດ |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | ຄ່າບໍລິການເພີ່ມເຕີມ |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | ປັບແກ້ຍອດ |
| `BMT5_DEAL_TYPE_BONUS` | 6 | ໂບນັດ |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | ຄ່າຄອມມິດຊັນເພີ່ມເຕີມ |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | ຄ່າຄອມມິດຊັນປະຈຳວັນ |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | ຄ່າຄອມມິດຊັນປະຈຳເດືອນ |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | ຄ່າຄອມມິດຊັນຕົວແທນປະຈຳວັນ |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | ຄ່າຄອມມິດຊັນຕົວແທນປະຈຳເດືອນ |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | ດອກເບ້ຍ |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | deal ຊື້ທີ່ຖືກຍົກເລີກ |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | deal ຂາຍທີ່ຖືກຍົກເລີກ |
| `BMT5_DEAL_DIVIDEND` | 15 | ເງິນປັນຜົນ |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | ເງິນປັນຜົນທີ່ຈ່າຍພາສີແລ້ວ |
| `BMT5_DEAL_TAX` | 17 | ພາສີ |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ຄັດກອງ deal ຊື້/ຂາຍ
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"deal ຊື້: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"ລາຍການປັບຍອດເງິນ: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `DealHistoryData` ເພື່ອລະບຸເຫດຜົນຂອງ deal.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | deal ທີ່ສົ່ງດ້ວຍຕົນເອງ |
| `BMT5_DEAL_REASON_MOBILE` | 1 | deal ທີ່ສົ່ງຈາກແອັບມືຖື |
| `BMT5_DEAL_REASON_WEB` | 2 | deal ທີ່ສົ່ງຈາກເວັບ |
| `BMT5_DEAL_REASON_EXPERT` | 3 | deal ທີ່ Expert Advisor ເປັນຜູ້ສົ່ງ |
| `BMT5_DEAL_REASON_SL` | 4 | deal ທີ່ເກີດຈາກ Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | deal ທີ່ເກີດຈາກ Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | deal ທີ່ເກີດຈາກ Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | deal ທີ່ເກີດຈາກການ rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | deal ທີ່ເກີດຈາກການປັບ variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | deal ທີ່ເກີດຈາກການ split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | deal ທີ່ເກີດຈາກ corporate action |

**ວິທີໃຊ້:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ກວດເຫດຜົນຂອງ deal
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"deal ຈາກ Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"deal ຈາກ EA: {item.history_deal.ticket}")
```

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເວລາ server:** parameter `from_dt` ແລະ `to_dt` ໃຊ້ເວລາ server, ບໍ່ແມ່ນ UTC.
* **ການແບ່ງໜ້າ:** ໃຊ້ `page_number` ແລະ `items_per_page` ເມື່ອຊຸດຂໍ້ມູນມີຂະໜາດໃຫຍ່. ກຳນົດ `items_per_page=0` ເພື່ອດຶງຜົນລັບທັງໝົດ.
* **ຈຳນວນລວມ:** field `arrayTotal` ສະແດງຈຳນວນລາຍການລວມທຸກໜ້າ.
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ທີ່ເກີດຂຶ້ນຊົ່ວຄາວ.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນ.
* **ຄວາມປອດໄພເມື່ອໃຊ້ຫຼາຍ thread:** ສາມາດເອີ້ນພ້ອມກັນຈາກ asyncio task ຫຼາຍລາຍການໄດ້.
* **ການຈັດການ UUID:** ຖ້າບໍ່ໄດ້ລະບຸ UUID ຂອງ instance terminal, server ຈະສ້າງໃຫ້ອັດຕະໂນມັດ.
  ຖ້າຕ້ອງການກຳນົດເອງ (ຕົວຢ່າງ ໃນກໍລະນີໃຊ້ streaming), ໃຫ້ສົ່ງ `id_=uuid4()` ໃຫ້ constructor.
  
---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ດຶງປະຫວັດຂອງ 7 ມື້ຫຼ້າສຸດ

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
        # ຍ້ອນຫຼັງ 7 ມື້
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"ຈຳນວນລາຍການທັງໝົດ: {data.arrayTotal}")
        print(f"ສົ່ງກັບມາ: {len(data.history_data)} ລາຍການ")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ດຶງປະຫວັດໂດຍແບ່ງໜ້າ

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """ດຶງລາຍການປະຫວັດທັງໝົດໂດຍແບ່ງໜ້າ"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] ໜ້າ {page + 1}: {len(data.history_data)} ລາຍການ")

        all_records.extend(data.history_data)

        # ກວດວ່າໄດ້ຮັບລາຍການຄົບທັງໝົດແລ້ວຫຼືບໍ່
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] ດຶງລາຍການມາໄດ້ທັງໝົດ: {len(all_records)}")
    return all_records

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) ຄຳນວນກຳໄລລວມຕາມຊ່ວງເວລາ

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """ຄຳນວນກຳໄລລວມສຳລັບຊ່ວງເວລາທີ່ກຳນົດ"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # ດຶງທັງໝົດ
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"ກຳໄລລວມ ({from_dt.date()} ຫາ {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# ວິທີໃຊ້:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) ດຶງປະຫວັດການຊື້ຂາຍຂອງມື້ນີ້

```python
async def get_today_history(account: MT5Account):
    """ດຶງລາຍການຊື້ຂາຍທັງໝົດຂອງມື້ນີ້"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nກິດຈະກຳການຊື້ຂາຍຂອງມື້ນີ້:")
    print(f"ຈຳນວນລາຍການທັງໝົດ: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# ວິທີໃຊ້:
await get_today_history(account)
```

### 5) ສົ່ງອອກປະຫວັດເປັນ CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """ສົ່ງອອກປະຫວັດ order ເປັນໄຟລ໌ CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'ເວລາ', 'Symbol', 'ປະເພດ', 'Volume',
            'ລາຄາ', 'ກຳໄລ', 'ຄ່າຄອມມິດຊັນ', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] ສົ່ງອອກ {data.arrayTotal} ລາຍການໄປທີ່ {filename} ແລ້ວ")

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) ນັບລາຍການຊື້ຂາຍທີ່ໄດ້ກຳໄລ ແລະຂາດທຶນ

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """ວິເຄາະລາຍການຊື້ຂາຍທີ່ໄດ້ກຳໄລ ແລະຂາດທຶນ"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nສະຖິຕິການຊື້ຂາຍ:")
    print(f"  ລາຍການຊື້ຂາຍທັງໝົດ: {total_trades}")
    print(f"  ໄດ້ກຳໄລ: {wins} ({win_rate:.1f}%)")
    print(f"  ຂາດທຶນ: {losses}")
    print(f"  ກຳໄລຈາກລາຍການທີ່ໄດ້ກຳໄລ: ${total_win_profit:.2f}")
    print(f"  ຜົນຂາດທຶນ: ${total_loss_profit:.2f}")
    print(f"  ກຳໄລສຸດທິ: ${result['net_profit']:+.2f}")

    return result

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ດຶງປະຫວັດຂອງ symbol ສະເພາະ

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """ຄັດກອງປະຫວັດຕາມ symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### ຄຳນວນກຳໄລແຕ່ລະມື້

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """ຄຳນວນກຳໄລລາຍມື້"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [positions_history](./positions_history.md) - ດຶງປະຫວັດ position ທີ່ປິດແລ້ວ
* [opened_orders](./opened_orders.md) - ດຶງ order ທີ່ຍັງເປີດຢູ່
* [positions_total](./positions_total.md) - ນັບຈຳນວນ position ທີ່ເປີດຢູ່
