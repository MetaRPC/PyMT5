# বর্তমানে খোলা অর্ডার ও পজিশন পাওয়া

> **Request:** বর্তমানে খোলা সব অর্ডার ও পজিশনের সম্পূর্ণ তথ্যসহ একটি পূর্ণাঙ্গ snapshot পাওয়া।

**API সম্পর্কিত তথ্য:**

* **নিম্ন-স্তরের API:** `MT5Account.opened_orders(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.AccountHelper`
* **Proto ডেফিনিশন:** `OpenedOrders` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)

### RPC

* **সার্ভিস:** `mt5_term_api.AccountHelper`
* **মেথড:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** সব পেন্ডিং অর্ডার ও খোলা পজিশনের বিস্তারিত তথ্য পাওয়া।
* **কেন এটি প্রয়োজন।** অর্ডার ও পজিশনের সম্পূর্ণ তথ্যসহ বর্তমান ট্রেডিং state-এর পূর্ণাঙ্গ চিত্র পাওয়ার জন্য।
* **কখন ব্যবহার করবেন।** সম্পূর্ণ তথ্যের জন্য এটি ব্যবহার করুন। শুধু সংখ্যা পাওয়ার জন্য `positions_total()` এবং শুধু Ticket ID পাওয়ার জন্য `opened_orders_tickets()` ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

বর্তমান অর্ডার ও পজিশনের বিস্তারিত তথ্য পাওয়ার জন্য এটি ব্যবহার করুন:

* সব পেন্ডিং অর্ডার পাওয়া (BUY LIMIT, SELL STOP ইত্যাদি)
* সব খোলা পজিশন পাওয়া (P/L সহ BUY/SELL)
* বর্তমান ট্রেডিং state পর্যবেক্ষণ করা
* পজিশন পরিচালনার logic বাস্তবায়ন করা
* UI-তে বর্তমান অর্ডার ও পজিশন প্রদর্শন করা
* মোট exposure গণনা করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [opened_orders - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## মেথড সিগনেচার

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Request মেসেজ:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Reply মেসেজ:**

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

## 🔽 ইনপুট

| প্যারামিটার | টাইপ | বিবরণ |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode` | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | অর্ডার সাজানোর মোড (সময় অথবা Ticket ID অনুযায়ী) |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**Deadline-এর অপশনসমূহ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Sort মোড এবং deadline সহ
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# ডিফল্ট sort (খোলার সময় অনুযায়ী ঊর্ধ্বক্রমে)
data = await account.opened_orders()
```

---

## ⬆️ আউটপুট - `OpenedOrdersData`

| ফিল্ড | টাইপ | Python টাইপ | বিবরণ |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders` | `repeated OpenedOrderInfo` | `list[OpenedOrderInfo]` | পেন্ডিং অর্ডারের তালিকা |
| `position_infos` | `repeated PositionInfo` | `list[PositionInfo]` | খোলা পজিশনের তালিকা |

**রিটার্ন ভ্যালু:** মেথডটি `OpenedOrdersData` অবজেক্ট ফেরত দেয়, যার উভয় তালিকা attribute হিসেবে অ্যাক্সেস করা যায়।

### `OpenedOrderInfo` (`opened_orders`-এর আইটেম) — পেন্ডিং অর্ডার

| ফিল্ড | টাইপ | বিবরণ |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index` | `uint32` | ফলাফলের তালিকায় zero-based index |
| `ticket` | `uint64` | অর্ডারের Ticket (ইউনিক ID) |
| `price_current` | `double` | বর্তমান মার্কেট মূল্য |
| `price_open` | `double` | অর্ডারের অনুরোধকৃত/ওপেন মূল্য |
| `stop_limit` | `double` | STOP LIMIT ট্রিগার মূল্য |
| `stop_loss` | `double` | Stop Loss মূল্য |
| `take_profit` | `double` | Take Profit মূল্য |
| `volume_current` | `double` | লটে অবশিষ্ট (পূরণ না হওয়া) ভলিউম |
| `volume_initial` | `double` | লটে প্রাথমিক ভলিউম |
| `magic_number` | `int64` | Expert Advisor-এর magic number |
| `reason` | `int32` | অর্ডার তৈরির কারণের কোড |
| `type` | `BMT5_ENUM_ORDER_TYPE` | অর্ডারের ধরন (BUY/SELL/LIMIT/STOP/…) |
| `state` | `BMT5_ENUM_ORDER_STATE` | অর্ডারের state (স্থাপন করা হয়েছে/পূরণ করা হয়েছে/…) |
| `time_expiration` | `Timestamp` | মেয়াদ শেষ হওয়ার সময় (সার্ভারের সময়) |
| `time_setup` | `Timestamp` | অর্ডার স্থাপনের সময় (সার্ভারের সময়) |
| `time_done` | `Timestamp` | Execution/বাতিল করার সময় (সার্ভারের সময়) |
| `type_filling` | `BMT5_ENUM_ORDER_TYPE_FILLING` | অর্ডার পূরণের নীতি |
| `type_time` | `BMT5_ENUM_ORDER_TYPE_TIME` | মেয়াদ শেষ হওয়ার নীতি |
| `position_id` | `int64` | যে পজিশনের সঙ্গে এই অর্ডারটি সম্পর্কিত, তার ID |
| `position_by_id` | `int64` | বিপরীত পজিশনের ID (close-by-এর জন্য) |
| `symbol` | `string` | ট্রেডিং সিম্বল |
| `external_id` | `string` | ব্রোকারের পক্ষের external ID |
| `comment` | `string` | অর্ডারের মন্তব্য |
| `account_login` | `int64` | অ্যাকাউন্টের লগইন (মালিক) |
| `time_expiration_utc` | `Timestamp` | মেয়াদ শেষ হওয়ার সময় (UTC) |
| `time_setup_utc` | `Timestamp` | অর্ডার স্থাপনের সময় (UTC) |
| `time_done_utc` | `Timestamp` | Execution/বাতিল করার সময় (UTC) |

### `PositionInfo` (`position_infos`-এর আইটেম) — খোলা পজিশন

| ফিল্ড | টাইপ | বিবরণ |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index` | `uint32` | ফলাফলের তালিকায় zero-based index |
| `ticket` | `uint64` | পজিশনের Ticket (ইউনিক ID) |
| `open_time` | `Timestamp` | পজিশন খোলার সময় (সার্ভারের সময়) |
| `volume` | `double` | লটে পজিশনের ভলিউম |
| `price_open` | `double` | ওপেন মূল্য |
| `stop_loss` | `double` | Stop Loss মূল্য |
| `take_profit` | `double` | Take Profit মূল্য |
| `price_current` | `double` | বর্তমান মার্কেট মূল্য |
| `swap` | `double` | সঞ্চিত swap |
| `profit` | `double` | বর্তমান floating লাভ/ক্ষতি |
| `last_update_time` | `Timestamp` | সর্বশেষ আপডেটের সময় (সার্ভারের সময়) |
| `type` | `BMT5_ENUM_POSITION_TYPE` | পজিশনের ধরন (BUY/SELL) |
| `magic_number` | `int64` | Expert Advisor-এর magic number |
| `identifier` | `int64` | পজিশনের identifier |
| `reason` | `BMT5_ENUM_POSITION_REASON` | পজিশন খোলার কারণ |
| `symbol` | `string` | ট্রেডিং সিম্বল |
| `comment` | `string` | পজিশনের মন্তব্য |
| `external_id` | `string` | ব্রোকারের পক্ষের external ID |
| `position_commission` | `double` | পজিশনের কমিশন |
| `account_login` | `int64` | অ্যাকাউন্টের লগইন (মালিক) |
| `open_time_utc` | `Timestamp` | পজিশন খোলার সময় (UTC) |
| `last_update_time_utc` | `Timestamp` | সর্বশেষ আপডেটের সময় (UTC) |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

> **নোট:** Python কোডে `account_helper_pb2` মডিউল থেকে enum ব্যবহার করতে পারেন। এই মেথডে **7টি enum** এবং **মোট 40টি constant** ব্যবহৃত হয়।

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | খোলার সময় অনুযায়ী সাজানো (সবচেয়ে পুরোনোটি প্রথমে) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | খোলার সময় অনুযায়ী সাজানো (সবচেয়ে নতুনটি প্রথমে) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Ticket ID অনুযায়ী সাজানো (ঊর্ধ্বক্রমে) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Ticket ID অনুযায়ী সাজানো (নিম্নক্রমে) |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (`OpenedOrderInfo.type` ফিল্ডের জন্য)

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | MARKET BUY অর্ডার (Long পজিশন) |
| `BMT5_ORDER_TYPE_SELL` | 1 | MARKET SELL অর্ডার (Short পজিশন) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT পেন্ডিং অর্ডার |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT পেন্ডিং অর্ডার |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP পেন্ডিং অর্ডার |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP পেন্ডিং অর্ডার |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT অর্ডার |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT অর্ডার |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | বিপরীত পজিশনের মাধ্যমে বন্ধ করার অর্ডার |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# অর্ডারের ধরন পরীক্ষা করুন
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"BUY LIMIT অর্ডার: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (`OpenedOrderInfo.state` ফিল্ডের জন্য)

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | অর্ডার যাচাই করা হয়েছে, কিন্তু ব্রোকার এখনও গ্রহণ করেনি |
| `BMT5_ORDER_STATE_PLACED` | 1 | অর্ডার গ্রহণ করা হয়েছে |
| `BMT5_ORDER_STATE_CANCELED` | 2 | ক্লায়েন্ট অর্ডার বাতিল করেছেন |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | অর্ডার আংশিকভাবে execute করা হয়েছে |
| `BMT5_ORDER_STATE_FILLED` | 4 | অর্ডার সম্পূর্ণভাবে execute করা হয়েছে |
| `BMT5_ORDER_STATE_REJECTED` | 5 | অর্ডার প্রত্যাখ্যান করা হয়েছে |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | অর্ডারের মেয়াদ শেষ হয়েছে |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | অর্ডার নিবন্ধন করা হচ্ছে (ট্রেডিং সিস্টেমে স্থাপন করা হচ্ছে) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | অর্ডার পরিবর্তন করা হচ্ছে (প্যারামিটার পরিবর্তন করা হচ্ছে) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | অর্ডার মুছে ফেলা হচ্ছে (ট্রেডিং সিস্টেম থেকে মুছে ফেলা হচ্ছে) |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# অর্ডারের state পরীক্ষা করুন
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"অর্ডার {order.ticket} সক্রিয় রয়েছে")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`OpenedOrderInfo.type_filling` ফিল্ডের জন্য)

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - সম্পূর্ণ পূরণ করুন অথবা বাতিল করুন |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - উপলব্ধ ভলিউম পূরণ করুন |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return execution মোড |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - অর্ডার বুকে অর্ডার রাখুন |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# অর্ডার পূরণের ধরন পরীক্ষা করুন
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"অর্ডার {order.ticket} Fill-or-Kill ব্যবহার করে")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (`OpenedOrderInfo.type_time` ফিল্ডের জন্য)

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled - বাতিল না করা পর্যন্ত বৈধ |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day - দিনের শেষ পর্যন্ত বৈধ |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | নির্দিষ্ট সময় পর্যন্ত বৈধ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | নির্দিষ্ট দিন পর্যন্ত বৈধ (নির্দিষ্ট দিনের শেষ পর্যন্ত) |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# সময়ের ধরন পরীক্ষা করুন
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"অর্ডার {order.ticket} GTC ধরনের")
```

### `BMT5_ENUM_POSITION_TYPE` (`PositionInfo.type` ফিল্ডের জন্য)

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | BUY পজিশন (Long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | SELL পজিশন (Short) |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# পজিশনের ধরন পরীক্ষা করুন
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long পজিশন: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (`PositionInfo.reason` ফিল্ডের জন্য)

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | ক্লায়েন্ট ম্যানুয়ালি পজিশন খুলেছেন |
| `BMT5_POSITION_REASON_MOBILE` | 1 | মোবাইল অ্যাপ্লিকেশনের মাধ্যমে পজিশন খোলা হয়েছে |
| `BMT5_POSITION_REASON_WEB` | 2 | ওয়েব প্ল্যাটফর্মের মাধ্যমে পজিশন খোলা হয়েছে |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor-এর মাধ্যমে পজিশন খোলা হয়েছে |
| `ORDER_REASON_SL` | 4 | Stop Loss-এর মাধ্যমে পজিশন বন্ধ করা হয়েছে |
| `ORDER_REASON_TP` | 5 | Take Profit-এর মাধ্যমে পজিশন বন্ধ করা হয়েছে |
| `ORDER_REASON_SO` | 6 | Stop Out-এর মাধ্যমে পজিশন বন্ধ করা হয়েছে |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# পজিশন খোলার কারণ পরীক্ষা করুন
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"পজিশন {pos.ticket} EA-এর মাধ্যমে খোলা হয়েছে")
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **ডিফল্ট timeout:** `deadline` যদি `None` হয়, তাহলে মেথডটি অনির্দিষ্টকাল অপেক্ষা করবে (অথবা সার্ভারের timeout পর্যন্ত)।
* **দুটি আলাদা তালিকা:** অর্ডার ও পজিশন আলাদা তালিকায় ফেরত দেওয়া হয় - উভয় তালিকা পরীক্ষা করুন।
* **সংযোগ আবশ্যক:** এই মেথড ব্যবহার করার আগে অবশ্যই `connect_by_host_port()` অথবা `connect_by_server_name()` কল করতে হবে।
* **সম্পূর্ণ তথ্য:** এই মেথডটি অর্ডার ও পজিশনের সম্পূর্ণ তথ্য ফেরত দেয় - ছোট payload-এর জন্য `opened_orders_tickets()` ব্যবহার করুন।
* **Thread safety:** সব async মেথড একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।
* **UUID handling:** টার্মিনাল instance-এর UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে সেটি জেনারেট করে। সরাসরি নিয়ন্ত্রণের জন্য (যেমন, স্ট্রিমিং পরিস্থিতিতে), constructor-এ `id_=uuid4()` পাস করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সব খোলা অর্ডার ও পজিশন পান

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

        print(f"পেন্ডিং অর্ডার: {len(data.opened_orders)}")
        print(f"খোলা পজিশন: {len(data.position_infos)}")

        # পজিশন প্রদর্শন করুন
        for pos in data.position_infos:
            print(f"পজিশন #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} লট @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # অর্ডার প্রদর্শন করুন
        for order in data.opened_orders:
            print(f"অর্ডার #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} লট @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) অর্ডার ও পজিশন আলাদাভাবে গণনা করুন

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """খোলা অর্ডার ও পজিশনের সারসংক্ষেপ পান"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] পেন্ডিং অর্ডার: {summary['orders_count']}")
    print(f"[OK] খোলা পজিশন: {summary['positions_count']}")
    print(f"[OK] মোট: {summary['total_count']}")

    return summary

# ব্যবহার:
summary = await get_opened_summary(account)
```

### 3) মোট floating P/L গণনা করুন

```python
async def get_total_profit(account: MT5Account) -> float:
    """সব পজিশনের মোট floating লাভ/ক্ষতি গণনা করুন"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"মোট floating P/L: ${total_profit:+.2f}")
    return total_profit

# ব্যবহার:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] অ্যাকাউন্ট ক্ষতিতে রয়েছে: ${profit:.2f}")
```

### 4) সিম্বল অনুযায়ী পজিশন খুঁজুন

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """নির্দিষ্ট সিম্বলের সব খোলা পজিশন পান"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {len(positions)}টি পজিশন পাওয়া গেছে {symbol}-এর জন্য")
    return positions

# ব্যবহার:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} লট, P/L: ${pos.profit:.2f}")
```

### 5) বিস্তারিত তথ্যসহ পজিশন প্রদর্শন করুন

```python
async def display_positions(account: MT5Account):
    """ফরম্যাট করা আউটপুটসহ সব পজিশন প্রদর্শন করুন"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] কোনো খোলা পজিশন নেই")
        return

    print(f"\n{'='*80}")
    print(f"খোলা পজিশন ({len(data.position_infos)})")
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

# ব্যবহার:
await display_positions(account)
```

### 6) নতুন অর্ডার ও পজিশন পর্যবেক্ষণ করুন

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """অর্ডার ও পজিশনের পরিবর্তন পর্যবেক্ষণ করুন"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # বর্তমান সব Ticket সংগ্রহ করুন
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # নতুন আইটেম শনাক্ত করুন
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] নতুন {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] বন্ধ হওয়া {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await monitor_opened(account, interval=5.0)
```

### 7) লাভ অনুযায়ী সাজানো পজিশন পান

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """সবচেয়ে খারাপ পারফরম্যান্সের পজিশনগুলো পান"""
    data = await account.opened_orders()

    # লাভ অনুযায়ী sort করুন (সবচেয়ে খারাপটি প্রথমে)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nসবচেয়ে খারাপ {limit}টি পজিশন:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# ব্যবহার:
worst = await get_worst_positions(account, limit=5)
```

### 8) সিম্বলের কোনো খোলা পজিশন রয়েছে কি না পরীক্ষা করুন

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """সিম্বলের কোনো খোলা পজিশন রয়েছে কি না পরীক্ষা করুন"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] পজিশন পাওয়া গেছে {symbol}-এর জন্য")
    else:
        print(f"[INFO] কোনো পজিশন নেই {symbol}-এর জন্য")

    return has_pos

# ব্যবহার:
if not await has_position_for_symbol(account, "EURUSD"):
    print("নতুন EURUSD পজিশন খোলা যাবে")
```

---

## প্রচলিত Pattern

### দ্রুত পজিশন অনুসন্ধান

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Ticket অনুযায়ী নির্দিষ্ট পজিশন খুঁজুন"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### সিম্বল অনুযায়ী exposure গণনা করা

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """প্রতিটি সিম্বলের মোট ভলিউম গণনা করুন"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 আরও দেখুন

* [positions_total](./positions_total.md) - শুধু সংখ্যা পান (দ্রুততর)
* [opened_orders_tickets](./opened_orders_tickets.md) - শুধু Ticket ID পান
* [positions_history](./positions_history.md) - অতীতে বন্ধ হওয়া পজিশনের তথ্য পান
* [order_history](./order_history.md) - অতীতের অর্ডারের তথ্য পান
