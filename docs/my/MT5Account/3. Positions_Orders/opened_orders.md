# လက်ရှိ ဖွင့်ထားတဲ့ order နဲ့ position ယူခြင်း

> **တောင်းဆိုမှု:** လက်ရှိ ဖွင့်ထားတဲ့ order နဲ့ position အားလုံး ရဲ့ အသေးစိတ် အပြည့် ပါတဲ့ လက်ရှိ အခြေအနေ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.opened_orders(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `OpenedOrders` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** စောင့်နေတဲ့ order နဲ့ ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ အသေးစိတ် အပြည့် ယူတယ်။
* **ဘာလို့ လိုသလဲ.** order/position အသေးစိတ် အပြည့် ပါတဲ့ လက်ရှိ အရောင်းအဝယ် အခြေအနေ။
* **ဘယ်အချိန် သုံးမလဲ.** အသေးစိတ် အပြည့် လိုတဲ့အခါ ဒါကို သုံးပါ။ အရေအတွက် ပဲ လိုရင် `positions_total()`၊ ticket ID ပဲ လိုရင် `opened_orders_tickets()` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

လက်ရှိ order နဲ့ position အသေးစိတ် ယူဖို့ သုံးပါ:

* စောင့်နေတဲ့ order အားလုံး ယူ (BUY LIMIT၊ SELL STOP စသဖြင့်)
* ဖွင့်ထားတဲ့ position အားလုံး ယူ (BUY/SELL နဲ့ အမြတ်/အရှုံး)
* လက်ရှိ အရောင်းအဝယ် အခြေအနေ စောင့်ကြည့်
* position စီမံပုံ တည်ဆောက်
* လက်ရှိ order/position ကို UI မှာ ပြ
* စုစုပေါင်း ဖွင့်ထားတဲ့ ပမာဏ တွက်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [opened_orders - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode` | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | order စီပုံ (အချိန် သို့မဟုတ် ticket ID) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# sort mode နဲ့ deadline ပါ
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# မူလ sort (ဖွင့်ချိန် အစဉ် တက်)
data = await account.opened_orders()
```

---

## ⬆️ ရလဒ် - `OpenedOrdersData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders` | `repeated OpenedOrderInfo` | `list[OpenedOrderInfo]` | စောင့်နေတဲ့ order စာရင်း |
| `position_infos` | `repeated PositionInfo` | `list[PositionInfo]` | ဖွင့်ထားတဲ့ position စာရင်း |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က စာရင်း နှစ်ခု လုံး ကို attribute အနေနဲ့ ဖတ်လို့ရတဲ့ `OpenedOrdersData` object ပြန်တယ်။

### `OpenedOrderInfo` (`opened_orders` ထဲ က အရာ) — စောင့်နေတဲ့ order

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index` | `uint32` | ရလဒ် စာရင်း ထဲ 0 ကနေ စတဲ့ index |
| `ticket` | `uint64` | order ticket (ထူးခြားတဲ့ id) |
| `price_current` | `double` | လက်ရှိ ဈေးကွက် ဈေး |
| `price_open` | `double` | order ရဲ့ တောင်းထားတဲ့ / ဖွင့် ဈေး |
| `stop_limit` | `double` | stop-limit ခလုတ် ဈေး |
| `stop_loss` | `double` | SL ဈေး |
| `take_profit` | `double` | TP ဈေး |
| `volume_current` | `double` | ကျန်နေသေးတဲ့ (မပြည့်သေးတဲ့) ပမာဏ၊ lot နဲ့ |
| `volume_initial` | `double` | မူလ ပမာဏ၊ lot နဲ့ |
| `magic_number` | `int64` | Expert Advisor magic နံပါတ် |
| `reason` | `int32` | order ဖန်တီးတဲ့ အကြောင်းရင်း ကုဒ် |
| `type` | `BMT5_ENUM_ORDER_TYPE` | order အမျိုးအစား (buy/sell/limit/stop/…) |
| `state` | `BMT5_ENUM_ORDER_STATE` | order အခြေအနေ (တင်ပြီး/ပြည့်ပြီး/…) |
| `time_expiration` | `Timestamp` | သက်တမ်းကုန်ချိန် (server အချိန်) |
| `time_setup` | `Timestamp` | order တင်ထားတဲ့ အချိန် (server အချိန်) |
| `time_done` | `Timestamp` | အကောင်အထည် ဖော် / ပယ်တဲ့ အချိန် (server အချိန်) |
| `type_filling` | `BMT5_ENUM_ORDER_TYPE_FILLING` | ဖြည့်ပုံ မူ |
| `type_time` | `BMT5_ENUM_ORDER_TYPE_TIME` | သက်တမ်း မူ |
| `position_id` | `int64` | ဒီ order ပိုင်တဲ့ position id |
| `position_by_id` | `int64` | ဆန့်ကျင် position id (close-by အတွက်) |
| `symbol` | `string` | အရောင်းအဝယ် symbol |
| `external_id` | `string` | broker ဘက် external id |
| `comment` | `string` | order မှတ်ချက် |
| `account_login` | `int64` | အကောင့် login (ပိုင်ရှင်) |
| `time_expiration_utc` | `Timestamp` | သက်တမ်းကုန်ချိန် (UTC) |
| `time_setup_utc` | `Timestamp` | order တင်ထားတဲ့ အချိန် (UTC) |
| `time_done_utc` | `Timestamp` | အကောင်အထည် ဖော် / ပယ်တဲ့ အချိန် (UTC) |

### `PositionInfo` (`position_infos` ထဲ က အရာ) — ဖွင့်ထားတဲ့ position

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index` | `uint32` | ရလဒ် စာရင်း ထဲ 0 ကနေ စတဲ့ index |
| `ticket` | `uint64` | position ticket (ထူးခြားတဲ့ id) |
| `open_time` | `Timestamp` | position ဖွင့်ချိန် (server အချိန်) |
| `volume` | `double` | position ပမာဏ၊ lot နဲ့ |
| `price_open` | `double` | ဖွင့် ဈေး |
| `stop_loss` | `double` | SL ဈေး |
| `take_profit` | `double` | TP ဈေး |
| `price_current` | `double` | လက်ရှိ ဈေးကွက် ဈေး |
| `swap` | `double` | စုထားတဲ့ swap |
| `profit` | `double` | လက်ရှိ floating အမြတ်/အရှုံး |
| `last_update_time` | `Timestamp` | နောက်ဆုံး ပြင်ချိန် (server အချိန်) |
| `type` | `BMT5_ENUM_POSITION_TYPE` | position အမျိုးအစား (buy/sell) |
| `magic_number` | `int64` | Expert Advisor magic နံပါတ် |
| `identifier` | `int64` | position မှတ်ပုံ |
| `reason` | `BMT5_ENUM_POSITION_REASON` | position ဖွင့်တဲ့ အကြောင်းရင်း |
| `symbol` | `string` | အရောင်းအဝယ် symbol |
| `comment` | `string` | position မှတ်ချက် |
| `external_id` | `string` | broker ဘက် external id |
| `position_commission` | `double` | position အတွက် ကော်မရှင် |
| `account_login` | `int64` | အကောင့် login (ပိုင်ရှင်) |
| `open_time_utc` | `Timestamp` | position ဖွင့်ချိန် (UTC) |
| `last_update_time_utc` | `Timestamp` | နောက်ဆုံး ပြင်ချိန် (UTC) |

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ account_helper_pb2 module က enum သုံးလို့ ရတယ်။ ဒီ မက်သဒ် က **enum 7 ခု**၊ **ကိန်းသေ စုစုပေါင်း 40** သုံးတယ်။

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | ဖွင့်ချိန် အလိုက် စီ (အဟောင်း အရင်) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | ဖွင့်ချိန် အလိုက် စီ (အသစ် အရင်) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ticket ID အလိုက် စီ (ငယ်ရာ က ကြီးရာ) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ticket ID အလိုက် စီ (ကြီးရာ က ငယ်ရာ) |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (`OpenedOrderInfo.type` အကွက် အတွက်)

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | ဈေးကွက် BUY order (long position) |
| `BMT5_ORDER_TYPE_SELL` | 1 | ဈေးကွက် SELL order (short position) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | စောင့်နေတဲ့ BUY LIMIT order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | စောင့်နေတဲ့ SELL LIMIT order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | စောင့်နေတဲ့ BUY STOP order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | စောင့်နေတဲ့ SELL STOP order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | ဆန့်ကျင် position နဲ့ ပိတ်ဖို့ order |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# order အမျိုးအစား စစ်
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"buy limit order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (`OpenedOrderInfo.state` အကွက် အတွက်)

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | order စစ်ပြီး၊ broker က မလက်ခံသေး |
| `BMT5_ORDER_STATE_PLACED` | 1 | order လက်ခံပြီး |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client က order ပယ်ထား |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | order တစ်စိတ်တစ်ပိုင်း အကောင်အထည် ဖော်ပြီး |
| `BMT5_ORDER_STATE_FILLED` | 4 | order အပြည့် အကောင်အထည် ဖော်ပြီး |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order ငြင်းပယ်ခံရ |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order သက်တမ်း ကုန် |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | order ကို အရောင်းအဝယ် စနစ် ထဲ မှတ်ပုံတင် နေတယ် |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order ကို ပြင်နေတယ် (ပါရာမီတာ ပြောင်း) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order ကို ဖျက်နေတယ် (အရောင်းအဝယ် စနစ် ကနေ ဖျက်) |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# order အခြေအနေ စစ်
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} လက်ရှိ ဖွင့်ထားတယ်")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`OpenedOrderInfo.type_filling` အကွက် အတွက်)

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill — အပြည့် ဖြည့်၊ မရရင် ပယ် |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel — ရသလောက် ချက်ချင်း ဖြည့် |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return အကောင်အထည် ဖော်ပုံ |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel — စာအုပ် ထဲ order တင်၊ မရရင် ပယ် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# filling အမျိုးအစား စစ်
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} Fill-or-Kill သုံးတယ်")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (`OpenedOrderInfo.type_time` အကွက် အတွက်)

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | ပယ်တဲ့အထိ |
| `BMT5_ORDER_TIME_DAY` | 1 | နေ့ ကုန်တဲ့အထိ |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | သတ်မှတ် အချိန် အထိ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | သတ်မှတ် နေ့ ကုန်တဲ့အထိ |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# အချိန် အမျိုးအစား စစ်
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} က GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (`PositionInfo.type` အကွက် အတွက်)

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | BUY position (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | SELL position (short) |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# position အမျိုးအစား စစ်
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"long position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (`PositionInfo.reason` အကွက် အတွက်)

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | client က လက်နဲ့ ဖွင့်ထားတဲ့ position |
| `BMT5_POSITION_REASON_MOBILE` | 1 | mobile အက်ပ် ကနေ ဖွင့်ထားတဲ့ position |
| `BMT5_POSITION_REASON_WEB` | 2 | web ပလက်ဖောင်း ကနေ ဖွင့်ထားတဲ့ position |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor က ဖွင့်ထားတဲ့ position |
| `ORDER_REASON_SL` | 4 | SL နဲ့ ပိတ်ထားတဲ့ position |
| `ORDER_REASON_TP` | 5 | TP နဲ့ ပိတ်ထားတဲ့ position |
| `ORDER_REASON_SO` | 6 | Stop Out နဲ့ ပိတ်ထားတဲ့ position |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# position အကြောင်းရင်း စစ်
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} EA က ဖွင့်ထားတယ်")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **စာရင်း နှစ်ခု ခွဲထားတယ်:** order နဲ့ position က သီးခြား စာရင်း ပြန်တယ် — နှစ်ခု လုံး စစ်ပါ။
* **ချိတ်ဆက်မှု လိုတယ်:** ဒီ မက်သဒ် မသုံးခင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **အသေးစိတ် အပြည့်:** ဒီ မက်သဒ် က order/position အချက် အပြည့် ပြန်တယ် — ပို့တဲ့ ဒေတာ ပေါ့ချင်ရင် `opened_orders_tickets()` သုံးပါ။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်:** async မက်သဒ် အားလုံး ကို asyncio task အများအပြား က တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်။
* **UUID ကိုင်တွယ်ပုံ:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိ ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခြေအနေ) constructor ကို `id_=uuid4()` ပေးပါ။

