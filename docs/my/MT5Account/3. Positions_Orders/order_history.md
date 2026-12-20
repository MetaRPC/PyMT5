# မှတ်တမ်း order ယူခြင်း

> **တောင်းဆိုမှု:** သတ်မှတ် အချိန် အပိုင်းအခြား ထဲ က မှတ်တမ်း order ဒေတာ၊ စာမျက်နှာ ခွဲ ပါ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.order_history(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `OrderHistory` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 8 ခု၊ ကိန်းသေ စုစုပေါင်း 66 (ထည့်သွင်း 1၊ ရလဒ် 7)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** အချိန် အပိုင်းအခြား ထဲ က မှတ်တမ်း order နဲ့ deal ကို စီပုံ နဲ့ စာမျက်နှာ ခွဲ ပါပြီး ယူတယ်။
* **ဘာလို့ လိုသလဲ.** အရောင်းအဝယ် မှတ်တမ်း သုံးသပ်၊ စာရင်းဇယား တွက်၊ order စစ်ဆေး။
* **ဘယ်အချိန် သုံးမလဲ.** order မှတ်တမ်း အတွက် ဒါကို သုံးပါ။ ပိတ်ပြီးသား position လိုရင် `positions_history()` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

အရင် အရောင်းအဝယ် ဒေတာ ယူဖို့ သုံးပါ:

* ရက်စွဲ အပိုင်းအခြား ထဲ က အရင် order နဲ့ deal ယူ
* အရောင်းအဝယ် ရလဒ် သုံးသပ်
* အမြတ်/အရှုံး စာရင်းဇယား တွက်
* အရောင်းအဝယ် လုပ်ဆောင်ချက် စစ်ဆေး
* အရောင်းအဝယ် မှတ်တမ်း ထုတ်
* ဒေတာ များရင် စာမျက်နှာ ခွဲ လို့ရတယ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [order_history - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/order_history_HOW.md)**

---

## မက်သဒ် လက်မှတ်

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

**တောင်းဆိုမှု စာ:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt` | `datetime` (လိုအပ်) | မှတ်တမ်း မေးမြန်းမှု အစ အချိန် (server အချိန်) |
| `to_dt` | `datetime` (လိုအပ်) | မှတ်တမ်း မေးမြန်းမှု အဆုံး အချိန် (server အချိန်) |
| `sort_mode` | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | စီပုံ (အချိန် သို့မဟုတ် ticket ID) |
| `page_number` | `int` (ထည့်စရာ မလို) | စာမျက်နှာ ခွဲ အတွက် စာမျက်နှာ နံပါတ် (မူလ 0) |
| `items_per_page` | `int` (ထည့်စရာ မလို) | စာမျက်နှာ တစ်ခု မှာ အရေအတွက် (မူလ 0 = အားလုံး) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**သုံးပုံ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# လွန်ခဲ့တဲ့ ၇ ရက် မှတ်တမ်း ယူ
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

## ⬆️ ရလဒ် - `OrdersHistoryData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal` | `int32` | `int` | မှတ်တမ်း စုစုပေါင်း အရေအတွက် (စာမျက်နှာ အားလုံး) |
| `pageNumber` | `int32` | `int` | လက်ရှိ စာမျက်နှာ နံပါတ် |
| `itemsPerPage` | `int32` | `int` | စာမျက်နှာ တစ်ခု မှာ အရေအတွက် |
| `history_data` | `repeated HistoryData` | `list[HistoryData]` | မှတ်တမ်း order/deal မှတ်တမ်း စာရင်း |
| `next_page_token` | `string` | `str` | နောက် စာမျက်နှာ အတွက် cursor (နောက်ဆုံး ဆိုရင် ဗလာ) |

**HistoryData တစ်ခု ချင်း မှာ ပါတာ:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index` | `uint32` | ရလဒ် အစု ထဲ index |
| `history_order` | `OrderHistoryData` | order အသေးစိတ် (သက်ဆိုင်ရင်) |
| `history_deal` | `DealHistoryData` | deal အသေးစိတ် (သက်ဆိုင်ရင်) |

**OrderHistoryData အကွက်:**

- `ticket` (uint64) - order ticket နံပါတ်
- `setup_time` (Timestamp) - order တင်ထားတဲ့ အချိန်
- `done_time` (Timestamp) - order အကောင်အထည် ဖော်ချိန်
- `state` (BMT5_ENUM_ORDER_STATE) - order အခြေအနေ
- `price_current` (double) - လက်ရှိ ဈေး
- `price_open` (double) - order ဖွင့် ဈေး
- `stop_limit` (double) - stop limit ဈေး
- `stop_loss` (double) - SL အဆင့်
- `take_profit` (double) - TP အဆင့်
- `volume_current` (double) - လက်ရှိ ပမာဏ
- `volume_initial` (double) - မူလ ပမာဏ
- `magic_number` (int64) - Expert Advisor ID
- `type` (BMT5_ENUM_ORDER_TYPE) - order အမျိုးအစား
- `time_expiration` (Timestamp) - order သက်တမ်းကုန်ချိန်
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - ဖြည့်ပုံ
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - order သက်တမ်း
- `position_id` (uint64) - position ticket
- `symbol` (string) - symbol အမည်
- `external_id` (string) - external ID
- `comment` (string) - order မှတ်ချက်
- `account_login` (int64) - အကောင့် login
- `setup_time_utc` (Timestamp) - order တင်ထားတဲ့ အချိန် (UTC)
- `done_time_utc` (Timestamp) - order အကောင်အထည် ဖော်ချိန် (UTC)
- `time_expiration_utc` (Timestamp) - order သက်တမ်းကုန်ချိန် (UTC)

**DealHistoryData အကွက်:**

- `ticket` (uint64) - deal ticket နံပါတ်
- `profit` (double) - deal အမြတ်
- `commission` (double) - ကော်မရှင်
- `fee` (double) - ထပ်တိုး အခကြေး
- `price` (double) - deal ဈေး
- `stop_loss` (double) - deal အချိန် က SL အဆင့်
- `take_profit` (double) - deal အချိန် က TP အဆင့်
- `swap` (double) - swap
- `volume` (double) - deal ပမာဏ
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - ဝင်/ထွက် အမျိုးအစား
- `time` (Timestamp) - deal အချိန်
- `type` (BMT5_ENUM_DEAL_TYPE) - deal အမျိုးအစား
- `reason` (BMT5_ENUM_DEAL_REASON) - deal အကြောင်းရင်း
- `position_id` (uint64) - position ID
- `comment` (string) - deal မှတ်ချက်
- `symbol` (string) - symbol အမည်
- `external_id` (string) - external ID
- `account_login` (int64) - အကောင့် login
- `time_utc` (Timestamp) - deal အချိန် (UTC)
- `order` (uint64) - deal ဖြစ်စေတဲ့ order ticket
- `magic` (int64) - Expert Advisor magic နံပါတ်

---

## 🧱 ဆက်စပ် enum (proto က)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | ဖွင့်ချိန် အလိုက် စီ၊ ငယ်ရာ က ကြီးရာ |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | ဖွင့်ချိန် အလိုက် စီ၊ ကြီးရာ က ငယ်ရာ |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | ပိတ်ချိန် အလိုက် စီ၊ ငယ်ရာ က ကြီးရာ |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | ပိတ်ချိန် အလိုက် စီ၊ ကြီးရာ က ငယ်ရာ |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ticket ID အလိုက် စီ၊ ငယ်ရာ က ကြီးရာ |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | ticket ID အလိုက် စီ၊ ကြီးရာ က ငယ်ရာ |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ order အခြေအနေ ပြဖို့ `OrderHistoryData` မှာ သုံးတယ်။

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order ကို ပြင်နေတယ် (ပါရာမီတာ တွေ ပြောင်း) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order ကို ဖျက်နေတယ် (အရောင်းအဝယ် စနစ် ကနေ ဖျက်) |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# မှတ်တမ်း ထဲ က order အခြေအနေ စစ်
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} ပြည့်ပြီး")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ order အမျိုးအစား ပြဖို့ `OrderHistoryData` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | ဈေးကွက် BUY order |
| `BMT5_ORDER_TYPE_SELL` | 1 | ဈေးကွက် SELL order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | စောင့်နေတဲ့ BUY LIMIT order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | စောင့်နေတဲ့ SELL LIMIT order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | စောင့်နေတဲ့ BUY STOP order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | စောင့်နေတဲ့ SELL STOP order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | စောင့်နေတဲ့ BUY STOP LIMIT order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | စောင့်နေတဲ့ SELL STOP LIMIT order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | ဆန့်ကျင် position နဲ့ ပိတ် |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY order တွေ စစ်ထုတ်
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"buy order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ order ဖြည့်ပုံ ပြဖို့ `OrderHistoryData` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill — အပြည့် ဖြည့်၊ မရရင် ပယ် |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel — ရသလောက် ချက်ချင်း ဖြည့် |
| `BMT5_ORDER_FILLING_RETURN` | 2 | ပြန် |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel — စာအုပ် ထဲ တင်၊ မရရင် ပယ် |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# filling အမျိုးအစား စစ်
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ order သက်တမ်း ပြဖို့ `OrderHistoryData` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | ပယ်တဲ့အထိ |
| `BMT5_ORDER_TIME_DAY` | 1 | လက်ရှိ အရောင်းအဝယ် နေ့ အထိ |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | သတ်မှတ် ရက် အထိ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | သတ်မှတ် နေ့ အထိ |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# အချိန် အမျိုးအစား စစ်
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ deal ဝင်/ထွက် အမျိုးအစား ပြဖို့ `DealHistoryData` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | ဝင် |
| `BMT5_DEAL_ENTRY_OUT` | 1 | ထွက် |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | ပြောင်းပြန် |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | close-by |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# deal ဝင်ပုံ စစ်
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"deal ထဲက ဝင်တာ: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ deal အမျိုးအစား ပြဖို့ `DealHistoryData` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | ဝယ် |
| `BMT5_DEAL_TYPE_SELL` | 1 | ရောင်း |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | balance |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | ထပ်တိုး ကောက်ခံ |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | ပြင်ဆင်ချက် |
| `BMT5_DEAL_TYPE_BONUS` | 6 | bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | ထပ်တိုး ကော်မရှင် |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | နေ့စဉ် ကော်မရှင် |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | လစဉ် ကော်မရှင် |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | နေ့စဉ် agent ကော်မရှင် |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | လစဉ် agent ကော်မရှင် |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | အတိုးနှုန်း |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | ပယ်ထားတဲ့ ဝယ် deal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | ပယ်ထားတဲ့ ရောင်း deal |
| `BMT5_DEAL_DIVIDEND` | 15 | dividend |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | အခွန် ပေးပြီးသား dividend |
| `BMT5_DEAL_TAX` | 17 | အခွန် |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy/sell deal တွေ စစ်ထုတ်
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"buy deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"balance လုပ်ဆောင်ချက်: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ deal အကြောင်းရင်း ပြဖို့ `DealHistoryData` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | လက်နဲ့ တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_MOBILE` | 1 | mobile ကနေ တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_WEB` | 2 | web ကနေ တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_EXPERT` | 3 | expert က တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_SL` | 4 | SL ကြောင့် တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_TP` | 5 | TP ကြောင့် တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out ကြောင့် တင်ထားတဲ့ deal |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | rollover ကြောင့် deal |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | variation margin ကြောင့် deal |
| `BMT5_DEAL_REASON_SPLIT` | 9 | split ကြောင့် deal |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | ကော်ပိုရိတ် လုပ်ဆောင်ချက် ကြောင့် deal |

**Python မှာ သုံးပုံ:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# deal အကြောင်းရင်း စစ်
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"SL deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA deal: {item.history_deal.ticket}")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **server အချိန်:** `from_dt` နဲ့ `to_dt` က server အချိန် သုံးတယ်၊ UTC မဟုတ်။
* **စာမျက်နှာ ခွဲ:** ဒေတာ များရင် `page_number` နဲ့ `items_per_page` သုံးပါ။ ရလဒ် အားလုံး လိုရင် `items_per_page=0` ထားပါ။
* **စုစုပေါင်း အရေအတွက်:** `arrayTotal` က စာမျက်နှာ အားလုံး ပေါင်း မှတ်တမ်း စုစုပေါင်း ပြတယ်။
* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကာကွယ်မှု ပါတယ်။
* **ချိတ်ဆက်မှု လိုတယ်:** အရင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ပါ။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်:** asyncio task အများအပြား က တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်။
* **UUID ကိုင်တွယ်ပုံ:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိ ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခြေအနေ) constructor ကို `id_=uuid4()` ပေးပါ။

---

## 🔗 ဥပမာ

### 1) လွန်ခဲ့တဲ့ ၇ ရက် မှတ်တမ်း ယူခြင်း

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
        # လွန်ခဲ့တဲ့ ၇ ရက်
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"မှတ်တမ်း စုစုပေါင်း: {data.arrayTotal}")
        print(f"ပြန်လာတဲ့ မှတ်တမ်း: {len(data.history_data)}")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) စာမျက်နှာ ခွဲ နဲ့ မှတ်တမ်း ယူခြင်း

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """စာမျက်နှာ ခွဲပြီး မှတ်တမ်း အားလုံး ယူတယ်။"""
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

        print(f"[OK] စာမျက်နှာ {page + 1}: {len(data.history_data)} မှတ်တမ်း")

        all_records.extend(data.history_data)

        # မှတ်တမ်း အားလုံး ရပြီလား စစ်
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] မှတ်တမ်း စုစုပေါင်း ယူပြီး: {len(all_records)}")
    return all_records

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) ကာလ အတွက် အမြတ် စုစုပေါင်း တွက်ခြင်း

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """အချိန်ကာလ အတွက် အမြတ် စုစုပေါင်း တွက်တယ်။"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # အားလုံး ယူ
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"အမြတ် စုစုပေါင်း ({from_dt.date()} ကနေ {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# သုံးပုံ:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) ဒီနေ့ အရောင်းအဝယ် မှတ်တမ်း ယူခြင်း

```python
async def get_today_history(account: MT5Account):
    """ဒီနေ့ အရောင်းအဝယ် အားလုံး ယူတယ်။"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nဒီနေ့ အရောင်းအဝယ်:")
    print(f"မှတ်တမ်း စုစုပေါင်း: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# သုံးပုံ:
await get_today_history(account)
```

### 5) မှတ်တမ်း ကို CSV ထုတ်ခြင်း

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """order မှတ်တမ်း ကို CSV ဖိုင် ထုတ်တယ်။"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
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

    print(f"[OK] ထုတ်ပြီး {data.arrayTotal} မှတ်တမ်း {filename}")

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) အနိုင် နဲ့ အရှုံး အရောင်းအဝယ် ယူခြင်း

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """အနိုင် နဲ့ အရှုံး အရောင်းအဝယ် ကို သုံးသပ်တယ်။"""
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

    print(f"\nအရောင်းအဝယ် စာရင်း:")
    print(f"  အရောင်းအဝယ် စုစုပေါင်း: {total_trades}")
    print(f"  အနိုင်: {wins} ({win_rate:.1f}%)")
    print(f"  အရှုံး: {losses}")
    print(f"  အနိုင် အမြတ်: ${total_win_profit:.2f}")
    print(f"  အရှုံး ပမာဏ: ${total_loss_profit:.2f}")
    print(f"  အသားတင် အမြတ်: ${result['net_profit']:+.2f}")

    return result

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## အသုံးများတဲ့ ပုံစံ

### symbol တစ်ခု အတွက် မှတ်တမ်း ယူခြင်း

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """မှတ်တမ်း ကို symbol နဲ့ စစ်ထုတ်တယ်။"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### နေ့စဉ် အမြတ် တွက်ခြင်း

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """တစ်ရက် အမြတ် တွက်တယ်။"""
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

## 📚 နောက်ထပ် ကြည့်ရန်

* [positions_history](./positions_history.md) - ပိတ်ပြီးသား position မှတ်တမ်း ယူခြင်း
* [opened_orders](./opened_orders.md) - လက်ရှိ ဖွင့်ထားတဲ့ order ယူခြင်း
* [positions_total](./positions_total.md) - ဖွင့်ထားတဲ့ position အရေအတွက် ယူခြင်း
