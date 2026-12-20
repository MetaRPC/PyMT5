# এক কলেই অ্যাকাউন্টের পূর্ণ সারাংশ

> **Request:** একটি call-এ **সব প্রয়োজনীয় property-সহ** অ্যাকাউন্টের বর্তমান সার্বিক চিত্র পাওয়া (balance, equity, leverage, currency, server time ইত্যাদি)।

**API সম্পর্কিত তথ্য:**

- **low-level API:** `MT5Account.account_summary(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
- **gRPC service:** `mt5_term_api.AccountHelper`
- **Proto সংজ্ঞা:** `AccountSummary` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)

### RPC

- **Service:** `mt5_term_api.AccountHelper`
- **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
- **জেনারেট করা low-level client:** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

- **এটি কী।** একটি call-এ অ্যাকাউন্টের সব প্রয়োজনীয় property-এর মান পাওয়া।
- **কেন এটি প্রয়োজন।** account balance, equity, leverage-সহ একাধিক property একসঙ্গে পাওয়ার সবচেয়ে কার্যকর উপায়।
- **কখন ব্যবহার করবেন।** অ্যাকাউন্টের সাধারণ তথ্য একবারে পেতে এটি ব্যবহার করুন। শুধু একটি নির্দিষ্ট property দরকার হলে `account_info_*` methods ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

অ্যাকাউন্টের সার্বিক তথ্য একবারে পেতে এই method ব্যবহার করুন:

- অ্যাকাউন্টের সারাংশ পেতে **প্রস্তাবিত** method
- এক call-এ balance, equity এবং credit পাওয়া
- account login, name, server এবং company দেখা
- leverage এবং trade mode (demo/real) জানা
- account currency জানা
- UTC offset-সহ server time পাওয়া
- একাধিক call-এর বদলে একবার request পাঠিয়ে response পাওয়া — তাই এটি আরও কার্যকর

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [account_summary - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Method signature

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message AccountSummaryRequest {
  // Empty - কোনো parameter প্রয়োজন নেই
}
```

**Reply message:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| -------------------- | ------------------------ | --------------------------------- |
| `deadline`           | `datetime` (ঐচ্ছিক)      | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট    |

**property_id প্রয়োজন নেই** — এই method সব উপলভ্য property ফেরত দেয়।

