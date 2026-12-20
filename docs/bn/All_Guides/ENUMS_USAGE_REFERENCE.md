# ENUM ব্যবহারের নির্দেশিকা — MT5Account (Python)

MT5Account-এর সব low-level method-এ কোন কোন ENUM ব্যবহৃত হয়, তার তালিকা ও বিবরণ।

---

## ✅ সারসংক্ষেপ পরিসংখ্যান

| মেথডের গ্রুপ | ENUM-সহ মেথড | মোট | শতকরা হার |
|--------------|---------------|------|-----------|
| **অ্যাকাউন্টের তথ্য** | 4 | 4 | 100% |
| **সিম্বলের তথ্য** | 7 | 13 | 54% |
| **পজিশন ও অর্ডার** | 3 | 6 | 50% |
| **মার্কেট ডেপথ/DOM** | 1 | 3 | 33% |
| **ট্রেডিং অপারেশন** | 6 | 6 | 100% |
| **স্ট্রিমিং মেথড** | 3 | 5 | 60% |
| **সর্বমোট** | **24** | **37** | **65%** |

---

## 👤 1. অ্যাকাউন্টের তথ্য (4টি মেথড)

### 4টির মধ্যে 4টি মেথডে ENUM ব্যবহৃত হয় (100%)

| মেথড | ENUM-এর সংখ্যা | বিবরণ | ইনপুট ENUM | আউটপুট ENUM |
|--------|-------------|-------------|-------------|--------------|
| **`account_summary`** | **[In: 0, Out: 1]**<br>মোট: 1টি ENUM (3টি মান) | একটি কলেই অ্যাকাউন্টের সব তথ্য পাওয়া যায় (প্রস্তাবিত) | - | `MrpcEnumAccountTradeMode` (3টি মান) — অ্যাকাউন্টের ধরন: DEMO, CONTEST, REAL |
| **`account_info_double`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (14টি মান) | double টাইপের প্রপার্টি পাওয়া (Balance, Equity, Margin ইত্যাদি) | `AccountInfoDoublePropertyType` (14টি মান): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **`account_info_integer`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (11টি মান) | integer টাইপের প্রপার্টি পাওয়া (Login, Leverage ইত্যাদি) | `AccountInfoIntegerPropertyType` (11টি মান): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **`account_info_string`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (4টি মান) | string টাইপের প্রপার্টি পাওয়া (Currency, Company ইত্যাদি) | `AccountInfoStringPropertyType` (4টি মান): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. সিম্বলের তথ্য (13টি মেথড)

### 13টির মধ্যে 7টি মেথডে ENUM ব্যবহৃত হয় (54%)

| মেথড | ENUM-এর সংখ্যা | বিবরণ | ইনপুট ENUM | আউটপুট ENUM |
|--------|-------------|-------------|-------------|--------------|
| **`symbols_total`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | মোট বা নির্বাচিত সিম্বলের সংখ্যা গণনা | - | - |
| **`symbol_exist`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | সিম্বলটি আছে কি না যাচাই | - | - |
| **`symbol_name`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | ইনডেক্স অনুযায়ী সিম্বলের নাম পাওয়া | - | - |
| **`symbol_select`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | Market Watch-এ সিম্বল যোগ করা বা সরিয়ে ফেলা | - | - |
| **`symbol_is_synchronized`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | সার্ভারের সঙ্গে সিঙ্ক্রোনাইজেশনের অবস্থা যাচাই | - | - |
| **`symbol_info_double`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (60টি মান) | double টাইপের প্রপার্টি পাওয়া (Bid, Ask, Point ইত্যাদি) | `SymbolInfoDoubleProperty` (60টি মান) — প্রপার্টি নির্বাচনের জন্য | - |
| **`symbol_info_integer`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (37টি মান) | integer টাইপের প্রপার্টি পাওয়া (Digits, Spread ইত্যাদি) | `SymbolInfoIntegerProperty` (37টি মান) — প্রপার্টি নির্বাচনের জন্য | - |
| **`symbol_info_string`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (15টি মান) | string টাইপের প্রপার্টি পাওয়া (Description ইত্যাদি) | `SymbolInfoStringProperty` (15টি মান) — প্রপার্টি নির্বাচনের জন্য | - |
| **`symbol_info_margin_rate`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (9টি মান) | বিভিন্ন ধরনের অর্ডারের জন্য মার্জিনের প্রয়োজনীয়তা জানা | `ENUM_ORDER_TYPE` (9টি মান) — অর্ডারের ধরন | - |
| **`symbol_info_tick`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | টাইমস্ট্যাম্পসহ সর্বশেষ টিকের তথ্য পাওয়া | - | - |
| **`symbol_info_session_quote`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (7টি মান) | কোট সেশনের সময়সূচি পাওয়া | `BMT5_ENUM_DAY_OF_WEEK` (7টি মান) — সপ্তাহের দিন | - |
| **`symbol_info_session_trade`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (7টি মান) | ট্রেডিং সেশনের সময়সূচি পাওয়া | `BMT5_ENUM_DAY_OF_WEEK` (7টি মান) — সপ্তাহের দিন | - |
| **`symbol_params_many`** | **[In: 1, Out: 13]**<br>মোট: 14টি ENUM | একাধিক সিম্বলের বিস্তারিত প্যারামিটার পাওয়া | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4টি মান) — সাজানোর পদ্ধতি | **`SymbolParameters`-এর মধ্যে 13টি ENUM:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. পজিশন ও অর্ডারের তথ্য (6টি মেথড)

