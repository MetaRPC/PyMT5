# ঐতিহাসিক অর্ডারের তথ্য পাওয়া

> **Request:** pagination সাপোর্টসহ নির্দিষ্ট সময়সীমার মধ্যে ঐতিহাসিক অর্ডারের ডেটা পাওয়া।

**API সম্পর্কিত তথ্য:**

- **নিম্ন-স্তরের API:** `MT5Account.order_history(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
- **gRPC সার্ভিস:** `mt5_term_api.AccountHelper`
- **Proto ডেফিনিশন:** `OrderHistory` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)
- **এই মেথডের enum:** 8টি enum এবং মোট 66টি constant (1টি ইনপুট, 7টি আউটপুট)

### RPC

- **সার্ভিস:** `mt5_term_api.AccountHelper`
- **মেথড:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
- **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

- **এটি কী।** sorting এবং pagination সহ নির্দিষ্ট সময়সীমার মধ্যে ঐতিহাসিক অর্ডার ও ডিলের তথ্য পাওয়া।
- **কেন এটি প্রয়োজন।** ট্রেডিং ইতিহাস বিশ্লেষণ, পরিসংখ্যান গণনা এবং অর্ডার audit করার জন্য।
- **কখন ব্যবহার করবেন।** অর্ডারের ইতিহাসের জন্য এটি ব্যবহার করুন। বন্ধ হওয়া পজিশনের জন্য `positions_history()` ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

ঐতিহাসিক ট্রেডিং ডেটা পাওয়ার জন্য এটি ব্যবহার করুন:

- নির্দিষ্ট তারিখের সীমার মধ্যে অতীতের অর্ডার ও ডিল পাওয়া
- ট্রেডিং পারফরম্যান্স বিশ্লেষণ করা
- লাভ/ক্ষতির পরিসংখ্যান গণনা করা
- ট্রেডিং কার্যক্রম audit করা
- ট্রেডিং ইতিহাস export করা
- বড় dataset-এর জন্য pagination সাপোর্ট

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [order_history - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## মেথড সিগনেচার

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

**Request মেসেজ:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Reply মেসেজ:**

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

## 🔽 ইনপুট

| প্যারামিটার          | টাইপ                                       | বিবরণ                                         |
| -------------------- | ------------------------------------------ | --------------------------------------------- |
| `from_dt`            | `datetime` (আবশ্যক)                        | ইতিহাস query করার শুরুর সময় (সার্ভারের সময়) |
| `to_dt`              | `datetime` (আবশ্যক)                        | ইতিহাস query করার শেষ সময় (সার্ভারের সময়)   |
| `sort_mode`          | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | সাজানোর মোড (সময় অথবা Ticket ID অনুযায়ী)    |
| `page_number`        | `int` (ঐচ্ছিক)                             | pagination-এর জন্য পেজ নম্বর (ডিফল্ট 0)       |
| `items_per_page`     | `int` (ঐচ্ছিক)                             | প্রতি পেজে আইটেমের সংখ্যা (ডিফল্ট 0 = সব)     |
| `deadline`           | `datetime` (ঐচ্ছিক)                        | gRPC কলের সময়সীমা (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক)                   | অপারেশন বাতিল করার জন্য ইভেন্ট                |

**ব্যবহার:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# গত 7 দিনের ইতিহাস পান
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

## ⬆️ আউটপুট - `OrdersHistoryData`

| ফিল্ড             | টাইপ                   | Python টাইপ         | বিবরণ                                        |
| ----------------- | ---------------------- | ------------------- | -------------------------------------------- |
| `arrayTotal`      | `int32`                | `int`               | রেকর্ডের মোট সংখ্যা (সব পেজ)                 |
| `pageNumber`      | `int32`                | `int`               | বর্তমান পেজ নম্বর                            |
| `itemsPerPage`    | `int32`                | `int`               | প্রতি পেজে আইটেমের সংখ্যা                    |
| `history_data`    | `repeated HistoryData` | `list[HistoryData]` | ঐতিহাসিক অর্ডার/ডিলের রেকর্ডের তালিকা        |
| `next_page_token` | `string`               | `str`               | পরবর্তী পেজের জন্য cursor (শেষ পেজ হলে খালি) |

**প্রতিটি HistoryData-তে রয়েছে:**

| ফিল্ড           | টাইপ               | বিবরণ                                  |
| --------------- | ------------------ | -------------------------------------- |
| `index`         | `uint32`           | ফলাফলের set-এ index                    |
| `history_order` | `OrderHistoryData` | অর্ডারের বিস্তারিত তথ্য (প্রযোজ্য হলে) |
| `history_deal`  | `DealHistoryData`  | ডিলের বিস্তারিত তথ্য (প্রযোজ্য হলে)    |

**OrderHistoryData-এর ফিল্ডসমূহ:**

- `ticket` (uint64) - অর্ডারের Ticket নম্বর
- `setup_time` (Timestamp) - অর্ডার স্থাপনের সময়
- `done_time` (Timestamp) - অর্ডার execute করার সময়
- `state` (BMT5_ENUM_ORDER_STATE) - অর্ডারের state
- `price_current` (double) - বর্তমান মূল্য
- `price_open` (double) - অর্ডারের ওপেন মূল্য
- `stop_limit` (double) - STOP LIMIT মূল্য
- `stop_loss` (double) - Stop Loss লেভেল
- `take_profit` (double) - Take Profit লেভেল
- `volume_current` (double) - বর্তমান ভলিউম
- `volume_initial` (double) - প্রাথমিক ভলিউম
- `magic_number` (int64) - Expert Advisor-এর ID
- `type` (BMT5_ENUM_ORDER_TYPE) - অর্ডারের ধরন
- `time_expiration` (Timestamp) - অর্ডারের মেয়াদ শেষ হওয়ার সময়
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - অর্ডার পূরণের ধরন
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - অর্ডারের বৈধতার সময়কাল
- `position_id` (uint64) - পজিশনের Ticket
- `symbol` (string) - সিম্বলের নাম
- `external_id` (string) - External ID
- `comment` (string) - অর্ডারের মন্তব্য
- `account_login` (int64) - অ্যাকাউন্টের লগইন
- `setup_time_utc` (Timestamp) - অর্ডার স্থাপনের সময় (UTC)
- `done_time_utc` (Timestamp) - অর্ডার execute করার সময় (UTC)
- `time_expiration_utc` (Timestamp) - অর্ডারের মেয়াদ শেষ হওয়ার সময় (UTC)

**DealHistoryData-এর ফিল্ডসমূহ:**

- `ticket` (uint64) - ডিলের Ticket নম্বর
- `profit` (double) - ডিলের লাভ
- `commission` (double) - কমিশন
- `fee` (double) - অতিরিক্ত ফি
- `price` (double) - ডিলের মূল্য
- `stop_loss` (double) - ডিলের সময় Stop Loss লেভেল
- `take_profit` (double) - ডিলের সময় Take Profit লেভেল
- `swap` (double) - Swap
- `volume` (double) - ডিলের ভলিউম
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Entry-এর ধরন
- `time` (Timestamp) - ডিলের সময়
- `type` (BMT5_ENUM_DEAL_TYPE) - ডিলের ধরন
- `reason` (BMT5_ENUM_DEAL_REASON) - ডিলের কারণ
- `position_id` (uint64) - পজিশনের ID
- `comment` (string) - ডিলের মন্তব্য
- `symbol` (string) - সিম্বলের নাম
- `external_id` (string) - External ID
- `account_login` (int64) - অ্যাকাউন্টের লগইন
- `time_utc` (Timestamp) - ডিলের সময় (UTC)
- `order` (uint64) - যে অর্ডার থেকে ডিলটি তৈরি হয়েছে, তার Ticket
- `magic` (int64) - Expert Advisor-এর magic number

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant                            | মান | বিবরণ                                        |
| ----------------------------------- | --- | -------------------------------------------- |
| `BMT5_SORT_BY_OPEN_TIME_ASC`        | 0   | খোলার সময় অনুযায়ী ঊর্ধ্বক্রমে সাজানো       |
| `BMT5_SORT_BY_OPEN_TIME_DESC`       | 1   | খোলার সময় অনুযায়ী নিম্নক্রমে সাজানো        |
| `BMT5_SORT_BY_CLOSE_TIME_ASC`       | 2   | বন্ধ হওয়ার সময় অনুযায়ী ঊর্ধ্বক্রমে সাজানো |
| `BMT5_SORT_BY_CLOSE_TIME_DESC`      | 3   | বন্ধ হওয়ার সময় অনুযায়ী নিম্নক্রমে সাজানো  |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC`  | 4   | Ticket ID অনুযায়ী ঊর্ধ্বক্রমে সাজানো        |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5   | Ticket ID অনুযায়ী নিম্নক্রমে সাজানো         |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। অর্ডারের state নির্দেশ করতে `OrderHistoryData`-তে ব্যবহৃত হয়।

