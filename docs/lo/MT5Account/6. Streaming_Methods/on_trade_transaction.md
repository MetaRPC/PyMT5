# stream ເຫດການ transaction ການຊື້ຂາຍ

> **Request:** ສະໝັກຮັບເຫດການ transaction ການຊື້ຂາຍແບບ real-time (ປະຫວັດການກວດສອບແບບລະອຽດ).

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.SubscriptionService`
* **ຄຳນິຍາມ proto:** `OnTradeTransaction` (ກຳນົດໄວ້ໃນ `mt5-term-api-subscriptions.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.SubscriptionService`
* **method:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ສະໝັກຮັບເຫດການ transaction ການຊື້ຂາຍແບບ real-time.

        Yields:
            OnTradeTransactionData: ຂໍ້ມູນ transaction ການຊື້ຂາຍ.
        """
```

**message ຂອງ request:**

```protobuf
message OnTradeTransactionRequest {
  // ບໍ່ມີພາຣາມິເຕີ - ສະໝັກຮັບ transaction ການຊື້ຂາຍທັງໝົດ
}
```

## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** stream ເຫດການ transaction ການຊື້ຂາຍແບບ real-time ທີ່ມີລາຍລະອຽດຄົບຖ້ວນ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ເກັບປະຫວັດການກວດສອບຄົບຖ້ວນ, ບັນທຶກ transaction ໂດຍລະອຽດ ແລະຢືນຢັນການຊື້ຂາຍ.
* **ຂັບເຄື່ອນດ້ວຍ event.** ລະບົບສົ່ງການອັບເດດທັນທີທີ່ມີ transaction ເກີດຂຶ້ນ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ສ້າງບັນທຶກການກວດສອບການຊື້ຂາຍໃຫ້ຄົບຖ້ວນ
* ຕິດຕາມວົງຈອນຂອງ transaction ໂດຍລະອຽດ
* ຕິດຕາມການປ່ຽນ state ຂອງ order ໂດຍລະອຽດ
* ຢືນຢັນວ່າດຳເນີນການຊື້ຂາຍແລ້ວ
* ກວດຫາບັນຫາໃນການດຳເນີນການຊື້ຂາຍ
* ນຳ logic ທີ່ອີງໃສ່ transaction ມາໃຊ້
* ສ້າງບັນທຶກການຊື້ຂາຍແບບລະອຽດ

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ stream (ບໍ່ບັງຄັບ)          |

---

## ⬆️ ຜົນທີ່ໄດ້ຮັບ - async generator

ຄືນຄ່າເປັນ async generator ທີ່ສົ່ງອັອບເຈັກ `OnTradeTransactionData` ອອກມາ.

**field ໃນ OnTradeTransactionData:**

| field                         | ປະເພດ                    | ຄຳອະທິບາຍ                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ປະເພດ transaction                      |
| `trade_transaction`           | `MqlTradeTransaction`     | ຂໍ້ມູນ transaction ໂດຍລະອຽດ          |
| `trade_request`               | `MqlTradeRequest`         | request ຊື້ຂາຍຕົ້ນສະບັບ                |
| `trade_result`                | `MqlTradeResult`          | ຜົນການດຳເນີນການຊື້ຂາຍ                |
| `account_info`                | `OnEventAccountInfo`      | state ປັດຈຸບັນຂອງບັນຊີ                 |
| `terminal_instance_guid_id`   | `str`                     | ຕົວລະບຸ instance ຂອງ terminal             |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**enum ປະເພດ deal (SUB_ENUM_DEAL_TYPE):**

| ຊື່                                         | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | deal ຊື້                               |
| `SUB_DEAL_TYPE_SELL`                      | 1     | deal ຂາຍ                              |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | ລາຍການປັບຍອດ balance                 |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | ລາຍການເພີ່ມ credit                    |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | ຄ່າໃຊ້ຈ່າຍເພີ່ມເຕີມ                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | ລາຍການແກ້ໄຂ                          |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | ໂບນັດ                                 |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | ຄ່າ commission                        |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | ຄ່າ commission ລາຍວັນ                  |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | ຄ່າ commission ລາຍເດືອນ                |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | ຄ່າ commission ຕົວແທນລາຍວັນ             |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | ຄ່າ commission ຕົວແທນລາຍເດືອນ           |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | ອັດຕາດອກເບ້ຍ                          |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | deal ຊື້ທີ່ຖືກຍົກເລີກ                   |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | deal ຂາຍທີ່ຖືກຍົກເລີກ                  |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**enum ລັກສະນະການເຂົ້າ deal (SUB_ENUM_DEAL_ENTRY):**

