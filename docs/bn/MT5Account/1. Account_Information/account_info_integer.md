# অ্যাকাউন্টের integer property-এর মান সংগ্রহ

> **Request:** property identifier ব্যবহার করে **MT5** terminal থেকে নির্দিষ্ট integer type-এর account property-এর মান সংগ্রহ।

**API সম্পর্কিত তথ্য:**

* **low-level API:** `MT5Account.account_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto সংজ্ঞা:** `AccountInfoInteger` (`mt5-term-api-account-information.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **জেনারেট করা low-level client:** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** ID ব্যবহার করে নির্দিষ্ট integer type-এর account property-এর মান নেওয়া (login, leverage, trade mode ইত্যাদি)।
* **কেন এটি প্রয়োজন।** সব data সংগ্রহ না করেই অ্যাকাউন্টের পৃথক setting পাওয়া যায়। Configuration যাচাই করার জন্য উপযোগী।
* **কখন ব্যবহার করবেন।** একাধিক property-এর জন্য `account_summary()` ব্যবহার করুন। একটি নির্দিষ্ট property-এর মান পেতে এই method ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

অ্যাকাউন্টের নির্দিষ্ট integer property-এর মান পেতে এটি ব্যবহার করুন:

* অ্যাকাউন্টের লগইন নম্বর পাওয়া
* অ্যাকাউন্টের লিভারেজ পরীক্ষা করা
* ট্রেডিংয়ের অনুমতি যাচাই করা (ট্রেডিং অনুমোদিত কি না, Expert Advisor অনুমোদিত কি না)
* অ্যাকাউন্টের ট্রেড মোড পরীক্ষা করা (demo/real/contest)
* পেন্ডিং অর্ডারের সর্বোচ্চ সীমা পাওয়া
* মার্জিন গণনার মোড যাচাই করা
* FIFO close এবং hedging সেটিংস পরীক্ষা করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [account_info_integer - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Method signature

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Request message:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Reply message:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | কোন property সংগ্রহ করতে হবে তা নির্ধারণকারী property identifier |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**Deadline-এর বিকল্পসমূহ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. deadline সহ (প্রস্তাবিত)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. cancellation event সহ
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)


# 3. deadline ছাড়া (কনফিগার করা থাকলে ডিফল্ট timeout ব্যবহার করে)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int` | request-এ নির্দিষ্ট করা account property-এর মান |

**Return value:** method সরাসরি `int` ফেরত দেয় (`AccountInfoIntegerData.requested_value` থেকে নেওয়া হয়)।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **নোট:** সহজে পড়ার সুবিধার্থে টেবিলগুলোতে constant-এর সংক্ষিপ্ত নাম দেখানো হয়েছে।
> Python কোডে আপনি পূর্ণ অথবা সংক্ষিপ্ত উভয় ফরম্যাটই ব্যবহার করতে পারেন:
>
> **পূর্ণ ফরম্যাট:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **সংক্ষিপ্ত ফরম্যাট:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Python protobuf-এ উভয় ফরম্যাটই বৈধ। সরলতার জন্য আমরা **সংক্ষিপ্ত ফরম্যাট** ব্যবহার করার পরামর্শ দিই।

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | অ্যাকাউন্ট নম্বর |
| `ACCOUNT_TRADE_MODE` | 1 | অ্যাকাউন্টের ট্রেড মোড (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | অ্যাকাউন্টের লিভারেজ |
| `ACCOUNT_LIMIT_ORDERS` | 3 | সক্রিয় পেন্ডিং অর্ডারের সর্বোচ্চ অনুমোদিত সংখ্যা |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | ন্যূনতম অনুমোদিত মার্জিন নির্ধারণের মোড |
| `ACCOUNT_TRADE_ALLOWED` | 5 | বর্তমান অ্যাকাউন্টে ট্রেডিংয়ের অনুমতি |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor-এর ট্রেডিংয়ের অনুমতি |
| `ACCOUNT_MARGIN_MODE` | 7 | মার্জিন গণনার মোড |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | অ্যাকাউন্টের কারেন্সির জন্য দশমিক বিন্দুর পরের অঙ্কের সংখ্যা |
| `ACCOUNT_FIFO_CLOSE` | 9 | পজিশন শুধুমাত্র FIFO নিয়ম অনুযায়ী বন্ধ করা যাবে কি না তা নির্দেশকারী flag |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging অনুমোদিত |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# সরাসরি constant অ্যাক্সেস করুন
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# অথবা সম্পূর্ণ enum নাম ব্যবহার করুন
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** `MT5Account`-এর সব method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **ডিফল্ট timeout:** `deadline` যদি `None` হয়, তাহলে method অনির্দিষ্টকাল অপেক্ষা করবে (অথবা server timeout পর্যন্ত)।
* **account_summary-কে অগ্রাধিকার দিন:** একাধিক property-এর জন্য `account_summary()` ব্যবহার করুন, যাতে server-এ একাধিকবার request পাঠানো এবং response পাওয়ার প্রয়োজন না হয়।
* **সংযোগ আবশ্যক:** এই method ব্যবহার করার আগে আপনাকে `connect_by_host_port()` অথবা `connect_by_server_name()` কল করতে হবে।
* **Boolean মান:** `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED`-এর মতো property-গুলো 1 (true) অথবা 0 (false) ফেরত দেয়।
* **Thread safety:** সব async method একাধিক asyncio task থেকে সমসাময়িকভাবে নিরাপদে কল করা যায়।
* **UUID handling:** টার্মিনাল ইনস্ট্যান্সের UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে এটি তৈরি করে।  
  সুস্পষ্ট নিয়ন্ত্রণের জন্য (যেমন স্ট্রিমিংয়ের ক্ষেত্রে), constructor-এ `id_=uuid4()` প্রদান করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) অ্যাকাউন্টের লিভারেজ পান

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
        # deadline নির্ধারণ করুন
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # লিভারেজ পান
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"অ্যাকাউন্টের লিভারেজ: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) অ্যাকাউন্টের লগইন নম্বর পান