| Constant                          | মান | বিবরণ                                                         |
| --------------------------------- | --- | ------------------------------------------------------------- |
| `BMT5_ORDER_STATE_STARTED`        | 0   | অর্ডার যাচাই করা হয়েছে, কিন্তু ব্রোকার এখনও গ্রহণ করেনি      |
| `BMT5_ORDER_STATE_PLACED`         | 1   | অর্ডার গ্রহণ করা হয়েছে                                       |
| `BMT5_ORDER_STATE_CANCELED`       | 2   | ক্লায়েন্ট অর্ডার বাতিল করেছেন                                |
| `BMT5_ORDER_STATE_PARTIAL`        | 3   | অর্ডার আংশিকভাবে execute করা হয়েছে                           |
| `BMT5_ORDER_STATE_FILLED`         | 4   | অর্ডার সম্পূর্ণভাবে execute করা হয়েছে                        |
| `BMT5_ORDER_STATE_REJECTED`       | 5   | অর্ডার প্রত্যাখ্যান করা হয়েছে                                |
| `BMT5_ORDER_STATE_EXPIRED`        | 6   | অর্ডারের মেয়াদ শেষ হয়েছে                                    |
| `BMT5_ORDER_STATE_REQUEST_ADD`    | 7   | অর্ডার নিবন্ধন করা হচ্ছে (ট্রেডিং সিস্টেমে স্থাপন করা হচ্ছে)  |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8   | অর্ডার পরিবর্তন করা হচ্ছে (এর প্যারামিটার পরিবর্তন করা হচ্ছে) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9   | অর্ডার মুছে ফেলা হচ্ছে (ট্রেডিং সিস্টেম থেকে মুছে ফেলা হচ্ছে) |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ইতিহাসে অর্ডারের state পরীক্ষা করুন
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"অর্ডার {item.history_order.ticket} সম্পূর্ণভাবে execute করা হয়েছে")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। অর্ডারের ধরন নির্দেশ করতে `OrderHistoryData`-তে ব্যবহৃত হয়।