---

## 🔗 ဥပမာ

### 1) ဖွင့်ထားတဲ့ order နဲ့ position အားလုံး ယူခြင်း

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

        print(f"pending order: {len(data.opened_orders)}")
        print(f"ဖွင့်ထားတဲ့ position: {len(data.position_infos)}")

        # position တွေ ပြ
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # order တွေ ပြ
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) order နဲ့ position ကို သီးခြား ရေခြင်း

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """ဖွင့်ထားတဲ့ order နဲ့ position အကျဉ်း ယူတယ်။"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] pending order: {summary['orders_count']}")
    print(f"[OK] ဖွင့်ထားတဲ့ position: {summary['positions_count']}")
    print(f"[OK] စုစုပေါင်း: {summary['total_count']}")

    return summary

# သုံးပုံ:
summary = await get_opened_summary(account)
```

### 3) floating အမြတ်/အရှုံး စုစုပေါင်း တွက်ခြင်း

```python
async def get_total_profit(account: MT5Account) -> float:
    """position အားလုံး ရဲ့ ရေပေါ် အမြတ်/အရှုံး စုစုပေါင်း တွက်တယ်။"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"ရေပေါ် အမြတ်/အရှုံး စုစုပေါင်း: ${total_profit:+.2f}")
    return total_profit

