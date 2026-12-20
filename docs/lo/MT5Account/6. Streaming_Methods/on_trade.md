# stream ເຫດການຊື້ຂາຍ

> **Request:** ສະໝັກຮັບເຫດການຊື້ຂາຍທັງໝົດ: order, deal ແລະ position.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.on_trade(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.SubscriptionService`
* **ຄຳນິຍາມ proto:** `OnTrade` (ກຳນົດໄວ້ໃນ `mt5-term-api-subscriptions.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.SubscriptionService`
* **method:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ສະໝັກຮັບເຫດການຊື້ຂາຍທັງໝົດ: order, deal ແລະ position.

        Yields:
            OnTradeData: ຂໍ້ມູນເຫດການຊື້ຂາຍ.
        """
```

**message ຂອງ request:**

```protobuf
message OnTradeRequest {
  // ບໍ່ມີພາຣາມິເຕີ - ສະໝັກຮັບເຫດການຊື້ຂາຍທັງໝົດ
}
```

## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** stream ກິດຈະກຳຊື້ຂາຍທັງໝົດໃນບັນຊີແບບ real-time.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ຕິດຕາມການຊື້ຂາຍ, ກວດພົບການປ່ຽນ position ແລະຕິດຕາມການດຳເນີນ order.
* **ຂັບເຄື່ອນດ້ວຍ event.** ລະບົບສົ່ງການອັບເດດທັນທີເມື່ອເກີດເຫດການຊື້ຂາຍ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຕິດຕາມກິດຈະກຳຊື້ຂາຍທັງໝົດແບບ real-time
* ກວດພົບເມື່ອ position ຖືກເປີດ ຫຼືປິດ
* ຕິດຕາມວົງຈອນຂອງ order ທີ່ລໍຖ້າ
* ສ້າງລະບົບບັນທຶກເຫດການຊື້ຂາຍ
* ນຳການແຈ້ງເຫດການຊື້ຂາຍມາໃຊ້
* synchronize state ໃນເຄື່ອງກັບ MT5


---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ stream (ບໍ່ບັງຄັບ)          |

---

## ⬆️ ຜົນທີ່ໄດ້ຮັບ - async generator

ຄືນຄ່າເປັນ async generator ທີ່ສົ່ງອັອບເຈັກ `OnTradeData` ອອກມາ.

**field ໃນ OnTradeData:**

| field                         | ປະເພດ                    | ຄຳອະທິບາຍ                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ປະເພດ event                            |
| `event_data`                  | `OnTradeEventData`        | ຂໍ້ມູນ event ໂດຍລະອຽດ                |
| `account_info`                | `OnEventAccountInfo`      | state ປັດຈຸບັນຂອງບັນຊີ                 |
| `terminal_instance_guid_id`   | `str`                     | ຕົວລະບຸ instance ຂອງ terminal             |

**field ໃນ OnTradeEventData (ທັງໝົດເປັນ repeated/list):**

| field                         | ປະເພດ                            | ຄຳອະທິບາຍ                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | order ລໍຖ້າລາຍການໃໝ່ທີ່ສ້າງຂຶ້ນ             |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | order ລໍຖ້າທີ່ຖືກລຶບ                   |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| order ທີ່ state ປ່ຽນແປງ                |
| `new_positions`               | `repeated OnTradePositionInfo`    | position ລາຍການໃໝ່ທີ່ເປີດຂຶ້ນ              |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | position ທີ່ປິດແລ້ວ                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | position ທີ່ຖືກປ່ຽນ                    |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| order ໃໝ່ໃນປະຫວັດ                      |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| order ໃນປະຫວັດທີ່ຖືກລຶບ                |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| order ໃນປະຫວັດທີ່ຖືກອັບເດດ            |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | deal ໃໝ່ໃນປະຫວັດ                       |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | deal ໃນປະຫວັດທີ່ຖືກລຶບ                 |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| deal ໃນປະຫວັດທີ່ຖືກອັບເດດ              |

**ໂຄງສ້າງ ແລະການໃຊ້ ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - ປະເພດກຸ່ມ event
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── ໃຊ້: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── ໃຊ້: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── ໃຊ້: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── ໃຊ້: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── ໃຊ້: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── ໃຊ້: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── ໃຊ້: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── ໃຊ້: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**enum ປະເພດກຸ່ມ event (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

ໃຊ້ໃນ field `OnTradeData.type`:

| ຊື່              | ຄ່າ   | ຄຳອະທິບາຍ                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | event ກຳໄລຂອງ order                   |
| `OrderUpdate`  | 1     | event ອັບເດດ order                    |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**enum ທີ່ໃຊ້ໃນໂຄງສ້າງຊ້ອນກັນ:**

enum ຕໍ່ໄປນີ້ໃຊ້ໂດຍ message type ທີ່ຢູ່ພາຍໃນ `OnTradeEventData`:

| ໂຄງສ້າງຊ້ອນກັນ              | ໃຊ້ໃນ field                                      | enum ທີ່ໃຊ້                                                                                                     |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**enum ປະເພດ position (SUB_ENUM_POSITION_TYPE):**

| ຊື່                          | ຄ່າ   | ຄຳອະທິບາຍ                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | position BUY                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | position SELL                         |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**enum ສາເຫດຂອງ position (SUB_ENUM_POSITION_REASON):**

| ຊື່                              | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | ເປີດ position ຈາກ desktop terminal          |
| `SUB_POSITION_REASON_MOBILE`   | 1     | ເປີດ position ຈາກ app ໃນມືຖື              |
| `SUB_POSITION_REASON_WEB`      | 2     | ເປີດ position ຈາກ web terminal            |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor ເປັນຜູ້ເປີດ position       |
| `SUB_POSITION_REASON_SL`       | 4     | ປິດ position ເພາະ Stop Loss               |
| `SUB_POSITION_REASON_TP`       | 5     | ປິດ position ເພາະ Take Profit             |
| `SUB_POSITION_REASON_SO`       | 6     | ປິດ position ເພາະ Stop Out                |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**enum ປະເພດ order (SUB_ENUM_ORDER_TYPE):**

| ຊື່                                 | ຄ່າ   | ຄຳອະທິບາຍ                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | order BUY ແບບຕະຫຼາດ                   |
| `SUB_ORDER_TYPE_SELL`             | 1     | order SELL ແບບຕະຫຼາດ                  |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | order BUY LIMIT ແບບລໍຖ້າ               |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | order SELL LIMIT ແບບລໍຖ້າ              |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | order BUY STOP ແບບລໍຖ້າ                |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | order SELL STOP ແບບລໍຖ້າ               |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | order BUY STOP LIMIT ແບບລໍຖ້າ          |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | order SELL STOP LIMIT ແບບລໍຖ້າ         |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | ປິດດ້ວຍ position ຝັ່ງກົງກັນຂ້າມ          |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**enum state ຂອງ order (SUB_ENUM_ORDER_STATE):**

| ຊື່                                 | ຄ່າ   | ຄຳອະທິບາຍ                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | ກວດສອບ order ແລ້ວ ແຕ່ຍັງບໍ່ຮັບຄຳສັ່ງ     |
| `SUB_ORDER_STATE_PLACED`          | 1     | ຮັບ order ແລ້ວ                         |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client ຍົກເລີກ order ແລ້ວ                |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | ດຳເນີນ order ພຽງບາງສ່ວນ                 |
| `SUB_ORDER_STATE_FILLED`          | 4     | ດຳເນີນ order ຄົບແລ້ວ                   |
| `SUB_ORDER_STATE_REJECTED`        | 5     | ປະຕິເສດ order ແລ້ວ                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order ໝົດອາຍຸແລ້ວ                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | ກຳລັງລົງທະບຽນ order                      |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | ກຳລັງປ່ຽນ order                         |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | ກຳລັງລຶບ order                          |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**enum ປະເພດ deal (SUB_ENUM_DEAL_TYPE):**

| ຊື່                                     | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | deal ຊື້                               |
| `SUB_DEAL_TYPE_SELL`                  | 1     | deal ຂາຍ                              |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | ລາຍການປັບຍອດ balance                 |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | ລາຍການເພີ່ມ credit                    |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | ຄ່າໃຊ້ຈ່າຍເພີ່ມເຕີມ                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | ລາຍການແກ້ໄຂ                          |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | ໂບນັດ                                 |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | ຄ່າ commission                        |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**enum ປະເພດເວລາຂອງ order (SUB_ENUM_ORDER_TYPE_TIME):**

| ຊື່                              | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | ໃຊ້ໄດ້ຈົນກວ່າຈະຍົກເລີກ                  |
| `SUB_ORDER_TIME_DAY`           | 1     | ໃຊ້ໄດ້ຈົນຮອດທ້າຍມື້ຊື້ຂາຍປັດຈຸບັນ       |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | ໃຊ້ໄດ້ຈົນຮອດວັນທີ່ກຳນົດ                 |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | ໃຊ້ໄດ້ຮອດມື້ທີ່ກຳນົດ                    |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**enum ວິທີຈັດການ order (SUB_ENUM_ORDER_TYPE_FILLING):**

| ຊື່                            | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | ດຳເນີນໃຫ້ຄົບ ຫຼືຍົກເລີກ                  |
| `SUB_ORDER_FILLING_IOC`      | 1     | ດຳເນີນທັນທີ ຫຼືຍົກເລີກ                   |
| `SUB_ORDER_FILLING_BOC`      | 2     | ວາງໃນສະມຸດຄຳສັ່ງ ຫຼືຍົກເລີກ              |
| `SUB_ORDER_FILLING_RETURN`   | 3     | ຄືນສ່ວນທີ່ຍັງເຫຼືອ                      |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**enum ສາເຫດຂອງ order (SUB_ENUM_ORDER_REASON):**

| ຊື່                            | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | ສົ່ງ order ຈາກ desktop terminal           |
| `SUB_ORDER_REASON_MOBILE`    | 2     | ສົ່ງ order ຈາກ app ໃນມືຖື                  |
| `SUB_ORDER_REASON_WEB`       | 3     | ສົ່ງ order ຈາກ web terminal                |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor ເປັນຜູ້ສົ່ງ order           |
| `SUB_ORDER_REASON_SL`        | 5     | order ຖືກກະຕຸ້ນຈາກ Stop Loss             |
| `SUB_ORDER_REASON_TP`        | 6     | order ຖືກກະຕຸ້ນຈາກ Take Profit           |
| `SUB_ORDER_REASON_SO`        | 7     | order ຖືກກະຕຸ້ນຈາກ Stop Out              |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**enum ລັກສະນະການເຂົ້າ deal (SUB_ENUM_DEAL_ENTRY):**

| ຊື່                          | ຄ່າ   | ຄຳອະທິບາຍ                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ເຂົ້າສູ່ຕະຫຼາດ                          |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ອອກຈາກຕະຫຼາດ                          |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | ປີ້ນທິດທາງ                             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | ປິດດ້ວຍ position ຝັ່ງກົງກັນຂ້າມ          |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**enum ສາເຫດຂອງ deal (SUB_ENUM_DEAL_REASON):**

| ຊື່                                    | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | deal ຈາກ desktop terminal                 |
| `SUB_DEAL_REASON_MOBILE`             | 1     | deal ຈາກ app ໃນມືຖື                     |
| `SUB_DEAL_REASON_WEB`                | 2     | deal ຈາກ web terminal                   |
| `SUB_DEAL_REASON_EXPERT`             | 3     | deal ຈາກ Expert Advisor                 |
| `SUB_DEAL_REASON_SL`                 | 4     | deal ຈາກ Stop Loss                     |
| `SUB_DEAL_REASON_TP`                 | 5     | deal ຈາກ Take Profit                   |
| `SUB_DEAL_REASON_SO`                 | 6     | deal ຈາກ Stop Out                      |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | deal ຈາກ rollover                      |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | deal ຈາກ variation margin              |
| `SUB_DEAL_REASON_SPLIT`              | 9     | deal ຈາກການແບ່ງຫຸ້ນ                     |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | deal ຈາກການດຳເນີນການຂອງບໍລິສັດ          |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OnTrade - ວິທີເຮັດວຽກ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** streaming method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_stream_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **async generator:** method ຄືນຄ່າເປັນ async generator. ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນ.
* **ບໍ່ຕ້ອງມີພາຣາມິເຕີ:** stream ນີ້ສະໝັກຮັບເຫດການຊື້ຂາຍທັງໝົດໂດຍອັດຕະໂນມັດ.
* **ຂໍ້ມູນຄົບຖ້ວນ:** ຕິດຕາມ order, position ແລະ deal ທັງທີ່ຍັງເຄື່ອນໄຫວ ແລະຢູ່ໃນປະຫວັດ.
* **ຂັບເຄື່ອນດ້ວຍ event:** ຂໍ້ມູນອັບເດດທັນທີທີ່ເກີດ event (ບໍ່ໄດ້ສົ່ງເປັນໄລຍະ).
* **ຫຼາຍລາຍການ:** ການອັບເດດແຕ່ລະຄັ້ງອາດມີ event ຫຼາຍປະເພດພ້ອມກັນ.
* **ການຈັດການ resource:** ເມື່ອໃຊ້ສຳເລັດ ໃຫ້ຍົກເລີກ stream ເພື່ອຄືນ resource.

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ຕິດຕາມເຫດການຊື້ຂາຍທັງໝົດ

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

            # position ໃໝ່
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # position ທີ່ປິດແລ້ວ
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # position ທີ່ອັບເດດ
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # order ລໍຖ້າລາຍການໃໝ່
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # order ລໍຖ້າທີ່ຖືກລຶບ
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # ຂໍ້ມູນບັນຊີ
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] ຍອດເງິນ: ${acc.balance:.2f}, "
                      f"equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("ກຳລັງຢຸດການຕິດຕາມການຊື້ຂາຍ...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) ບັນທຶກເຫດການຊື້ຂາຍ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # ບັນທຶກ position ໃໝ່
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] ເປີດ position ໃໝ່ | index: {pos.index}")

            # ບັນທຶກ position ທີ່ປິດ
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] ປິດ position | index: {pos.index}")

            # ບັນທຶກ position ທີ່ອັບເດດ
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] ອັບເດດ position | index: {pos.index}")

            # ບັນທຶກ order ລໍຖ້າລາຍການໃໝ່
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ສ້າງ order ໃໝ່ | index: {order.index}")

            # ບັນທຶກການປ່ຽນ state ຂອງ order
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] state ຂອງ order ປ່ຽນ | index: {order.index}")

            # ບັນທຶກ deal ໃໝ່
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] deal ໃໝ່ | index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- ຈຳນວນ event ທີ່ບັນທຶກ: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nຢຸດຕົວບັນທຶກແລ້ວ. ຈຳນວນ event ທັງໝົດ: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) ຕິດຕາມການເປີດ/ປິດ position

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # ຕິດຕາມ position ໃໝ່
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] position #{pos.index}")
                print(f"   ທີ່ຍັງເຄື່ອນໄຫວ: {len(active_positions)}, "
                      f"ເປີດທັງໝົດ: {total_opened}")

            # ຕິດຕາມ position ທີ່ປິດ
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] position #{pos.index}")
                print(f"   ທີ່ຍັງເຄື່ອນໄຫວ: {len(active_positions)}, "
                      f"ປິດທັງໝົດ: {total_closed}")

            # ສະແດງ state ປັດຈຸບັນ
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] state ປັດຈຸບັນ:")
                print(f"   position ທີ່ຍັງເຄື່ອນໄຫວ: {len(active_positions)}")
                print(f"   ເປີດທັງໝົດ: {total_opened}")
                print(f"   ປິດທັງໝົດ: {total_closed}")
                print(f"   ອັດຕາຊະນະ: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດຕົວຕິດຕາມ...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) ແຈ້ງເຫດການຊື້ຂາຍແບບ real-time

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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

            # ແຈ້ງເມື່ອມີ position ໃໝ່
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] ເປີດ position ໃໝ່ {count} ລາຍການ")

                if trade_data.account_info:
                    print(f"   ຍອດເງິນປັດຈຸບັນ: ${trade_data.account_info.balance:.2f}")
                    print(f"   equity ປັດຈຸບັນ: ${trade_data.account_info.equity:.2f}")

            # ແຈ້ງເມື່ອ position ປິດ
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] ປິດ position {count} ລາຍການ")

                if trade_data.account_info:
                    print(f"   ຍອດເງິນປັດຈຸບັນ: ${trade_data.account_info.balance:.2f}")
                    print(f"   ກຳໄລລວມ: ${trade_data.account_info.profit:.2f}")

            # ແຈ້ງເມື່ອມີ order ລໍຖ້າ
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] ສ້າງ order ລໍຖ້າ {count} ລາຍການແລ້ວ")

            # ແຈ້ງເມື່ອດຳເນີນ order
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] ດຳເນີນ/ຍົກເລີກ order ລໍຖ້າ {count} ລາຍການແລ້ວ")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດການແຈ້ງເຕືອນ...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) ເກັບສະຖິຕິການຊື້ຂາຍ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # ສະແດງສະຖິຕິສຸດທ້າຍ
        print("\n" + "=" * 60)
        print("ລາຍງານສະຖິຕິການຊື້ຂາຍ")
        print("=" * 60)
        print(f"position ທີ່ເປີດ:       {stats['positions_opened']:>6,}")
        print(f"position ທີ່ປິດ:       {stats['positions_closed']:>6,}")
        print(f"position ທີ່ປ່ຽນ:     {stats['positions_modified']:>6,}")
        print(f"order ທີ່ສ້າງ:         {stats['orders_created']:>6,}")
        print(f"order ທີ່ລຶບ:          {stats['orders_removed']:>6,}")
        print(f"deal ທີ່ດຳເນີນ:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# ເກັບສະຖິຕິເປັນເວລາ 5 ນາທີ
asyncio.run(collect_trade_statistics(300))
```

### 6) synchronize ການຊື້ຂາຍແບບ real-time

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """synchronize state ໃນເຄື່ອງກັບບັນຊີ MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # synchronize position
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] ເພີ່ມ position #{pos.index} ແລ້ວ")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] ນຳ position #{pos.index} ອອກແລ້ວ")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # ອັບເດດຂໍ້ມູນ position
                    print(f"[SYNC] ອັບເດດ position #{pos.index} ແລ້ວ")

            # synchronize order
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] ເພີ່ມ order #{order.index} ແລ້ວ")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] ນຳ order #{order.index} ອອກແລ້ວ")

            # ສະແດງ state ປັດຈຸບັນ
            print(f"\n[STATE] state ໃນເຄື່ອງ: {len(self.positions)} position, "
                  f"{len(self.orders)} order\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດຕົວ synchronize...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OnTradeTransaction](./on_trade_transaction.md) - ເຫດການ transaction ທີ່ລະອຽດກວ່າ
* [OnPositionProfit](./on_position_profit.md) - stream ຂໍ້ມູນກຳໄລຂອງ position
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ອ່ານ snapshot position ປັດຈຸບັນ
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - ອ່ານ order ໃນປະຫວັດ