```python
async def get_account_login(account: MT5Account) -> int:
    """অ্যাকাউন্টের লগইন নম্বর পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# ব্যবহার:
login = await get_account_login(account)
print(f"অ্যাকাউন্টের লগইন: {login}")
```

### 3) ট্রেডিং অনুমোদিত কি না পরীক্ষা করুন

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    এই অ্যাকাউন্টে ট্রেডিং অনুমোদিত কি না পরীক্ষা করুন।

    রিটার্ন:
        ট্রেডিং অনুমোদিত হলে True, অন্যথায় False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (true) অথবা 0 (false) ফেরত দেয়
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] ট্রেডিং অনুমোদিত")
    else:
        print("[ERROR] ট্রেডিং নিষ্ক্রিয়")

    return is_allowed

# ব্যবহার:
if await is_trading_allowed(account):
    # অর্ডার স্থাপন করুন
    pass
else:
    print("এই অ্যাকাউন্টে ট্রেড করা সম্ভব নয়")
```

### 4) Expert Advisor-এর অনুমতি পরীক্ষা করুন

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Expert Advisor-গুলোর ট্রেডিংয়ের অনুমতি রয়েছে কি না পরীক্ষা করুন"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# ব্যবহার:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor-গুলো ট্রেড করতে পারে")
else:
    print("[ERROR] Expert Advisor-গুলো নিষ্ক্রিয়")
```

### 5) পেন্ডিং অর্ডারের সর্বোচ্চ সীমা পান

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """পেন্ডিং অর্ডারের সর্বোচ্চ অনুমোদিত সংখ্যা পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# ব্যবহার:
max_orders = await get_max_pending_orders(account)
print(f"পেন্ডিং অর্ডারের সর্বোচ্চ সংখ্যা: {max_orders}")

if max_orders == 0:
    print("[WARNING] পেন্ডিং অর্ডারের কোনো সীমা নেই (অথবা সীমাহীন)")
```

### 6) অ্যাকাউন্টের type পরীক্ষা করুন (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    অ্যাকাউন্টের ট্রেড মোড পান।

    রিটার্ন:
        "DEMO", "CONTEST", অথবা "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # সহজে পড়ার উপযোগী নামের সঙ্গে ম্যাপ করুন
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"অ্যাকাউন্টের type: {mode_name}")

    return mode_name

# ব্যবহার:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] ডেমো অ্যাকাউন্টে চলছে")
elif account_type == "REAL":
    print("[CRITICAL] রিয়েল অ্যাকাউন্টে চলছে - সতর্ক থাকুন!")
```

### 7) Hedging সেটিংস পরীক্ষা করুন

```python
async def check_hedging_settings(account: MT5Account):
    """Hedging এবং FIFO close সক্রিয় কি না পরীক্ষা করুন"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hedging অনুমোদিত কি না পরীক্ষা করুন
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO close নিয়ম পরীক্ষা করুন
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging সেটিংস:")
    print(f"  Hedging অনুমোদিত: {'Yes' if hedge_allowed else 'No'}")
    print(f"  FIFO close: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# ব্যবহার:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] একই সিম্বলে বিপরীতমুখী পজিশন খোলা সম্ভব")
else:
    print("[INFO] Hedging সম্ভব নয় - শুধুমাত্র netting মোড")
```

---

## প্রচলিত প্যাটার্নসমূহ

### ট্রেডিংয়ের আগে যাচাই

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    অ্যাকাউন্টটি ট্রেডিংয়ের জন্য প্রস্তুত কি না যাচাই করুন।

    রিটার্ন:
        অ্যাকাউন্ট ট্রেডিংয়ের জন্য প্রস্তুত থাকলে True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ট্রেডিং অনুমোদিত কি না পরীক্ষা করুন
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] এই অ্যাকাউন্টে ট্রেডিং নিষ্ক্রিয়")
        return False

    # লিভারেজ গ্রহণযোগ্য কি না পরীক্ষা করুন
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] অবৈধ লিভারেজ সেটিং")
        return False

    print(f"[OK] অ্যাকাউন্ট ট্রেডিংয়ের জন্য প্রস্তুত (লিভারেজ: 1:{leverage})")
    return True
```

### অ্যাকাউন্টের type যাচাই

```python
async def require_demo_account(account: MT5Account):
    """ডেমো অ্যাকাউন্টে চলছে কি না নিশ্চিত করুন (নিরাপত্তা যাচাই)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] এই স্ক্রিপ্টের জন্য DEMO অ্যাকাউন্ট আবশ্যক! বর্তমান মোড: {trade_mode}"
        )

    print("[OK] নিশ্চিত করা হয়েছে: DEMO অ্যাকাউন্টে চলছে")
```

---

## 📚 আরও দেখুন

* [account_summary](./account_summary.md) - একটি call-এই অ্যাকাউন্টের সব property পান (প্রস্তাবিত)
* [account_info_double](./account_info_double.md) - অ্যাকাউন্টের নির্দিষ্ট double type-এর property-এর মান পান
* [account_info_string](./account_info_string.md) - অ্যাকাউন্টের নির্দিষ্ট string type-এর property-এর মান পান