# သုံးပုံ:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] အကောင့် အရှုံး ဖြစ်နေတယ်: ${profit:.2f}")
```

### 4) symbol အလိုက် position ရှာခြင်း

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """ပေးထားတဲ့ symbol ရဲ့ ဖွင့်ထားတဲ့ position အားလုံး ယူတယ်။"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {symbol} မှာ position {len(positions)} ခု တွေ့တယ်")
    return positions

# သုံးပုံ:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) position ကို အသေးစိတ် ပြခြင်း

```python
async def display_positions(account: MT5Account):
    """position အားလုံး ကို ပုံစံချပြီး ပြတယ်။"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] ဖွင့်ထားတဲ့ position မရှိဘူး")
        return

    print(f"\n{'='*80}")
    print(f"ဖွင့်ထားတဲ့ position ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'ဈေး':<10} {'လက်ရှိ':<10} {'အမြတ်':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'စုစုပေါင်း:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# သုံးပုံ:
await display_positions(account)
```

### 6) order/position အသစ် စောင့်ကြည့်ခြင်း

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """order/position ပြောင်းလဲမှု ကို စောင့်ကြည့်တယ်။"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # လက်ရှိ ticket အားလုံး စု
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # အသစ် တွေ ရှာ
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] အသစ် {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] ပိတ်ပြီးသား {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await monitor_opened(account, interval=5.0)
```

### 7) အမြတ် အလိုက် စီထားတဲ့ position ယူခြင်း

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """ရလဒ် အဆိုးဆုံး position တွေ ယူတယ်။"""
    data = await account.opened_orders()

    # အမြတ် အလိုက် စီ (အဆိုးဆုံး အရင်)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nအဆိုးဆုံး {limit} position:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# သုံးပုံ:
worst = await get_worst_positions(account, limit=5)
```

### 8) symbol မှာ ဖွင့်ထားတဲ့ position ရှိမရှိ စစ်ခြင်း

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """symbol မှာ ဖွင့်ထားတဲ့ position ရှိမရှိ စစ်တယ်။"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] {symbol} မှာ position တွေ့တယ်")
    else:
        print(f"[INFO] {symbol} မှာ position မရှိဘူး")

    return has_pos

# သုံးပုံ:
if not await has_position_for_symbol(account, "EURUSD"):
    print("EURUSD position အသစ် ဖွင့်လို့ရတယ်")
```

---

## အသုံးများတဲ့ ပုံစံ

### position အမြန် ရှာချက်

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ticket နဲ့ position ရှာတယ်။"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### symbol အလိုက် ဖွင့်ထားတဲ့ ပမာဏ တွက်ခြင်း

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """symbol တစ်ခုချင်း volume စုစုပေါင်း တွက်တယ်။"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [positions_total](./positions_total.md) - အရေအတွက် ပဲ ယူခြင်း (ပို မြန်)
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID ပဲ ယူခြင်း
* [positions_history](./positions_history.md) - ပိတ်ပြီးသား position မှတ်တမ်း ယူခြင်း
* [order_history](./order_history.md) - မှတ်တမ်း order ယူခြင်း