| ຊື່                          | ຄ່າ   | ຄຳອະທິບາຍ                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ເຂົ້າ position                        |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ອອກຈາກ position                      |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | ປີ້ນທິດທາງຂອງ position                |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | ປິດດ້ວຍ position ຝັ່ງກົງກັນຂ້າມ          |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**enum ສາເຫດຂອງ deal (SUB_ENUM_DEAL_REASON):**

| ຊື່                                     | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | ສົ່ງ deal ຈາກ terminal ໃນ desktop          |
| `SUB_DEAL_REASON_MOBILE`              | 1     | ສົ່ງ deal ຈາກ app ໃນມືຖື                  |
| `SUB_DEAL_REASON_WEB`                 | 2     | ສົ່ງ deal ຈາກ web terminal                |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Expert Advisor ເປັນຜູ້ສົ່ງ deal           |
| `SUB_DEAL_REASON_SL`                  | 4     | deal ເກີດຈາກການກະຕຸ້ນ Stop Loss          |
| `SUB_DEAL_REASON_TP`                  | 5     | deal ເກີດຈາກການກະຕຸ້ນ Take Profit        |
| `SUB_DEAL_REASON_SO`                  | 6     | deal ເກີດຈາກ Stop Out                    |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | deal ເກີດຈາກ rollover                    |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | deal ເກີດຈາກ variation margin             |
| `SUB_DEAL_REASON_SPLIT`               | 9     | deal ເກີດຈາກການແບ່ງຫຸ້ນ                   |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | deal ເກີດຈາກການດຳເນີນການຂອງບໍລິສັດ      |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_ORDER_REASON_CLIENT`    | 0     | ສົ່ງ order ຈາກ terminal ໃນ desktop          |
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | position ຈາກ terminal ໃນ desktop           |
| `SUB_POSITION_REASON_MOBILE`   | 2     | position ຈາກ app ໃນມືຖື                   |
| `SUB_POSITION_REASON_WEB`      | 3     | position ຈາກ web terminal                 |
| `SUB_POSITION_REASON_EXPERT`   | 4     | position ຈາກ Expert Advisor               |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**field ໃນ MqlTradeTransaction (ລາຍການບາງສ່ວນ):**

| field                      | ປະເພດ   | ຄຳອະທິບາຍ                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | ໝາຍເລກ ticket ຂອງ deal                   |
| `order_ticket`             | `uint64` | ໝາຍເລກ ticket ຂອງ order                  |
| `symbol`                   | `string` | symbol ທີ່ຊື້ຂາຍ                         |
| `type`                     | `enum`   | ປະເພດ transaction                        |
| `order_type`               | `enum`   | ປະເພດ order (ຕະຫຼາດ, limit, stop ແລະອື່ນໆ) |
| `order_state`              | `enum`   | state ຂອງ order (ເລີ່ມ, ວາງແລ້ວ ແລະອື່ນໆ) |
| `deal_type`                | `enum`   | ປະເພດ deal (ຊື້, ຂາຍ)                     |
| `order_time_type`          | `enum`   | ປະເພດເວລາ order (GTC, DAY ແລະອື່ນໆ)      |
| `price`                    | `double` | ລາຄາ                                     |
| `price_stop_loss`          | `double` | ລາຄາ Stop Loss                           |
| `price_take_profit`        | `double` | ລາຄາ Take Profit                         |
| `volume`                   | `double` | ປະລິມານ                                  |
| `position_ticket`          | `uint64` | ticket ຂອງ position                       |

**field ໃນ MqlTradeRequest:**

| field         | ປະເພດ   | ຄຳອະທິບາຍ                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | ປະເພດການດຳເນີນການຊື້ຂາຍ                    |
| `magic`       | `uint64` | ID ຂອງ Expert Advisor                    |
| `order`       | `uint64` | ticket ຂອງ order                         |
| `symbol`      | `string` | symbol ທີ່ຊື້ຂາຍ                         |
| `volume`      | `double` | ປະລິມານທີ່ຮ້ອງຂໍ                         |
| `price`       | `double` | ລາຄາ                                     |

**field ໃນ MqlTradeResult:**

| field                          | ປະເພດ   | ຄຳອະທິບາຍ                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | ລະຫັດຜົນພາຍໃນ                            |
| `trade_return_code`            | `uint32` | ລະຫັດຜົນຂອງ operation                   |
| `deal_ticket`                  | `uint64` | ticket ຂອງ deal                          |
| `order_ticket`                 | `uint64` | ticket ຂອງ order                         |
| `deal_volume`                  | `double` | volume ຂອງ deal                          |
| `deal_price`                   | `double` | ລາຄາ deal                                |
| `current_bid`                  | `double` | ລາຄາ Bid ປັດຈຸບັນ                         |
| `current_ask`                  | `double` | ລາຄາ Ask ປັດຈຸບັນ                         |
| `broker_comment_to_operation`  | `string` | comment ຈາກ broker                       |
| `terminal_dispatch_request_id` | `uint32` | ID ຂອງ request ຈາກ terminal                |
| `return_code_external`         | `int32`  | ລະຫັດຜົນພາຍນອກ (ຈາກ broker)              |

---


## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OnTradeTransaction - ວິທີເຮັດວຽກ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** streaming method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_stream_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **async generator:** method ຄືນຄ່າເປັນ async generator. ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນ.
* **ລະອຽດທີ່ສຸດ:** ນີ້ແມ່ນ stream transaction ທີ່ຄົບຖ້ວນທີ່ສຸດ ໂດຍລວມຂໍ້ມູນ request/result ທັງໝົດ.
* **ບໍ່ຕ້ອງມີພາຣາມິເຕີ:** ລະບົບສະໝັກຮັບ transaction ການຊື້ຂາຍທັງໝົດໂດຍອັດຕະໂນມັດ.
* **ຂັບເຄື່ອນດ້ວຍ event:** ຂໍ້ມູນອັບເດດຈະມາທັນທີເມື່ອ transaction ເກີດຂຶ້ນ (ບໍ່ໄດ້ສົ່ງຕາມໄລຍະຫ່າງ).
* **ຕິດຕາມຄົບວົງຈອນ:** ຕິດຕາມການວາງ, ປ່ຽນ, ດຳເນີນ ແລະຍົກເລີກ order.
* **ລວມທັງກໍລະນີລົ້ມເຫຼວ:** ຮັບເຫດການທັງທີ່ສຳເລັດ ແລະບໍ່ສຳເລັດ.
* **ໃຊ້ resource ຫຼາຍ:** stream ນີ້ມີລາຍລະອຽດຫຼາຍທີ່ສຸດ. ຫາກບໍ່ຕ້ອງການລາຍລະອຽດລະດັບນີ້ ໃຫ້ໃຊ້ `on_trade`.

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ຕິດຕາມ transaction ແບບພື້ນຖານ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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

            print(f"\n[TRANSACTION EVENT]")
            print(f"   ປະເພດ: {tx.type}")
            print(f"   symbol: {tx.symbol}")
            print(f"   order: #{tx.order_ticket}")
            print(f"   deal: #{tx.deal_ticket}")
            print(f"   position: #{tx.position_ticket}")
            print(f"   ລາຄາ: {tx.price}")
            print(f"   volume: {tx.volume}")
            print(f"   state ຂອງ order: {tx.order_state}")

            # ສະແດງ request ຖ້າມີຂໍ້ມູນ
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     symbol: {req.symbol}")
                print(f"     volume: {req.volume}")
                print(f"     ລາຄາ: {req.price}")

            # ສະແດງ result ຖ້າມີຂໍ້ມູນ
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Result:")
                print(f"     ລະຫັດຜົນ: {res.trade_return_code}")
                print(f"     comment: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດການຕິດຕາມ transaction...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) ບັນທຶກການກວດສອບ transaction ໃຫ້ຄົບຖ້ວນ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # ຂຽນລົງບັນທຶກການກວດສອບ
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] ບັນທຶກ transaction ແລ້ວ: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດການບັນທຶກ...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) ຕິດຕາມວົງຈອນຂອງ order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # ຕິດຕາມການປ່ຽນ state ຂອງ order
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. state: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດຕົວຕິດຕາມວົງຈອນ...")
        print(f"\nຕິດຕາມ order ແລ້ວ {len(order_states)} ລາຍການ")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) ຕິດຕາມ transaction ທີ່ລົ້ມເຫຼວ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # ກວດຫາ transaction ທີ່ລົ້ມເຫຼວ
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   ລະຫັດຜົນ: {res.trade_return_code}")
                print(f"   comment: {res.broker_comment_to_operation}")
                print(f"   symbol: {tx.symbol}")
                print(f"   order: #{tx.order_ticket}")
                print(f"   volume ທີ່ຮ້ອງຂໍ: {tx.volume}")
                print(f"   ລາຄາ: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   request ຕົ້ນສະບັບ:")
                    print(f"     action: {req.action}")
                    print(f"     symbol: {req.symbol}")
                    print(f"     volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nຢຸດການຕິດຕາມແລ້ວ. ຈຳນວນທີ່ລົ້ມເຫຼວທັງໝົດ: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) ເກັບສະຖິຕິ transaction

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # ກວດວ່າສຳເລັດ ຫຼືລົ້ມເຫຼວ
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # ສະແດງສະຖິຕິ
        print("\n" + "=" * 70)
        print("ລາຍງານສະຖິຕິ TRANSACTION")
        print("=" * 70)
        print(f"ຈຳນວນ transaction ທັງໝົດ: {stats['total_transactions']:>6,}")
        print(f"ສຳເລັດ:              {stats['successful']:>6,}")
        print(f"ລົ້ມເຫຼວ:             {stats['failed']:>6,}")

        print("\nຈຳແນກຕາມປະເພດ:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  ປະເພດ {tx_type}: {count:>6,}")

        print("\nຈຳແນກຕາມ state:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  state {state}: {count:>6,}")

        print("\nຈຳແນກຕາມ symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# ເກັບສະຖິຕິເປັນເວລາ 5 ນາທີ
asyncio.run(collect_transaction_stats(300))
```