**Deadline-এর বিকল্পসমূহ:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline সহ (প্রস্তাবিত)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. cancellation event সহ
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. deadline ছাড়া (কনফিগার করা থাকলে ডিফল্ট timeout ব্যবহার করে)
summary = await account.account_summary()
```

---

## ⬆️ আউটপুট - `AccountSummaryData`

| Field | Type | Python type | বিবরণ |
| ---------------------------------------- | --------------------------- | ----------- | --------------------------------------------------- |
| `account_login`                          | `int64`                     | `int`       | অ্যাকাউন্ট নম্বর                                    |
| `account_balance`                        | `double`                    | `float`     | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ব্যালেন্স           |
| `account_equity`                         | `double`                    | `float`     | অ্যাকাউন্টের ইকুইটি (ব্যালেন্স + ফ্লোটিং লাভ/ক্ষতি) |
| `account_user_name`                      | `string`                    | `str`       | অ্যাকাউন্টের মালিকের নাম                            |
| `account_leverage`                       | `int64`                     | `int`       | অ্যাকাউন্টের লিভারেজ (যেমন, 1:100-এর জন্য 100)      |
| `account_trade_mode`                     | `MrpcEnumAccountTradeMode`  | `int`       | ট্রেড মোড: 0=DEMO, 1=CONTEST, 2=REAL                |
| `account_company_name`                   | `string`                    | `str`       | ব্রোকার/কোম্পানির নাম                               |
| `account_currency`                       | `string`                    | `str`       | অ্যাকাউন্টের কারেন্সি (USD, EUR ইত্যাদি)            |
| `server_time`                            | `google.protobuf.Timestamp` | `Timestamp` | সার্ভারের বর্তমান সময়                              |
| `utc_timezone_server_time_shift_minutes` | `int64`                     | `int`       | UTC থেকে সার্ভারের টাইমজোন offset (মিনিটে)          |
| `account_credit`                         | `double`                    | `float`     | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ক্রেডিট             |
| `account_margin`                         | `double`                    | `float`     | বর্তমানে ব্যবহৃত মার্জিন (ডিপোজিট কারেন্সিতে)       |
| `server_utc_offset_seconds`              | `int32`                     | `int`       | UTC থেকে সার্ভারের টাইমজোন offset (সেকেন্ডে)        |
| `server_time_utc`                        | `google.protobuf.Timestamp` | `Timestamp` | UTC-তে সার্ভারের বর্তমান সময়                       |
| `account_margin_free`                    | `double`                    | `float`     | উপলব্ধ ফ্রি মার্জিন (ডিপোজিট কারেন্সিতে)            |
| `account_margin_level`                   | `double`                    | `float`     | শতাংশে মার্জিন লেভেল                                |
| `account_margin_mode`                    | `MrpcEnumAccountMarginMode` | `int`       | মার্জিন গণনার মোড                                   |
| `account_trade_allowed`                  | `bool`                      | `bool`      | অ্যাকাউন্টে ট্রেডিং অনুমোদিত কি না                  |
| `account_trade_expert`                   | `bool`                      | `bool`      | Expert Advisor-এর মাধ্যমে ট্রেডিং অনুমোদিত কি না    |
| `terminal_connected`                     | `bool`                      | `bool`      | টার্মিনাল সার্ভারের সঙ্গে সংযুক্ত কি না             |
| `terminal_trade_allowed`                 | `bool`                      | `bool`      | টার্মিনালে ট্রেডিং অনুমোদিত কি না                   |

**Return value:** method একটি `AccountSummaryData` object ফেরত দেয়; এর সব field attribute হিসেবে access করা যায়।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **নোট:** সহজে পড়ার সুবিধার্থে টেবিলগুলোতে constant-এর সংক্ষিপ্ত নাম দেখানো হয়েছে।\
> Python কোডে account_helper মডিউল থেকে enum-এর সম্পূর্ণ পাথ ব্যবহার করুন।

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant                          | মান | বিবরণ                   |
| --------------------------------- | --- | ----------------------- |
| `MRPC_ACCOUNT_TRADE_MODE_DEMO`    | 0   | ডেমো অ্যাকাউন্ট         |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1   | প্রতিযোগিতার অ্যাকাউন্ট |
| `MRPC_ACCOUNT_TRADE_MODE_REAL`    | 2   | রিয়েল অ্যাকাউন্ট       |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# constant অ্যাক্সেস করুন
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# অ্যাকাউন্টের মোড পরীক্ষা করুন
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("রিয়েল অ্যাকাউন্ট - সতর্ক থাকুন!")
```

---

## 🧩 নোট ও পরামর্শ

- **প্রস্তাবিত method:** অ্যাকাউন্টের তথ্য একবারে পাওয়ার সবচেয়ে কার্যকর উপায় এটি। একাধিক `account_info_*` call-এর বদলে এটি ব্যবহার করুন।
- **স্বয়ংক্রিয় পুনঃসংযোগ:** `MT5Account`-এর সব method-এ সাময়িক gRPC error সামলানোর built-in ব্যবস্থা আছে; `execute_with_reconnect` প্রয়োজনে স্বয়ংক্রিয়ভাবে আবার সংযোগ করে।
- **ডিফল্ট timeout:** `deadline` যদি `None` হয়, method অনির্দিষ্টকাল অপেক্ষা করবে (অথবা server timeout পর্যন্ত)।
- **সংযোগ আবশ্যক:** এই method ব্যবহারের আগে `connect_by_host_port()` অথবা `connect_by_server_name()` call করতে হবে।
- **Margin data-ও ফেরত আসে:** এই method-এ `account_margin`, `account_margin_free`, `account_margin_level` এবং `account_margin_mode` অন্তর্ভুক্ত। এগুলোর জন্য আলাদা করে `account_info_double()` call করতে হয় না।
- **Server time:** `server_time` field হলো protobuf `Timestamp`; `.ToDatetime()` অথবা `.seconds` দিয়ে এটিকে রূপান্তর করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) অ্যাকাউন্টের সম্পূর্ণ সারাংশ পান

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # অ্যাকাউন্ট ইনস্ট্যান্স তৈরি করুন
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # প্রথমে সংযোগ স্থাপন করুন
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline নির্ধারণ করুন
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # সারাংশ পান
        summary = await account.account_summary(deadline=deadline)

        # field-গুলো access করুন
        print(f"অ্যাকাউন্টের সারাংশ:")
        print(f"  লগইন: {summary.account_login}")
        print(f"  নাম: {summary.account_user_name}")
        print(f"  ব্যালেন্স: ${summary.account_balance:.2f}")
        print(f"  ইকুইটি: ${summary.account_equity:.2f}")
        print(f"  ক্রেডিট: ${summary.account_credit:.2f}")
        print(f"  কারেন্সি: {summary.account_currency}")
        print(f"  লিভারেজ: 1:{summary.account_leverage}")
        print(f"  ব্রোকার: {summary.account_company_name}")

        # ট্রেড মোড
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  মোড: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ফরম্যাট করা অ্যাকাউন্টের তথ্য প্রিন্ট করুন