### 6টির মধ্যে 3টি মেথডে ENUM ব্যবহৃত হয় (50%)

| মেথড | ENUM-এর সংখ্যা | বিবরণ | ইনপুট ENUM | আউটপুট ENUM |
|--------|-------------|-------------|-------------|--------------|
| **`positions_total`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | খোলা পজিশনের সংখ্যা গণনা | - | - |
| **`opened_orders`** | **[In: 1, Out: 6]**<br>মোট: 7টি ENUM | সব খোলা অর্ডার ও পজিশনের তথ্য পাওয়া | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4টি মান) — সাজানোর পদ্ধতি | **6টি ENUM:**<br>**`PositionInfo`-এর মধ্যে:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**`OpenedOrderInfo`-এর মধ্যে:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **`opened_orders_tickets`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | শুধু টিকিট নম্বর ফেরত দেয় (হালকা response) | - | - |
| **`order_history`** | **[In: 1, Out: 7]**<br>মোট: 8টি ENUM | পেজিনেশন ব্যবহার করে ঐতিহাসিক অর্ডারের তথ্য পাওয়া | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6টি মান) — সাজানোর পদ্ধতি | **7টি ENUM:**<br>**`OrderHistoryData`-এর মধ্যে:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**`DealHistoryData`-এর মধ্যে:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **`positions_history`** | **[In: 1, Out: 1]**<br>মোট: 2টি ENUM | লাভ-ক্ষতির তথ্যসহ ঐতিহাসিক পজিশন পাওয়া | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4টি মান) — সাজানোর পদ্ধতি | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9টি মান) — অর্ডারের ধরন |
| **`tick_value_with_size`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | সিম্বলের টিক ভ্যালু ও সাইজ পাওয়া | - | - |

---

## 📚 4. মার্কেট ডেপথ / DOM (3টি মেথড)

### 3টির মধ্যে 1টি মেথডে ENUM ব্যবহৃত হয় (33%)

| মেথড | ENUM-এর সংখ্যা | বিবরণ | ইনপুট ENUM | আউটপুট ENUM |
|--------|-------------|-------------|-------------|--------------|
| **`market_book_add`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | Depth of Market আপডেট সাবস্ক্রাইব করা | - | - |
| **`market_book_release`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | DOM সাবস্ক্রিপশন বন্ধ করা | - | - |
| **`market_book_get`** | **[In: 0, Out: 1]**<br>মোট: 1টি ENUM (4টি মান) | মার্কেট ডেপথের বর্তমান স্ন্যাপশট পাওয়া | - | `BookType` (4টি মান) — অর্ডার বুকের অর্ডারের ধরন: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. ট্রেডিং অপারেশন (6টি মেথড)

### 6টির মধ্যে 6টি মেথডে ENUM ব্যবহৃত হয় (100%)

| মেথড | ENUM-এর সংখ্যা | বিবরণ | ইনপুট ENUM | আউটপুট ENUM |
|--------|-------------|-------------|-------------|--------------|
| **`order_send`** | **[In: 2, Out: 0]**<br>মোট: 2টি ENUM (13টি মান) | মার্কেট বা পেন্ডিং অর্ডার পাঠানো | **2টি ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9টি মান) — অর্ডারের ধরন<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4টি মান) — অর্ডারের মেয়াদ | - |
| **`order_modify`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (4টি মান) | বিদ্যমান অর্ডারের প্যারামিটার পরিবর্তন | `TMT5_ENUM_ORDER_TYPE_TIME` (4টি মান) — অর্ডারের মেয়াদ | - |
| **`order_close`** | **[In: 0, Out: 1]**<br>মোট: 1টি ENUM (3টি মান) | মার্কেট বা পেন্ডিং অর্ডার বন্ধ করা | - | `MRPC_ORDER_CLOSE_MODE` (3টি মান): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **`order_check`** | **[In: 4, Out: 0]**<br>মোট: 4টি ENUM (23টি মান) | অর্ডার পাঠানোর আগে সেটি যাচাই করা | **`MrpcMqlTradeRequest`-এর মধ্যে 4টি ENUM:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6টি মান) — ট্রেডিং অ্যাকশনের ধরন<br>`ENUM_ORDER_TYPE_TF` (9টি মান) — অর্ডারের ধরন<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4টি মান) — অর্ডার পূরণের নীতি<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4টি মান) — অর্ডারের মেয়াদ | - |
| **`order_calc_margin`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (9টি মান) | প্রয়োজনীয় মার্জিন হিসাব করা | `ENUM_ORDER_TYPE_TF` (9টি মান) — অর্ডারের ধরন | - |
| **`order_calc_profit`** | **[In: 1, Out: 0]**<br>মোট: 1টি ENUM (9টি মান) | সম্ভাব্য লাভ বা ক্ষতি হিসাব করা | `ENUM_ORDER_TYPE_TF` (9টি মান) — অর্ডারের ধরন | - |