| Constant                          | মান | বিবরণ                           |
| --------------------------------- | --- | ------------------------------- |
| `BMT5_ORDER_TYPE_BUY`             | 0   | MARKET BUY অর্ডার               |
| `BMT5_ORDER_TYPE_SELL`            | 1   | MARKET SELL অর্ডার              |
| `BMT5_ORDER_TYPE_BUY_LIMIT`       | 2   | BUY LIMIT পেন্ডিং অর্ডার        |
| `BMT5_ORDER_TYPE_SELL_LIMIT`      | 3   | SELL LIMIT পেন্ডিং অর্ডার       |
| `BMT5_ORDER_TYPE_BUY_STOP`        | 4   | BUY STOP পেন্ডিং অর্ডার         |
| `BMT5_ORDER_TYPE_SELL_STOP`       | 5   | SELL STOP পেন্ডিং অর্ডার        |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6   | BUY STOP LIMIT পেন্ডিং অর্ডার   |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7   | SELL STOP LIMIT পেন্ডিং অর্ডার  |
| `BMT5_ORDER_TYPE_CLOSE_BY`        | 8   | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY অর্ডার ফিল্টার করুন
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"BUY অর্ডার: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। অর্ডার পূরণের ধরন নির্দেশ করতে `OrderHistoryData`-তে ব্যবহৃত হয়।

| Constant                    | মান | বিবরণ               |
| --------------------------- | --- | ------------------- |
| `BMT5_ORDER_FILLING_FOK`    | 0   | Fill or Kill        |
| `BMT5_ORDER_FILLING_IOC`    | 1   | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2   | Return              |
| `BMT5_ORDER_FILLING_BOC`    | 3   | Book or Cancel      |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# অর্ডার পূরণের ধরন পরীক্ষা করুন
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK অর্ডার: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। অর্ডারের বৈধতার সময়কাল নির্দেশ করতে `OrderHistoryData`-তে ব্যবহৃত হয়।

| Constant                        | মান | বিবরণ                                 |
| ------------------------------- | --- | ------------------------------------- |
| `BMT5_ORDER_TIME_GTC`           | 0   | বাতিল না করা পর্যন্ত বৈধ              |
| `BMT5_ORDER_TIME_DAY`           | 1   | বর্তমান ট্রেডিং দিনের শেষ পর্যন্ত বৈধ |
| `BMT5_ORDER_TIME_SPECIFIED`     | 2   | নির্দিষ্ট তারিখ পর্যন্ত বৈধ           |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3   | নির্দিষ্ট দিন পর্যন্ত বৈধ             |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# সময়ের ধরন পরীক্ষা করুন
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC অর্ডার: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। ডিলের entry-এর ধরন নির্দেশ করতে `DealHistoryData`-তে ব্যবহৃত হয়।

