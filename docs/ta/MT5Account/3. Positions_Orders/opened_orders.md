# திறந்திருக்கும் order மற்றும் position விவரங்களைப் பெறுதல்

> தற்போதுள்ள அனைத்து ஆர்டர்களின் விவரங்களையும் திறந்த வர்த்தக நிலைகளின் விவரங்களையும் ஒரே அழைப்பில் பெறலாம்.

**API தகவல்:**

* **கீழ்நிலை API:** `MT5Account.opened_orders(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Proto வரையறை:** `OpenedOrders` (`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **உருவாக்கப்பட்ட Low-level client:** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** அனைத்து நிலுவை ஆர்டர்களின் விவரங்களையும் திறந்த வர்த்தக நிலைகளின் விவரங்களையும் வழங்குகிறது.
* **எதற்கு?** தற்போதைய trading நிலை மற்றும் order/position விவரங்களை முழுமையாகப் பார்க்க.
* **எப்போது?** முழு விவரங்களுக்கு இதைப் பயன்படுத்தவும். எண்ணிக்கைக்கு `positions_total()`-ஐயும் ticket ID-களுக்கு மட்டும் `opened_orders_tickets()`-ஐயும் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

தற்போதைய order மற்றும் position-களின் விரிவான தகவல்களைப் பெற இதைப் பயன்படுத்தவும்:

* அனைத்து pending order-களையும் பெறுதல் (BUY Limit, SELL Stop போன்றவை)
* திறந்திருக்கும் position-களை P/L உடன் பெறுதல் (BUY/SELL)
* தற்போதைய trading நிலையை கண்காணித்தல்
* position மேலாண்மை logic-ஐ செயல்படுத்துதல்
* தற்போதைய order/position-களை UI-இல் காட்டுதல்
* மொத்த exposure-ஐக் கணக்கிடுதல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [opened_orders  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Request message:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Reply message:**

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                              | விளக்கம்                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | order வரிசைப்படுத்தும் முறை (நேரம் அல்லது ticket ID அடிப்படையில்) |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

**Deadline விருப்பங்கள்:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# sort mode மற்றும் deadline உடன்
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# இயல்புநிலை வரிசை (திறந்த நேர ஏறுவரிசை)
data = await account.opened_orders()
```

---

## ⬆️ வெளியீடு - `OpenedOrdersData`

| புலம்             | வகை                        | Python வகை               | விளக்கம்                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | pending order-களின் பட்டியல்                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | List of open position-கள்                   |

**திரும்பும் மதிப்பு:** இந்த method இரண்டு பட்டியல்களையும் attribute-களாக அணுகக்கூடிய `OpenedOrdersData` object-ஐத் தரும்.

### `OpenedOrderInfo` (`opened_orders`-இல் உள்ள உருப்படி) — pending order

| புலம்                  | வகை                          | விளக்கம்                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | முடிவுப் பட்டியலில் 0-இல் தொடங்கும் index                    |
| `ticket`               | `uint64`                      | order ticket (தனித்துவ ID)                               |
| `price_current`        | `double`                      | தற்போதைய சந்தை விலை                                   |
| `price_open`           | `double`                      | order கோரப்பட்ட/திறக்கப்பட்ட விலை                      |
| `stop_limit`           | `double`                      | Stop-limit செயல்படுத்தும் விலை                               |
| `stop_loss`            | `double`                      | Stop Loss விலை                                        |
| `take_profit`          | `double`                      | Take லாபம் விலை                                      |
| `volume_current`       | `double`                      | நிறைவேற்றப்படாத மீதமுள்ள volume (lot-களில்)                    |
| `volume_initial`       | `double`                      | தொடக்க volume (lot-களில்)                                 |
| `magic_number`         | `int64`                       | Expert Advisor-இன் magic number                            |
| `reason`               | `int32`                       | order உருவாக்கப்பட்ட காரணக் குறியீடு                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | order வகை (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | order நிலை (placed/filled/…)                          |
| `time_expiration`      | `Timestamp`                   | காலாவதி நேரம் (server நேரம்)                          |
| `time_setup`           | `Timestamp`                   | இடப்பட்ட நேரம் (server நேரம்)                           |
| `time_done`            | `Timestamp`                   | நிறைவேற்றப்பட்ட/ரத்து செய்யப்பட்ட நேரம் (server நேரம்)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| நிறைவேற்றும் கொள்கை                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | காலாவதி கொள்கை                                      |
| `position_id`          | `int64`                       | இந்த order தொடர்புடைய position ID                      |
| `position_by_id`       | `int64`                       | எதிர் position ID (close-by-க்காக)                    |
| `symbol`               | `string`                      | வர்த்தகக் குறியீடு                                         |
| `external_id`          | `string`                      | broker தரப்பிலான வெளிப்புற ID                                |
| `comment`              | `string`                      | ஆர்டர் குறிப்பு                                          |
| `account_login`        | `int64`                       | account login (உரிமையாளர்)                                  |
| `time_expiration_utc`  | `Timestamp`                   | காலாவதி நேரம் (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | இடப்பட்ட நேரம் (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | நிறைவேற்றப்பட்ட/ரத்து செய்யப்பட்ட நேரம் (UTC)                      |

### `PositionInfo` (`position_infos`-இல் உள்ள உருப்படி) — திறந்த position

| புலம்                   | வகை                        | விளக்கம்                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | முடிவுப் பட்டியலில் 0-இல் தொடங்கும் index         |
| `ticket`                | `uint64`                    | position ticket (தனித்துவ ID)                 |
| `open_time`             | `Timestamp`                 | position திறக்கப்பட்ட நேரம் (server நேரம்)            |
| `volume`                | `double`                    | position volume (lot-களில்)                     |
| `price_open`            | `double`                    | திறந்த விலை                                  |
| `stop_loss`             | `double`                    | Stop Loss விலை                             |
| `take_profit`           | `double`                    | Take லாபம் விலை                           |
| `price_current`         | `double`                    | தற்போதைய சந்தை விலை                        |
| `swap`                  | `double`                    | சேர்ந்த swap                            |
| `profit`                | `double`                    | தற்போதைய floating லாபம்/நஷ்டம்                |
| `last_update_time`      | `Timestamp`                 | கடைசியாகப் புதுப்பிக்கப்பட்ட நேரம் (server நேரம்)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | position வகை (buy/sell)                    |
| `magic_number`          | `int64`                     | Expert Advisor-இன் magic number                 |
| `identifier`            | `int64`                     | position அடையாள எண்                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | position திறக்கப்பட்ட காரணம்              |
| `symbol`                | `string`                    | வர்த்தகக் குறியீடு                              |
| `comment`               | `string`                    | வர்த்தக நிலையின் குறிப்பு                            |
| `external_id`           | `string`                    | broker தரப்பிலான வெளிப்புற ID                     |
| `position_commission`   | `double`                    | position-க்கான commission                 |
| `account_login`         | `int64`                     | account login (உரிமையாளர்)                       |
| `open_time_utc`         | `Timestamp`                 | position திறக்கப்பட்ட நேரம் (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | கடைசியாகப் புதுப்பிக்கப்பட்ட நேரம் (UTC)                      |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** Python code-இல் account_helper_pb2 module-இன் enum-ஐப் பயன்படுத்தலாம். இந்த method-இல் **7 enum-களும் மொத்தம் 40 constant-களும்** உள்ளன.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | திறந்த நேரத்தின் அடிப்படையில் வரிசைப்படுத்துதல் (oldest first) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | திறந்த நேரத்தின் அடிப்படையில் வரிசைப்படுத்துதல் (newest first) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ticket ID-ஐ ஏறுவரிசையில் வரிசைப்படுத்து |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ticket ID-ஐ இறங்குவரிசையில் வரிசைப்படுத்து |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (புலத்திற்கானது `OpenedOrderInfo.type`)

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | சந்தை விலையில் வாங்கும் ஆர்டர் (long நிலை) |
| `BMT5_ORDER_TYPE_SELL` | 1 | சந்தை விலையில் விற்கும் ஆர்டர் (short நிலை) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | நிலுவையில் உள்ள BUY LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | நிலுவையில் உள்ள SELL LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | நிலுவையில் உள்ள BUY STOP ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | நிலுவையில் உள்ள SELL STOP ஆர்டர் |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | எதிர் position-ஐ மூடுவதற்கான order |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# order வகையைச் சரிபார்த்தல்
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"BUY LIMIT order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (புலத்திற்கானது `OpenedOrderInfo.state`)

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order மாற்றப்படுகிறது (அளவுருக்கள் திருத்தப்படுகின்றன) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order நீக்கப்படுகிறது (trading system-இலிருந்து அகற்றப்படுகிறது) |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# order நிலையைக் சரிபார்த்தல்
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} is active")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (புலத்திற்கானது `OpenedOrderInfo.type_filling`)

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | முழுமையாக நிறைவேற்று; இல்லையெனில் ரத்து செய் (முழுமையாக நிறைவேற்று அல்லது ரத்து செய்) |
| `BMT5_ORDER_FILLING_IOC` | 1 | உடனே நிறைவேற்று அல்லது ரத்து செய் - கிடைக்கும் volume-ஐ நிறைவேற்று |
| `BMT5_ORDER_FILLING_RETURN` | 2 | RETURN நிறைவேற்ற முறை |
| `BMT5_ORDER_FILLING_BOC` | 3 | order book-இல் வை; இல்லையெனில் ரத்து செய் (Book or Cancel) |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# filling வகையைச் சரிபார்த்தல்
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} Fill-or-Kill முறையைப் பயன்படுத்துகிறது")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (புலத்திற்கானது `OpenedOrderInfo.type_time`)

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | ரத்து செய்யும் வரை செல்லுபடியாகும் (ரத்து செய்யும் வரை செல்லுபடியாகும்) |
| `BMT5_ORDER_TIME_DAY` | 1 | அன்றைய நாள் முடியும் வரை செல்லுபடியாகும் (Good Till Day) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | குறிப்பிட்ட நேரம் வரை செல்லுபடியாகும் |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | குறிப்பிட்ட நாள் முடியும் வரை செல்லுபடியாகும் |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# time வகையைச் சரிபார்த்தல்
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} is GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (புலத்திற்கானது `PositionInfo.type`)

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | வாங்கிய வர்த்தக நிலை (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | விற்ற வர்த்தக நிலை (short) |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# position வகையைச் சரிபார்த்தல்
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"long position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (புலத்திற்கானது `PositionInfo.reason`)

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | client கைமுறையாகத் திறந்த position |
| `BMT5_POSITION_REASON_MOBILE` | 1 | mobile app மூலம் திறந்த position |
| `BMT5_POSITION_REASON_WEB` | 2 | web platform மூலம் திறந்த position |
| `BMT5_POSITION_REASON_EXPERT` | 3 | position திறக்கப்பட்டது by Expert Advisor |
| `ORDER_REASON_SL` | 4 | position மூடப்பட்டது by Stop Loss |
| `ORDER_REASON_TP` | 5 | position மூடப்பட்டது by Take லாபம் |
| `ORDER_REASON_SO` | 6 | position மூடப்பட்டது by Stop Out |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# position திறக்கப்பட்ட காரணத்தைச் சரிபார்த்தல்
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} opened by EA")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **இயல்புநிலை timeout:** `deadline` என்பது `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **தனித்தனி பட்டியல்கள்:** order-களும் position-களும் தனித்தனி பட்டியல்களாகத் திரும்பும்; இரண்டையும் சரிபார்க்கவும்.
* **இணைப்பு தேவை:** இந்த method-ஐப் பயன்படுத்துவதற்கு முன் `connect_by_host_port()` அல்லது `connect_by_server_name()`-ஐ அழைக்க வேண்டும்.
* **முழு விவரங்கள்:** இந்த method order/position தகவல்களை முழுமையாகத் தரும்; குறைந்த payload வேண்டுமெனில் `opened_orders_tickets()`-ஐப் பயன்படுத்தவும்.
* **Thread பாதுகாப்பு:** அனைத்து async method-களையும் பல asyncio task-களிலிருந்து ஒரே நேரத்தில் பாதுகாப்பாக அழைக்கலாம்.
* **UUID கையாளுதல்:** terminal instance UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும். (streaming போன்ற சூழல்களில்) இதைத் தெளிவாகக் கட்டுப்படுத்த constructor-க்கு `id_=uuid4()` அனுப்பவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) திறந்திருக்கும் அனைத்து order மற்றும் position-களையும் பெறுதல்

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

        print(f"pending order-கள்: {len(data.opened_orders)}")
        print(f"திறந்த position-கள்: {len(data.position_infos)}")

        # position-களைக் காட்டவும்
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # order-களைக் காட்டவும்
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) order மற்றும் position எண்ணிக்கைகளைத் தனித்தனியாகக் கணக்கிடுதல்

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """திறந்திருக்கும் order மற்றும் position-களின் சுருக்கத்தைப் பெறுதல்"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] pending order-கள்: {summary['orders_count']}")
    print(f"[OK] திறந்த position-கள்: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# பயன்பாடு:
summary = await get_opened_summary(account)
```

### 3) மொத்த floating P/L-ஐக் கணக்கிடுதல்

```python
async def get_total_profit(account: MT5Account) -> float:
    """அனைத்து position-களின் floating லாபம்/நஷ்டத்தைக் கணக்கிடுதல்"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"மொத்த floating P/L: ${total_profit:+.2f}")
    return total_profit