### 6) ບັນທຶກການຊື້ຂາຍແບບ real-time

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # ສ້າງລາຍການບັນທຶກ
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # ເພີ່ມຂໍ້ມູນ result ຖ້າມີ
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # ເພີ່ມຍອດເງິນບັນຊີ
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # ສະແດງລາຍການ
            print(f"\n{'=' * 70}")
            print(f"ລາຍການບັນທຶກ #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"ເວລາ:          {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"symbol:        {entry['symbol']}")
            print(f"ປະເພດ:        {entry['type']}")
            print(f"order:         #{entry['order_ticket']}")
            print(f"deal:          #{entry['deal_ticket']}")
            print(f"position:      #{entry['position_ticket']}")
            print(f"ລາຄາ:          {entry['price']}")
            print(f"volume:        {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"state:         {entry['order_state']}")

            if 'balance' in entry:
                print(f"ຍອດເງິນ:      ${entry['balance']:.2f}")
                print(f"equity:        ${entry['equity']:.2f}")

            # ບັນທຶກລົງ journal ເປັນໄລຍະ
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] ບັນທຶກ {len(journal_entries)} ລາຍການລົງ journal ແລ້ວ")

    except KeyboardInterrupt:
        print(f"\n\nຢຸດ journal ແລ້ວ. ຈຳນວນລາຍການທັງໝົດ: {len(journal_entries)}")

        # ສົ່ງອອກ journal
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"ສົ່ງອອກ journal ໄປທີ່ trade_journal.txt ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OnTrade](./on_trade.md) - stream ເຫດການຊື້ຂາຍທີ່ງ່າຍກວ່າ (ລາຍລະອຽດໜ້ອຍກວ່າ)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - ສົ່ງຄຳສັ່ງຊື້ຂາຍ
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - ກວດສອບ order ກ່ອນສົ່ງ
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - ອ່ານປະຫວັດ order