```python
async def print_account_info(account: MT5Account):
    """সুন্দরভাবে ফরম্যাট করা অ্যাকাউন্টের তথ্য প্রিন্ট করুন"""
    summary = await account.account_summary()

    # account type নির্ধারণ করুন
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # ফ্লোটিং P/L গণনা করুন
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"অ্যাকাউন্টের তথ্য")
    print(f"{'='*60}")
    print(f"অ্যাকাউন্ট:     #{summary.account_login} ({summary.account_user_name})")
    print(f"type:        {mode}")
    print(f"ব্রোকার:      {summary.account_company_name}")
    print(f"কারেন্সি:    {summary.account_currency}")
    print(f"লিভারেজ:    1:{summary.account_leverage}")
    print(f"")
    print(f"ব্যালেন্স:     ${summary.account_balance:,.2f}")
    print(f"ক্রেডিট:      ${summary.account_credit:,.2f}")
    print(f"ইকুইটি:      ${summary.account_equity:,.2f}")
    print(f"ফ্লোটিং:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# ব্যবহার:
await print_account_info(account)
```

### 3) অ্যাকাউন্টের সামগ্রিক অবস্থা পরীক্ষা করুন

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    অ্যাকাউন্টের সামগ্রিক অবস্থা বিস্তারিতভাবে যাচাই করুন।

    ফেরত দেয়:
        অ্যাকাউন্টের অবস্থা সম্পর্কিত মেট্রিক এবং স্ট্যাটাসসহ Dictionary
    """
    summary = await account.account_summary()

    # মেট্রিকগুলো গণনা করুন
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # অ্যাকাউন্টের অবস্থার স্ট্যাটাস নির্ধারণ করুন
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # অ্যাকাউন্টের অবস্থা মূল্যায়ন করুন
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"অ্যাকাউন্টের সামগ্রিক অবস্থা: {status}")
    print(f"  ব্যালেন্স: ${balance:,.2f}")
    print(f"  ইকুইটি: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# ব্যবহার:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] অ্যাকাউন্টের প্রতি নজর দেওয়া প্রয়োজন!")
```

### 4) সার্ভারের সময় পান

```python
async def get_server_time(account: MT5Account):
    """সার্ভারের সময় এবং টাইমজোন সম্পর্কিত তথ্য পান"""
    summary = await account.account_summary()

    # UTC-তে সার্ভারের বর্তমান সময় (দ্ব্যর্থহীন, টাইমজোন-সচেতন)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # UTC থেকে সার্ভারের টাইমজোন offset
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # সার্ভারের স্থানীয় ঘড়ির সময় = সার্ভারের UTC সময় + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"সার্ভারের সময় (UTC): {server_utc}")
    print(f"UTC offset: {tz_offset_hours:+.1f} ঘণ্টা")
    print(f"সার্ভারের স্থানীয় সময়: {server_local}")

    return server_utc

# ব্যবহার:
server_time = await get_server_time(account)
```

### 5) ট্রেডিংয়ের আগে অ্যাকাউন্ট যাচাই করুন

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    অ্যাকাউন্টটি ট্রেডিংয়ের জন্য প্রস্তুত কি না যাচাই করুন।

    ফেরত দেয়:
        অ্যাকাউন্ট সব যাচাইয়ে উত্তীর্ণ হলে True
    """
    summary = await account.account_summary()

    # যাচাই 1: ন্যূনতম ব্যালেন্স
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] ব্যালেন্স অত্যন্ত কম: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # যাচাই 2: ইকুইটি > ব্যালেন্স (বড় ধরনের ক্ষতি নেই)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] বড় ধরনের ক্ষতি: ${pnl:.2f}")
        return False

    # যাচাই 3: গ্রহণযোগ্য লিভারেজ
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] অস্বাভাবিক লিভারেজ: 1:{summary.account_leverage}")

    # যাচাই 4: সমর্থিত কারেন্সি
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] অসমর্থিত কারেন্সি: {summary.account_currency}")

    print(f"[OK] অ্যাকাউন্ট যাচাইয়ে উত্তীর্ণ হয়েছে:")
    print(f"   ব্যালেন্স: ${summary.account_balance:.2f}")
    print(f"   ইকুইটি: ${summary.account_equity:.2f}")
    print(f"   লিভারেজ: 1:{summary.account_leverage}")

    return True