| Constant                 | মান | বিবরণ                |
| ------------------------ | --- | -------------------- |
| `BMT5_DEAL_ENTRY_IN`     | 0   | পজিশনে প্রবেশ        |
| `BMT5_DEAL_ENTRY_OUT`    | 1   | পজিশন থেকে বের হওয়া |
| `BMT5_DEAL_ENTRY_INOUT`  | 2   | পজিশনের দিক পরিবর্তন |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3   | Close by             |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ডিলের entry-এর ধরন পরীক্ষা করুন
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"পজিশনে প্রবেশের ডিল: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। ডিলের ধরন নির্দেশ করতে `DealHistoryData`-তে ব্যবহৃত হয়।

| Constant                                  | মান | বিবরণ                |
| ----------------------------------------- | --- | -------------------- |
| `BMT5_DEAL_TYPE_BUY`                      | 0   | BUY                  |
| `BMT5_DEAL_TYPE_SELL`                     | 1   | SELL                 |
| `BMT5_DEAL_TYPE_BALANCE`                  | 2   | ব্যালেন্স            |
| `BMT5_DEAL_TYPE_CREDIT`                   | 3   | ক্রেডিট              |
| `BMT5_DEAL_TYPE_CHARGE`                   | 4   | অতিরিক্ত চার্জ       |
| `BMT5_DEAL_TYPE_CORRECTION`               | 5   | সংশোধন               |
| `BMT5_DEAL_TYPE_BONUS`                    | 6   | বোনাস                |
| `BMT5_DEAL_TYPE_COMMISSION`               | 7   | অতিরিক্ত কমিশন       |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY`         | 8   | দৈনিক কমিশন          |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY`       | 9   | মাসিক কমিশন          |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY`   | 10  | এজেন্টের দৈনিক কমিশন |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11  | এজেন্টের মাসিক কমিশন |
| `BMT5_DEAL_TYPE_INTEREST`                 | 12  | সুদের হার            |
| `BMT5_DEAL_TYPE_BUY_CANCELED`             | 13  | বাতিল হওয়া BUY ডিল  |
| `BMT5_DEAL_TYPE_SELL_CANCELED`            | 14  | বাতিল হওয়া SELL ডিল |
| `BMT5_DEAL_DIVIDEND`                      | 15  | লভ্যাংশ              |
| `BMT5_DEAL_DIVIDEND_FRANKED`              | 16  | Franked dividend     |
| `BMT5_DEAL_TAX`                           | 17  | কর                   |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY/SELL ডিল ফিল্টার করুন
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"BUY ডিল: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"ব্যালেন্স অপারেশন: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। ডিলের কারণ নির্দেশ করতে `DealHistoryData`-তে ব্যবহৃত হয়।

| Constant                            | মান | বিবরণ                                           |
| ----------------------------------- | --- | ----------------------------------------------- |
| `BMT5_DEAL_REASON_CLIENT`           | 0   | ম্যানুয়ালি ডিল স্থাপন করা হয়েছে               |
| `BMT5_DEAL_REASON_MOBILE`           | 1   | মোবাইল থেকে ডিল স্থাপন করা হয়েছে               |
| `BMT5_DEAL_REASON_WEB`              | 2   | ওয়েব থেকে ডিল স্থাপন করা হয়েছে                |
| `BMT5_DEAL_REASON_EXPERT`           | 3   | Expert Advisor-এর মাধ্যমে ডিল স্থাপন করা হয়েছে |
| `BMT5_DEAL_REASON_SL`               | 4   | Stop Loss-এর কারণে ডিল স্থাপন করা হয়েছে        |
| `BMT5_DEAL_REASON_TP`               | 5   | Take Profit-এর কারণে ডিল স্থাপন করা হয়েছে      |
| `BMT5_DEAL_REASON_SO`               | 6   | Stop Out-এর কারণে ডিল স্থাপন করা হয়েছে         |
| `BMT5_DEAL_REASON_ROLLOVER`         | 7   | Rollover-এর কারণে ডিল                           |
| `BMT5_DEAL_REASON_VMARGIN`          | 8   | Variation margin-এর কারণে ডিল                   |
| `BMT5_DEAL_REASON_SPLIT`            | 9   | Split-এর কারণে ডিল                              |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10  | Corporate action-এর কারণে ডিল                   |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ডিলের কারণ পরীক্ষা করুন
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss ডিল: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA ডিল: {item.history_deal.ticket}")
```