# பயன்பாடு:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[எச்சரிக்கை] account நஷ்டத்தில் உள்ளது: ${profit:.2f}")
```

### 4) symbol அடிப்படையில் position-களைத் தேடுதல்

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """குறிப்பிட்ட symbol-க்கான திறந்த position-களைப் பெறுதல்"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] கிடைத்தன {len(positions)} position(s) for {symbol}")
    return positions

# பயன்பாடு:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) position விவரங்களைக் காட்டுதல்

```python
async def display_positions(account: MT5Account):
    """வடிவமைக்கப்பட்ட வெளியீட்டில் அனைத்து position-களையும் காட்டுதல்"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] திறந்த position-கள் இல்லை")
        return

    print(f"\n{'='*80}")
    print(f"திறந்த positions ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# பயன்பாடு:
await display_positions(account)
```

### 6) புதிய order/position-களைக் கண்காணித்தல்

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """order/position மாற்றங்களைக் கண்காணித்தல்"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # தற்போதைய ticket-களைச் சேகரித்தல்
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # புதிய உருப்படிகளைக் கண்டறிதல்
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] New {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Closed {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[பிழை] {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await monitor_opened(account, interval=5.0)
```

### 7) லாபத்தின் அடிப்படையில் வரிசைப்படுத்திய position-களைப் பெறுதல்

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """மோசமான செயல்திறன் கொண்ட position-களைப் பெறுதல்"""
    data = await account.opened_orders()

    # லாபத்தின் அடிப்படையில் வரிசைப்படுத்துதல் (worst first)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nWorst {limit} position-கள்:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# பயன்பாடு:
worst = await get_worst_positions(account, limit=5)
```

### 8) symbol-க்கு திறந்த position உள்ளதா எனச் சரிபார்த்தல்

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """symbol-க்கு திறந்த position உள்ளதா எனச் சரிபார்த்தல்"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] {symbol}-க்கான position கிடைத்தது")
    else:
        print(f"[INFO] Position இல்லை: {symbol}")

    return has_pos

# பயன்பாடு:
if not await has_position_for_symbol(account, "EURUSD"):
    print("திறக்கலாம் new EURUSD position")
```

---

## பொதுவான பயன்பாட்டு முறைகள்

### விரைவான position தேடல்

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ticket அடிப்படையில் குறிப்பிட்ட position-ஐத் தேடுதல்"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### symbol அடிப்படையில் exposure-ஐக் கணக்கிடுதல்

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """ஒவ்வொரு symbol-க்குமான மொத்த volume-ஐக் கணக்கிடுதல்"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 மேலும் பார்க்க

* [positions_total](./positions_total.md) - எண்ணிக்கையை மட்டும் பெறுதல் (வேகமானது)
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID-களை மட்டும் பெறுதல்
* [positions_history](./positions_history.md) - மூடப்பட்ட position-களின் பழைய வரலாற்றைப் பெறுதல்
* [order_history](./order_history.md) - பழைய order-களைப் பெறுதல்