# ব্যবহার:
if await validate_for_trading(account):
    # ট্রেডিং শুরু করুন
    pass
else:
    print("এই অ্যাকাউন্টে ট্রেড করা সম্ভব নয়")
```

### 6) সেশনের শুরুর তথ্য লগ করুন

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """অ্যাকাউন্টের সম্পূর্ণ তথ্যসহ সেশনের শুরুর তথ্য লগ করুন"""
    summary = await account.account_summary()

    # লগিং কনফিগার করুন
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # মোডের নাম পান
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # সেশনের তথ্য লগ করুন
    logging.info("=" * 60)
    logging.info("ট্রেডিং সেশন শুরু হয়েছে")
    logging.info(f"অ্যাকাউন্ট: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"ব্রোকার: {summary.account_company_name}")
    logging.info(f"মোড: {mode}")
    logging.info(f"ব্যালেন্স: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"লিভারেজ: 1:{summary.account_leverage}")

    # সার্ভারের সময়
    server_time = summary.server_time.ToDatetime()
    logging.info(f"সার্ভারের সময়: {server_time}")
    logging.info("=" * 60)

# ব্যবহার:
await log_session_start(account)
```

### 7) অ্যাকাউন্টের ইকুইটি পর্যবেক্ষণ করুন

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    অ্যাকাউন্টের ইকুইটির পরিবর্তন পর্যবেক্ষণ করুন।

    Args:
        account: MT5Account ইনস্ট্যান্স
        interval: সেকেন্ডে আপডেটের ব্যবধান
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # পরিবর্তন গণনা করুন
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"ইকুইটি: ${equity:,.2f} | "
                      f"ফ্লোটিং: ${floating:+,.2f} | "
                      f"পরিবর্তন: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"ইকুইটি: ${equity:,.2f} | "
                      f"ফ্লোটিং: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await monitor_equity(account, interval=10.0)  # প্রতি 10 সেকেন্ডে আপডেট করুন
```

### 8) একাধিক অ্যাকাউন্ট তুলনা করুন

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    একাধিক অ্যাকাউন্টের সারাংশ পান।

    Args:
        accounts: MT5Account ইনস্ট্যান্সের তালিকা

    ফেরত দেয়:
        AccountSummary অবজেক্টের তালিকা
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # তুলনামূলক তথ্য প্রিন্ট করুন
    print("\nঅ্যাকাউন্টের তুলনা:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# ব্যবহার:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## প্রচলিত প্যাটার্নসমূহ

### অ্যাকাউন্ট ইনিশিয়ালাইজেশন যাচাই

```python
async def initialize_account(account: MT5Account):
    """অ্যাকাউন্টের সংযোগ ইনিশিয়ালাইজ এবং যাচাই করুন"""
    # সংযোগ স্থাপন করুন
    await account.connect_by_server_name("MetaQuotes-Demo")

    # সংযোগ যাচাই করার জন্য সারাংশ পান
    summary = await account.account_summary()

    print(f"[OK] অ্যাকাউন্ট #{summary.account_login}-এর সঙ্গে সংযুক্ত")
    print(f"   ব্যালেন্স: ${summary.account_balance:.2f} {summary.account_currency}")

    # পরবর্তী ব্যবহারের জন্য সারাংশ ফেরত দিন
    return summary
```

### ঝুঁকি মূল্যায়ন

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """ট্রেডিংয়ের ঝুঁকির মাত্রা মূল্যায়ন করুন"""
    summary = await account.account_summary()

    # ঝুঁকির উপাদানগুলো গণনা করুন
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # ঝুঁকির স্কোর
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # বর্তমান ক্ষতি পরীক্ষা করুন
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"ঝুঁকি মূল্যায়ন: {risk}")
    print(f"  লিভারেজ: 1:{leverage}")
    print(f"  ব্যালেন্স: ${balance:.2f}")
    print(f"  ইকুইটি: ${equity:.2f}")

    return risk
```

---

## 📚 আরও দেখুন

- [account_info_double](./account_info_double.md) — অ্যাকাউন্টের নির্দিষ্ট double type-এর property-এর মান পান (margin ইত্যাদি)
- [account_info_integer](./account_info_integer.md) — অ্যাকাউন্টের নির্দিষ্ট integer type-এর property-এর মান পান
- [account_info_string](./account_info_string.md) — অ্যাকাউন্টের নির্দিষ্ট string type-এর property-এর মান পান
