# অ্যাকাউন্টের double-টাইপ প্রপার্টির মান সংগ্রহ

> **request:** প্রপার্টি আইডেন্টিফায়ার ব্যবহার করে **MT5** টার্মিনাল থেকে নির্দিষ্ট double টাইপের অ্যাকাউন্ট প্রপার্টি পাওয়া।

**API সম্পর্কিত তথ্য:**

- **নিম্ন-স্তরের API:** `MT5Account.account_info_double(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
- **gRPC সার্ভিস:** `mt5_term_api.AccountInformation`
- **Proto ডেফিনিশন:** `AccountInfoDouble` (`mt5-term-api-account-information.proto`-এ সংজ্ঞায়িত)

### RPC

- **সার্ভিস:** `mt5_term_api.AccountInformation`
- **মেথড:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
- **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

- **এটি কী।** ID ব্যবহার করে নির্দিষ্ট double টাইপের অ্যাকাউন্ট প্রপার্টি পাওয়া (ব্যালেন্স, ইকুইটি, মার্জিন ইত্যাদি)।
- **কেন এটি প্রয়োজন।** সব ডেটা সংগ্রহ না করেই পৃথক অ্যাকাউন্ট মেট্রিক পাওয়া যায়। নির্দিষ্ট তথ্য যাচাই করার জন্য উপযোগী।
- **কখন ব্যবহার করবেন।** একাধিক প্রপার্টির জন্য `account_summary()` ব্যবহার করুন। একটি নির্দিষ্ট প্রপার্টি পাওয়ার জন্য এই মেথড ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

অ্যাকাউন্টের নির্দিষ্ট সংখ্যাসূচক প্রপার্টি পাওয়ার জন্য এটি ব্যবহার করুন:

- ট্রেড করার আগে অ্যাকাউন্টের ব্যালেন্স পরীক্ষা করা
- মার্জিনের ব্যবহার এবং মার্জিন লেভেল পর্যবেক্ষণ করা
- ফ্রি মার্জিনের প্রাপ্যতা যাচাই করা
- ফ্লোটিং লাভ/ক্ষতি ট্র্যাক করা
- মার্জিন কল এবং স্টপ আউট লেভেল পর্যবেক্ষণ করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [account_info_double - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## মেথড সিগনেচার

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**request মেসেজ:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**reply মেসেজ:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 ইনপুট

| প্যারামিটার          | টাইপ                                   | বিবরণ                                                                  |
| -------------------- | -------------------------------------- | ---------------------------------------------------------------------- |
| `property_id`        | `AccountInfoDoublePropertyType` (enum) | কোন প্রপার্টি সংগ্রহ করতে হবে তা নির্ধারণকারী প্রপার্টি আইডেন্টিফায়ার |
| `deadline`           | `datetime` (ঐচ্ছিক)                    | gRPC কলের সময়সীমা (UTC datetime)                                      |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক)               | অপারেশন বাতিল করার জন্য ইভেন্ট                                         |

**Deadline-এর বিকল্পসমূহ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. deadline সহ (প্রস্তাবিত)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. cancellation event সহ
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)


# 3. deadline ছাড়া (কনফিগার করা থাকলে ডিফল্ট টাইমআউট ব্যবহার করে)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ আউটপুট

| ফিল্ড             | টাইপ     | Python টাইপ | বিবরণ                                    |
| ----------------- | -------- | ----------- | ---------------------------------------- |
| `requested_value` | `double` | `float`     | request করা অ্যাকাউন্ট প্রপার্টির মান |

**রিটার্ন ভ্যালু:** মেথডটি সরাসরি `float` ফেরত দেয় (`AccountInfoDoubleData.requested_value` থেকে নেওয়া হয়)।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **💡 নোট:** সহজে পড়ার সুবিধার্থে টেবিলগুলোতে constant-এর সংক্ষিপ্ত নাম দেখানো হয়েছে।
>
> Python কোডে আপনি পূর্ণ অথবা সংক্ষিপ্ত উভয় ফরম্যাটই ব্যবহার করতে পারেন:
>
> **পূর্ণ ফরম্যাট:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
>
> **সংক্ষিপ্ত ফরম্যাট:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Python protobuf-এ উভয় ফরম্যাটই বৈধ। সরলতার জন্য আমরা **সংক্ষিপ্ত ফরম্যাট** ব্যবহার করার পরামর্শ দিই।

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto`-এ সংজ্ঞায়িত।