---

## 🧩 নোট ও পরামর্শ

- **সার্ভারের সময়:** `from_dt` এবং `to_dt` প্যারামিটার সার্ভারের সময় ব্যবহার করে, UTC নয়।
- **Pagination:** বড় dataset-এর জন্য `page_number` এবং `items_per_page` ব্যবহার করুন। সব ফলাফল পেতে `items_per_page=0` সেট করুন।
- **মোট সংখ্যা:** `arrayTotal` ফিল্ডটি সব পেজের রেকর্ডের মোট সংখ্যা দেখায়।
- **স্বয়ংক্রিয় পুনঃসংযোগ:** সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে।
- **সংযোগ আবশ্যক:** প্রথমে `connect_by_host_port()` অথবা `connect_by_server_name()` কল করুন।
- **Thread safety:** একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।
- **UUID handling:** টার্মিনাল instance-এর UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে সেটি জেনারেট করে।\
  সরাসরি নিয়ন্ত্রণের জন্য (যেমন, স্ট্রিমিং পরিস্থিতিতে), constructor-এ `id_=uuid4()` পাস করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) গত 7 দিনের ইতিহাস পান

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
        # গত 7 দিন
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"মোট রেকর্ড: {data.arrayTotal}")
        print(f"ফেরত দেওয়া হয়েছে: {len(data.history_data)}টি রেকর্ড")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"ডিল #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Pagination সহ ইতিহাস পান

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Pagination ব্যবহার করে ইতিহাসের সব রেকর্ড পান"""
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

        print(f"[OK] পেজ {page + 1}: {len(data.history_data)}টি রেকর্ড")

        all_records.extend(data.history_data)

        # সব রেকর্ড পাওয়া গেছে কি না পরীক্ষা করুন
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] প্রাপ্ত মোট রেকর্ড: {len(all_records)}")
    return all_records

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) নির্দিষ্ট সময়ের মোট লাভ গণনা করুন

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """নির্দিষ্ট সময়সীমার মোট লাভ গণনা করুন"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # সব রেকর্ড পান
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"মোট লাভ ({from_dt.date()} থেকে {to_dt.date()} পর্যন্ত): ${total_profit:+.2f}")
    return total_profit

# ব্যবহার:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) আজকের ট্রেডিং ইতিহাস পান

```python
async def get_today_history(account: MT5Account):
    """আজকের সব ট্রেড পান"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nআজকের ট্রেডিং কার্যক্রম:")
    print(f"মোট রেকর্ড: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# ব্যবহার:
await get_today_history(account)
```

### 5) ইতিহাস CSV-তে export করুন

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """অর্ডারের ইতিহাস CSV ফাইলে export করুন"""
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

    print(f"[OK] {data.arrayTotal}টি রেকর্ড export করা হয়েছে {filename}-এ")

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) লাভজনক ও ক্ষতিগ্রস্ত ট্রেডের তুলনামূলক তথ্য পান

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """লাভজনক ও ক্ষতিগ্রস্ত ট্রেড বিশ্লেষণ করুন"""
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

    print(f"\nট্রেডিং পরিসংখ্যান:")
    print(f"  মোট ট্রেড: {total_trades}")
    print(f"  লাভজনক ট্রেড: {wins} ({win_rate:.1f}%)")
    print(f"  ক্ষতিগ্রস্ত ট্রেড: {losses}")
    print(f"  লাভজনক ট্রেডের মোট লাভ: ${total_win_profit:.2f}")
    print(f"  ক্ষতিগ্রস্ত ট্রেডের মোট ক্ষতি: ${total_loss_profit:.2f}")
    print(f"  নিট লাভ: ${result['net_profit']:+.2f}")

    return result

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## প্রচলিত Pattern

### নির্দিষ্ট সিম্বলের ইতিহাস পাওয়া

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """সিম্বল অনুযায়ী ইতিহাস ফিল্টার করুন"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### দৈনিক লাভ গণনা করা

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """প্রতিদিনের লাভ গণনা করুন"""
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

## 📚 আরও দেখুন

* [positions_history](./positions_history.md) - অতীতে বন্ধ হওয়া পজিশনের তথ্য পান
* [opened_orders](./opened_orders.md) - বর্তমানে খোলা অর্ডারের তথ্য পান
* [positions_total](./positions_total.md) - খোলা পজিশনের সংখ্যা পান