---

## 📡 6. স্ট্রিমিং মেথড (5টি মেথড)

### 5টির মধ্যে 3টি মেথডে ENUM ব্যবহৃত হয় (60%)

| মেথড | ENUM-এর সংখ্যা | বিবরণ | ইনপুট ENUM | আউটপুট ENUM |
|--------|-------------|-------------|-------------|--------------|
| **`on_symbol_tick`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | টিক ডেটা স্ট্রিম করা (Bid/Ask আপডেট) | - | - |
| **`on_trade`** | **[In: 0, Out: 1]**<br>মোট: 11টি ENUM (75টি মান) | ট্রেডিং ইভেন্ট স্ট্রিম করা | - | **1টি সরাসরি + নেস্টেড স্ট্রাকচারের মধ্যে 10টি:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2টি মান) — `OnTradeData.type`<br>2–11. **`event_data`-এর নেস্টেড স্ট্রাকচারের মধ্যে:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **`on_position_profit`** | **[In: 0, Out: 1]**<br>মোট: 1টি ENUM (2টি মান) | পজিশনের লাভ-ক্ষতির আপডেট স্ট্রিম করা | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2টি মান) — `OnPositionProfitData.type` ফিল্ডে থাকা ইভেন্টের ধরন |
| **`on_positions_and_pending_orders_tickets`** | **[In: 0, Out: 0]**<br>মোট: 0টি ENUM | টিকিটের পরিবর্তন স্ট্রিম করা | - | - |
| **`on_trade_transaction`** | **[In: 0, Out: 9]**<br>মোট: 9টি ENUM (107টি মান) | ট্রেড transaction-এর ইভেন্ট স্ট্রিম করা | - | **9টি স্বতন্ত্র টাইপ থেকে 11টি ENUM ফিল্ড:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2টি মান) — `OnTradeTransactionData.type`<br>2–6. **`MqlTradeTransaction`-এর মধ্যে:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11টি মান), SUB_ENUM_ORDER_TYPE (9টি মান), SUB_ENUM_ORDER_STATE (10টি মান), SUB_ENUM_DEAL_TYPE (18টি মান), SUB_ENUM_ORDER_TYPE_TIME (4টি মান)<br>7–10. **`MqlTradeRequest`-এর মধ্যে:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7টি মান), SUB_ENUM_ORDER_TYPE (9টি মান), SUB_ENUM_ORDER_TYPE_FILLING (4টি মান), SUB_ENUM_ORDER_TYPE_TIME (4টি মান)<br>11. **`MqlTradeResult`-এর মধ্যে:** MqlErrorTradeCode (42টি মান) |

---

## গুরুত্বপূর্ণ নোট

### Python-এ ENUM ব্যবহার

Python-এ protobuf মডিউলের মাধ্যমে ENUM অ্যাক্সেস করা হয়।

**সঠিক পদ্ধতি:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM ব্যবহার
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**ভুল পদ্ধতি:**

```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### বিশেষ কিছু ক্ষেত্র

**1. AccountInfoInteger এবং SymbolInfoInteger:**

- কিছু প্রপার্টির রিটার্ন ভ্যালু দেখতে **ENUM-এর মতো**, কিন্তু সেগুলো `int64` টাইপে ফেরত আসে।
- এগুলো **টাইপ করা ENUM নয়**, বরং সাধারণ সংখ্যামাত্র।

**2. ReturnedCode:**

- ট্রেডিং অপারেশনের `ReturnedCode` ফিল্ডটি **ENUM নয়**।
- এটি একটি সাধারণ `uint32` অপারেশন রিটার্ন কোড।

---

## আরও দেখুন

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — সব লো-লেভেল মেথডের গ্রুপভিত্তিক বিবরণ (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming)।
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — ট্রেডের রিটার্ন কোডগুলোর বিবরণ (এগুলো ENUM নয়)।
- [Glossary → Enums](GLOSSARY.md) — protobuf মডিউল থেকে ENUM কীভাবে অ্যাক্সেস করতে হয়।
:::
