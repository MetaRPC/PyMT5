# பழைய order வரலாற்றைப் பெறுதல்

> கொடுத்த கால இடைவெளிக்கான ஆர்டர் வரலாற்றைப் பக்கம் பக்கமாகப் பெறலாம்.

**API தகவல்:**

* **கீழ்நிலை API:** `MT5Account.order_history(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Proto வரையறை:** `OrderHistory` (`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** மொத்தம் 66 constant-களைக் கொண்ட 8 enum-கள் (1 input, 7 output)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **உருவாக்கப்பட்ட Low-level client:** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** குறிப்பிட்ட காலத்திலுள்ள ஆர்டர்களையும் நிறைவேறிய பரிவர்த்தனைகளையும் வரிசைப்படுத்திப் பக்கம் பக்கமாக வழங்குகிறது.
* **எதற்கு?** trading வரலாற்றைப் பகுப்பாய்வு செய்யவும், புள்ளிவிவரங்களைக் கணக்கிடவும், order-களைத் தணிக்கை செய்யவும்.
* **எப்போது?** order வரலாற்றுக்கு இதைப் பயன்படுத்தவும். மூடப்பட்ட position-களுக்கு `positions_history()`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

பழைய trading data-ஐப் பெற இதைப் பயன்படுத்தவும்:

* குறிப்பிட்ட தேதிக் காலத்திலுள்ள முந்தைய order மற்றும் deal-களைப் பெறுதல்
* trading செயல்திறனைப் பகுப்பாய்வு செய்தல்
* லாபம்/நஷ்டப் புள்ளிவிவரங்களைக் கணக்கிடுதல்
* trading செயல்பாடுகளைத் தணிக்கை செய்தல்
* trading வரலாற்றை ஏற்றுமதி செய்தல்
* பெரிய data தொகுப்புகளுக்கான pagination ஆதரவு

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [order_history  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

**Request message:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Reply message:**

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

## 🔽 உள்ளீடு

| அளவுரு       | வகை                                 | விளக்கம்                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (required)                | வரலாற்றுத் தேடலின் தொடக்க நேரம் (server நேரம்)           |
| `to_dt`         | `datetime` (required)                | வரலாற்றுத் தேடலின் முடிவு நேரம் (server நேரம்)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | வரிசைப்படுத்தும் முறை (நேரம் அல்லது ticket ID அடிப்படையில்)           |
| `page_number`   | `int` (optional)                     | pagination-க்கான பக்க எண் (இயல்புநிலை 0)               |
| `items_per_page`| `int` (optional)                     | ஒரு பக்கத்திற்கான உருப்படிகள் (இயல்புநிலை 0 = அனைத்தும்)                     |
| `deadline`      | `datetime` (optional)                | gRPC call-க்கான deadline (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (optional)      | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                        |

**பயன்பாடு:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# கடந்த 7 நாட்களின் வரலாற்றைப் பெறுதல்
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

## ⬆️ வெளியீடு - `OrdersHistoryData`

| புலம்           | வகை                    | Python வகை           | விளக்கம்                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | அனைத்து பக்கங்களிலும் உள்ள பதிவுகளின் மொத்த எண்ணிக்கை      |
| `pageNumber`    | `int32`                 | `int`                 | தற்போதைய பக்க எண்                      |
| `itemsPerPage`  | `int32`                 | `int`                 | ஒரு பக்கத்திற்கான உருப்படிகள்                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | பழைய order/deal பதிவுகளின் பட்டியல்    |
| `next_page_token` | `string`              | `str`                 | அடுத்த பக்கத்திற்கான cursor (கடைசிப் பக்கம் என்றால் காலியாக இருக்கும்) |

**ஒவ்வொரு HistoryData-விலும் உள்ளவை:**

| புலம்           | வகை               | விளக்கம்                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | முடிவுத் தொகுப்பில் உள்ள index                              |
| `history_order` | `OrderHistoryData` | பொருந்தினால் order விவரங்கள்                        |
| `history_deal`  | `DealHistoryData`  | பொருந்தினால் deal விவரங்கள்                         |

**OrderHistoryData புலங்கள்:**

- `ticket` (uint64) - order ticket எண்
- `setup_time` (Timestamp) - order அமைக்கப்பட்ட நேரம்
- `done_time` (Timestamp) - order நிறைவேற்றப்பட்ட நேரம்
- `state` (BMT5_ENUM_ORDER_STATE) - order நிலை
- `price_current` (double) - தற்போதைய விலை price
- `price_open` (double) - order திறக்கப்பட்ட விலை
- `stop_limit` (double) - Stop limit விலை
- `stop_loss` (double) - Stop loss நிலை
- `take_profit` (double) - Take profit நிலை
- `volume_current` (double) - தற்போதைய விலை volume
- `volume_initial` (double) - தொடக்க volume
- `magic_number` (int64) - Expert Advisor ID
- `type` (BMT5_ENUM_ORDER_TYPE) - order வகை
- `time_expiration` (Timestamp) - order காலாவதியாகும் நேரம்
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - நிறைவேற்றும் வகை
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - order செல்லுபடியாகும் காலம்
- `position_id` (uint64) - position ticket
- `symbol` (string) - symbol name
- `external_id` (string) - வெளிப்புற ID
- `comment` (string) - order comment
- `account_login` (int64) - account login
- `setup_time_utc` (Timestamp) - order அமைக்கப்பட்ட நேரம் (UTC)
- `done_time_utc` (Timestamp) - order நிறைவேற்றப்பட்ட நேரம் (UTC)
- `time_expiration_utc` (Timestamp) - order காலாவதியாகும் நேரம் (UTC)

**DealHistoryData புலங்கள்:**

- `ticket` (uint64) - deal ticket எண்
- `profit` (double) - deal லாபம்
- `commission` (double) - commission
- `fee` (double) - கூடுதல் கட்டணம்
- `price` (double) - deal விலை
- `stop_loss` (double) - Stop loss நிலை at deal time
- `take_profit` (double) - Take profit நிலை at deal time
- `swap` (double) - swap
- `volume` (double) - deal volume
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - நுழைவு வகை
- `time` (Timestamp) - deal நேரம்
- `type` (BMT5_ENUM_DEAL_TYPE) - deal வகை
- `reason` (BMT5_ENUM_DEAL_REASON) - deal காரணம்
- `position_id` (uint64) - position ID
- `comment` (string) - deal comment
- `symbol` (string) - symbol name
- `external_id` (string) - வெளிப்புற ID
- `account_login` (int64) - account login
- `time_utc` (Timestamp) - deal நேரம் (UTC)
- `order` (uint64) - இந்த deal-ஐ உருவாக்கிய order ticket
- `magic` (int64) - Expert Advisor-இன் magic number

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | திறந்த நேரத்தின் ஏறுவரிசையில் வரிசைப்படுத்து |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | திறந்த நேரத்தின் இறங்குவரிசையில் வரிசைப்படுத்து |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | மூடிய நேரத்தின் ஏறுவரிசையில் வரிசைப்படுத்து |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | மூடிய நேரத்தின் இறங்குவரிசையில் வரிசைப்படுத்து |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ticket ID-ஐ ஏறுவரிசையில் வரிசைப்படுத்து |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | ticket ID-ஐ இறங்குவரிசையில் வரிசைப்படுத்து |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `OrderHistoryData`-இல் order நிலையைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | order சரிபார்க்கப்பட்டது; broker இன்னும் ஏற்கவில்லை |
| `BMT5_ORDER_STATE_PLACED` | 1 | order ஏற்கப்பட்டது |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client order-ஐ ரத்து செய்தார் |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | order பகுதியளவு நிறைவேற்றப்பட்டது |
| `BMT5_ORDER_STATE_FILLED` | 4 | order முழுமையாக நிறைவேற்றப்பட்டது |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order நிராகரிக்கப்பட்டது |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order காலாவதியானது |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | order பதிவு செய்யப்படுகிறது (trading system-இல் இடப்படுகிறது) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order மாற்றப்படுகிறது (அதன் அளவுருக்கள் திருத்தப்படுகின்றன) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order நீக்கப்படுகிறது (trading system-இலிருந்து அகற்றப்படுகிறது) |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# order நிலையைக் சரிபார்த்தல் in history
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} நிறைவேற்றப்பட்டது")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `OrderHistoryData`-இல் order வகையைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY) |
| `BMT5_ORDER_TYPE_SELL` | 1 | சந்தை விலையில் விற்கும் ஆர்டர் (SELL) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | நிலுவையில் உள்ள BUY LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | நிலுவையில் உள்ள SELL LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | நிலுவையில் உள்ள BUY STOP ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | நிலுவையில் உள்ள SELL STOP ஆர்டர் |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | நிலுவையில் உள்ள BUY STOP LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | நிலுவையில் உள்ள SELL STOP LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | எதிர் position-ஐ close செய்தல் |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY order-களை வடிகட்டுதல்
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"BUY order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `OrderHistoryData`-இல் order நிறைவேற்றும் வகையைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | முழுமையாக நிறைவேற்று அல்லது ரத்து செய் |
| `BMT5_ORDER_FILLING_IOC` | 1 | உடனே நிறைவேற்று அல்லது ரத்து செய் |
| `BMT5_ORDER_FILLING_RETURN` | 2 | RETURN |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# filling வகையைச் சரிபார்த்தல்
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `OrderHistoryData`-இல் order செல்லுபடியாகும் காலத்தைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | ரத்து செய்யும் வரை செல்லுபடியாகும் |
| `BMT5_ORDER_TIME_DAY` | 1 | நடப்பு trading நாள் முடியும் வரை செல்லுபடியாகும் |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | குறிப்பிட்ட தேதி வரை செல்லுபடியாகும் |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | குறிப்பிட்ட நாள் வரை செல்லுபடியாகும் |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# time வகையைச் சரிபார்த்தல்
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `DealHistoryData`-இல் deal நுழைவு வகையைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | நுழைவு |
| `BMT5_DEAL_ENTRY_OUT` | 1 | வெளியேற்றம் |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | திசைமாற்றம் |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | எதிர் position-ஐ close செய்தல் |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# deal நுழைவு வகையைச் சரிபார்த்தல்
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"deal நுழைவு: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `DealHistoryData`-இல் deal வகையைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | BUY |
| `BMT5_DEAL_TYPE_SELL` | 1 | SELL |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | கணக்கு இருப்பு |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | கடன் வரவு |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | கூடுதல் கட்டணம் |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | திருத்தம் |
| `BMT5_DEAL_TYPE_BONUS` | 6 | போனஸ் |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | கூடுதல் commission |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | தினசரி commission |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | மாதாந்திர commission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | தினசரி agent commission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | மாதாந்திர agent commission |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | வட்டி விகிதம் |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | ரத்து செய்யப்பட்ட BUY deal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | ரத்து செய்யப்பட்ட SELL deal |
| `BMT5_DEAL_DIVIDEND` | 15 | ஈவுத்தொகை |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | வரி செலுத்திய dividend |
| `BMT5_DEAL_TAX` | 17 | வரி |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY/SELL deal-களை வடிகட்டுதல்
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"BUY deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"balance செயல்பாடு: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `DealHistoryData`-இல் deal காரணத்தைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | கைமுறையாக இடப்பட்ட deal |
| `BMT5_DEAL_REASON_MOBILE` | 1 | mobile மூலம் இடப்பட்ட deal |
| `BMT5_DEAL_REASON_WEB` | 2 | web மூலம் இடப்பட்ட deal |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Expert Advisor இடப்பட்ட deal |
| `BMT5_DEAL_REASON_SL` | 4 | Stop Loss காரணமாக இடப்பட்ட deal |
| `BMT5_DEAL_REASON_TP` | 5 | Take லாபம் காரணமாக இடப்பட்ட deal |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out காரணமாக இடப்பட்ட deal |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | rollover காரணமாக ஏற்பட்ட deal |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | மாறுபட்ட margin காரணமாக ஏற்பட்ட deal |
| `BMT5_DEAL_REASON_SPLIT` | 9 | பங்கு பிரிப்பு காரணமாக ஏற்பட்ட deal |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | நிறுவன நடவடிக்கை காரணமாக ஏற்பட்ட deal |

**பயன்பாடு:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# deal காரணத்தைச் சரிபார்த்தல்
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss காரணமாக இடப்பட்ட deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA deal: {item.history_deal.ticket}")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **Server நேரம்:** `from_dt`, `to_dt` அளவுருக்கள் UTC-ஐ அல்ல; server நேரத்தைப் பயன்படுத்துகின்றன.
* **Pagination:** பெரிய data தொகுப்புகளுக்கு `page_number`, `items_per_page` பயன்படுத்தவும். எல்லா முடிவுகளையும் பெற `items_per_page=0` என அமைக்கவும்.
* **மொத்த எண்ணிக்கை:** `arrayTotal` புலம் எல்லா பக்கங்களிலும் உள்ள மொத்த பதிவுகளைக் காட்டும்.
* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழைகளைக் கையாள மீள்இணைப்பு வசதி உள்ளது.
* **இணைப்பு தேவை:** Call `connect_by_host_port()` or `connect_by_server_name()` first.
* **Thread பாதுகாப்பு:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் பாதுகாப்பாக அழைக்கலாம்.
* **UUID கையாளுதல்:** UUID வழங்கப்படாவிட்டால், server terminal instance-க்கான UUID-ஐத் தானாக உருவாக்கும்.
  கூடுதல் கட்டுப்பாடு தேவைப்பட்டால் (எ.கா. streaming சூழல்களில்), constructor-க்கு `id_=uuid4()` வழங்கவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) கடந்த 7 நாட்களின் வரலாற்றைப் பெறுதல்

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
        # கடந்த 7 நாட்கள்
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"மொத்த பதிவுகள்: {data.arrayTotal}")
        print(f"திரும்பியவை: {len(data.history_data)} records")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) pagination மூலம் வரலாற்றைப் பெறுதல்

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """pagination மூலம் அனைத்து வரலாற்றுப் பதிவுகளையும் பெறுதல்"""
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

        print(f"[OK] Page {page + 1}: {len(data.history_data)} records")

        all_records.extend(data.history_data)

        # அனைத்து பதிவுகளும் கிடைத்தனவா எனச் சரிபார்த்தல்
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total பதிவுகள் பெறப்பட்டன: {len(all_records)}")
    return all_records

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) காலப்பகுதிக்கான மொத்த லாபத்தைக் கணக்கிடுதல்

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """குறிப்பிட்ட காலத்திற்கான மொத்த லாபத்தைக் கணக்கிடுதல்"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # அனைத்தையும் பெறவும்
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"மொத்த லாபம் ({from_dt.date()} to {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# பயன்பாடு:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) இன்றைய trading வரலாற்றைப் பெறுதல்

```python
async def get_today_history(account: MT5Account):
    """இன்றைய அனைத்து trade-களையும் பெறுதல்"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nToday's trading activity:")
    print(f"மொத்த பதிவுகள்: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# பயன்பாடு:
await get_today_history(account)
```

### 5) வரலாற்றை CSV-ஆக ஏற்றுமதி செய்தல்

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """order வரலாற்றை CSV கோப்பாக ஏற்றுமதி செய்தல்"""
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

    print(f"[OK] Exported {data.arrayTotal} records to {filename}")

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) லாபகரமான மற்றும் நஷ்டமான trade-களைப் பெறுதல்

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """லாபகரமான மற்றும் நஷ்டமான trade-களைப் பகுப்பாய்வு செய்தல்"""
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

    print(f"\ntrading புள்ளிவிவரங்கள்:")
    print(f"  மொத்த trade-கள்: {total_trades}")
    print(f"  வெற்றிகள்: {wins} ({win_rate:.1f}%)")
    print(f"  நஷ்டங்கள்: {losses}")
    print(f"  லாபமான trades-இன் profit: ${total_win_profit:.2f}")
    print(f"  நட்டமான trades-இன் profit: ${total_loss_profit:.2f}")
    print(f"  நிகர லாபம்: ${result['net_profit']:+.2f}")

    return result

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## பொதுவான பயன்பாட்டு முறைகள்

### குறிப்பிட்ட symbol-க்கான வரலாற்றைப் பெறுதல்

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """symbol அடிப்படையில் வரலாற்றை வடிகட்டுதல்"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### தினசரி லாபத்தைக் கணக்கிடுதல்

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """ஒவ்வொரு நாளுக்குமான லாபத்தைக் கணக்கிடுதல்"""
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

## 📚 மேலும் பார்க்க

* [positions_history](./positions_history.md) - மூடப்பட்ட position-களின் பழைய வரலாற்றைப் பெறுதல்
* [opened_orders](./opened_orders.md) - தற்போது திறந்திருக்கும் order-களைப் பெறுதல்
* [positions_total](./positions_total.md) - திறந்த வர்த்தக நிலைகளின் எண்ணிக்கையைப் பெறுதல்