| constant                  | মান | বিবরণ                                              |
| ---------------------------- | --- | -------------------------------------------------- |
| `ACCOUNT_BALANCE`            | 0   | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ব্যালেন্স          |
| `ACCOUNT_CREDIT`             | 1   | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ক্রেডিট            |
| `ACCOUNT_PROFIT`             | 2   | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের বর্তমান লাভ        |
| `ACCOUNT_EQUITY`             | 3   | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ইকুইটি             |
| `ACCOUNT_MARGIN`             | 4   | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ব্যবহৃত মার্জিন    |
| `ACCOUNT_MARGIN_FREE`        | 5   | ডিপোজিট কারেন্সিতে অ্যাকাউন্টের ফ্রি মার্জিন       |
| `ACCOUNT_MARGIN_LEVEL`       | 6   | শতাংশে অ্যাকাউন্টের মার্জিন লেভেল                  |
| `ACCOUNT_MARGIN_SO_CALL`     | 7   | মার্জিন কল লেভেল (% অথবা ডিপোজিট কারেন্সিতে)       |
| `ACCOUNT_MARGIN_SO_SO`       | 8   | মার্জিন স্টপ আউট লেভেল (% অথবা ডিপোজিট কারেন্সিতে) |
| `ACCOUNT_MARGIN_INITIAL`     | 9   | প্রাথমিক মার্জিন (পেন্ডিং অর্ডারের জন্য সংরক্ষিত)  |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10  | মেইনটেন্যান্স মার্জিন (সংরক্ষিত ন্যূনতম ইকুইটি)    |
| `ACCOUNT_ASSETS`             | 11  | অ্যাকাউন্টের বর্তমান সম্পদ                         |
| `ACCOUNT_LIABILITIES`        | 12  | অ্যাকাউন্টের বর্তমান দায়                          |
| `ACCOUNT_COMMISSION_BLOCKED` | 13  | বর্তমানে ব্লক করা কমিশনের পরিমাণ                   |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# সরাসরি constant অ্যাক্সেস করুন
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# অথবা সম্পূর্ণ enum নাম ব্যবহার করুন
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 নোট ও পরামর্শ

- **স্বয়ংক্রিয় পুনঃসংযোগ:** `MT5Account`-এর সব মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
- **ডিফল্ট টাইমআউট:** `deadline` যদি `None` হয়, তাহলে মেথডটি অনির্দিষ্টকাল অপেক্ষা করবে (অথবা সার্ভারের টাইমআউট পর্যন্ত)।
- **প্রপার্টির টাইপ:** অ্যাকাউন্টের সেটিংসের ওপর নির্ভর করে মার্জিন কল এবং স্টপ আউট লেভেল শতাংশে অথবা ডিপোজিট কারেন্সিতে প্রকাশ করা হতে পারে।
- **থ্রেড সেফটি:** সব async মেথড একাধিক asyncio টাস্ক থেকে সমসাময়িকভাবে নিরাপদে কল করা যায়।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) অ্যাকাউন্টের ব্যালেন্স পান

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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
        # deadline সেট করুন
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ব্যালেন্স পান
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"অ্যাকাউন্টের ব্যালেন্স: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) বর্তমান ইকুইটি পান

```python
async def get_equity(account: MT5Account) -> float:
    """অ্যাকাউন্টের বর্তমান ইকুইটি পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# ব্যবহার:
equity = await get_equity(account)
print(f"বর্তমান ইকুইটি: ${equity:.2f}")
```

### 3) ট্রেড করার আগে মার্জিন লেভেল পরীক্ষা করুন

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    মার্জিন লেভেল ন্যূনতম সীমার ওপরে রয়েছে কি না তা পরীক্ষা করুন।

    আর্গুমেন্ট:
        account: MT5Account ইনস্ট্যান্স
        min_level: ন্যূনতম প্রয়োজনীয় মার্জিন লেভেল (%)

    রিটার্ন:
        মার্জিন লেভেল পর্যাপ্ত হলে True

    exception:
        ValueError: মার্জিন লেভেল ন্যূনতম সীমার নিচে থাকলে
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"মার্জিন লেভেল: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"মার্জিন লেভেল {margin_level:.2f}% ন্যূনতম সীমা {min_level:.2f}%-এর নিচে রয়েছে"
        )

    return True

# ব্যবহার:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] ট্রেড করা নিরাপদ")
except ValueError as e:
    print(f"[ERROR] ট্রেড করা সম্ভব নয়: {e}")
```

### 4) ফ্রি মার্জিন পান

```python
async def get_free_margin(account: MT5Account) -> float:
    """উপলব্ধ ফ্রি মার্জিন পান"""
    # deadline নেই - ডিফল্ট টাইমআউট ব্যবহার করে
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# ব্যবহার:
free_margin = await get_free_margin(account)
print(f"ফ্রি মার্জিন: ${free_margin:.2f}")
```

### 5) ফ্লোটিং লাভ/ক্ষতি পর্যবেক্ষণ করুন

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """প্রতি N সেকেন্ডে ফ্লোটিং P/L পর্যবেক্ষণ করুন"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] ফ্লোটিং P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"error: {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await monitor_profit(account, interval=5.0)  # প্রতি 5 সেকেন্ডে আপডেট করুন
```

### 6) ধারাবাহিকভাবে একাধিক প্রপার্টি পরীক্ষা করুন

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """মার্জিন সম্পর্কিত বিস্তারিত তথ্য পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ব্যবহৃত মার্জিন পান
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # ফ্রি মার্জিন পান
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # মার্জিন লেভেল পান
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# ব্যবহার:
info = await get_margin_info(account)
print(f"মার্জিন সম্পর্কিত তথ্য:")
print(f"  ব্যবহৃত: ${info.used_margin:.2f}")
print(f"  ফ্রি: ${info.free_margin:.2f}")
print(f"  লেভেল: {info.margin_level:.2f}%")

# নোট: আরও ভালো পারফরম্যান্সের জন্য এর পরিবর্তে account_summary() ব্যবহার করুন
# যাতে একটি কলেই সব প্রপার্টি পাওয়া যায়
```

### 7) Cancellation event সহ

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """বাতিলকরণ সমর্থনসহ ব্যালেন্স পান"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("অপারেশন বাতিল করা হয়েছে")
        raise

# ব্যবহার:
cancel_event = asyncio.Event()

# অপারেশন শুরু করুন
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 সেকেন্ড পরে বাতিল করুন
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("ব্যবহারকারী বাতিল করেছেন")
```

---

## 🔧 প্রচলিত প্যাটার্নসমূহ

### নিরাপদ ট্রেডিংয়ের জন্য যাচাই

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    ট্রেড করার জন্য অ্যাকাউন্টে পর্যাপ্ত ফ্রি মার্জিন রয়েছে কি না তা পরীক্ষা করুন।

    আর্গুমেন্ট:
        account: MT5Account ইনস্ট্যান্স
        required_margin: ট্রেডের জন্য প্রয়োজনীয় মার্জিন

    রিটার্ন:
        পর্যাপ্ত মার্জিন উপলব্ধ থাকলে True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] অপর্যাপ্ত মার্জিন: প্রয়োজন ${required_margin:.2f}, উপলব্ধ ${free_margin:.2f}")
        return False

    print(f"[OK] পর্যাপ্ত মার্জিন: ${free_margin:.2f} উপলব্ধ")
    return True
```

### মার্জিন লেভেলের সতর্কীকরণ ব্যবস্থা

```python
async def check_margin_warning(account: MT5Account):
    """মার্জিন লেভেল পরীক্ষা করুন এবং খুব কম হলে সতর্ক করুন"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] মার্জিন লেভেল {level:.2f}% - স্টপ আউট আসন্ন!")
    elif level < 200:
        print(f"[WARNING] মার্জিন লেভেল {level:.2f}% - মার্জিন কলের ঝুঁকিপূর্ণ সীমা")
    elif level < 500:
        print(f"[CAUTION] মার্জিন লেভেল {level:.2f}% - নিবিড়ভাবে পর্যবেক্ষণ করুন")
    else:
        print(f"[OK] মার্জিন লেভেল {level:.2f}%")
```

### অ্যাকাউন্টের সামগ্রিক অবস্থা যাচাই

```python
async def check_account_health(account: MT5Account):
    """অ্যাকাউন্টের সামগ্রিক অবস্থা বিস্তারিতভাবে যাচাই করুন"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # সব গুরুত্বপূর্ণ মেট্রিক পান
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"অ্যাকাউন্টের সামগ্রিক অবস্থার রিপোর্ট:")
    print(f"  ব্যালেন্স: ${balance:.2f}")
    print(f"  ইকুইটি: ${equity:.2f}")
    print(f"  ফ্লোটিং P/L: ${profit:+.2f}")
    print(f"  মার্জিন লেভেল: {margin_level:.2f}%")

    # অ্যাকাউন্টের অবস্থা মূল্যায়ন
    if margin_level > 500 and equity >= balance:
        print("  স্ট্যাটাস: [HEALTHY]")
    elif margin_level > 200:
        print("  স্ট্যাটাস: [MODERATE]")
    else:
        print("  স্ট্যাটাস: [RISKY]")
```

---

## 📚 আরও দেখুন

- [account_summary](./account_summary.md) — একটি কলেই অ্যাকাউন্টের সব প্রপার্টি পান (প্রস্তাবিত)
- [account_info_integer](./account_info_integer.md) — অ্যাকাউন্টের নির্দিষ্ট integer টাইপের প্রপার্টি পান
- [account_info_string](./account_info_string.md) — অ্যাকাউন্টের নির্দিষ্ট string টাইপের প্রপার্টি পান
