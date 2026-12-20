# খোলা পজিশনের মোট সংখ্যা পাওয়া

> **Request:** ট্রেডিং অ্যাকাউন্টে বর্তমানে খোলা পজিশনের মোট সংখ্যা পাওয়া।

**API সম্পর্কিত তথ্য:**

* **নিম্ন-স্তরের API:** `MT5Account.positions_total(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.TradeFunctions`
* **Proto ডেফিনিশন:** `PositionsTotal` (`mt5-term-api-trade-functions.proto`-এ সংজ্ঞায়িত)
* **এই মেথডের enum:** 0টি enum (শুধু সংখ্যা গণনা)

### RPC

* **সার্ভিস:** `mt5_term_api.TradeFunctions`
* **মেথড:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** পজিশনের বিস্তারিত ডেটা না নিয়েই খোলা পজিশনের মোট সংখ্যা পাওয়া।
* **কেন এটি প্রয়োজন।** খোলা পজিশন দ্রুত পরীক্ষা করার জন্য। Risk management এবং ট্রেডিং logic-এর জন্য উপযোগী।
* **কখন ব্যবহার করবেন।** যখন শুধু সংখ্যা প্রয়োজন, তখন এটি ব্যবহার করুন। পজিশনের সম্পূর্ণ তথ্যের জন্য `opened_orders()` ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

খোলা পজিশনের সংখ্যা পাওয়ার জন্য এটি ব্যবহার করুন:

* কোনো খোলা পজিশন রয়েছে কি না পরীক্ষা করা
* নতুন ট্রেড স্থাপন করার আগে পজিশনের সংখ্যা পর্যবেক্ষণ করা
* পজিশনের সীমা বাস্তবায়ন করা (একই সময়ে সর্বাধিক খোলা পজিশন)
* পজিশনের সম্পূর্ণ ডেটা লোড না করেই দ্রুত status পরীক্ষা করা
* কার্যকর - ন্যূনতম ডেটা স্থানান্তর

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [positions_total - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## মেথড সিগনেচার

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Request মেসেজ:**

```protobuf
message Empty {
  // কোনো প্যারামিটারের প্রয়োজন নেই
}
```

**Reply মেসেজ:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 ইনপুট

| প্যারামিটার | টাইপ | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**কোনো অতিরিক্ত প্যারামিটার নেই** - এই মেথডটি শুধু মোট সংখ্যা ফেরত দেয়।

**Deadline-এর অপশনসমূহ:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline সহ (সুপারিশকৃত)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. cancellation event সহ
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. deadline ছাড়া (কনফিগার করা থাকলে ডিফল্ট timeout ব্যবহার করে)
result = await account.positions_total()
```

---

## ⬆️ আউটপুট - `PositionsTotalData`

| ফিল্ড | টাইপ | Python টাইপ | বিবরণ |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int` | বর্তমানে খোলা পজিশনের মোট সংখ্যা |

**রিটার্ন ভ্যালু:** মেথডটি `PositionsTotalData` অবজেক্ট ফেরত দেয়, যার `total_positions` ফিল্ডটি attribute হিসেবে অ্যাক্সেস করা যায়।

**সংখ্যা অ্যাক্সেস করুন:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"খোলা পজিশন: {count}")
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **ডিফল্ট timeout:** `deadline` যদি `None` হয়, তাহলে মেথডটি অনির্দিষ্টকাল অপেক্ষা করবে (অথবা সার্ভারের timeout পর্যন্ত)।
* **Lightweight:** এই মেথডটি শুধু সংখ্যা ফেরত দেয় - পজিশনের সম্পূর্ণ তথ্য পেতে `opened_orders()` ব্যবহার করুন।
* **সংযোগ আবশ্যক:** এই মেথড ব্যবহার করার আগে অবশ্যই `connect_by_host_port()` অথবা `connect_by_server_name()` কল করতে হবে।
* **Real-time গণনা:** সংখ্যাটি কল করার সময়কার বর্তমান state প্রতিফলিত করে।
* **Thread safety:** সব async মেথড একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।
* **UUID handling:** টার্মিনাল instance-এর UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে সেটি জেনারেট করে। সরাসরি নিয়ন্ত্রণের জন্য (যেমন, স্ট্রিমিং পরিস্থিতিতে), constructor-এ `id_=uuid4()` পাস করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) খোলা পজিশনের মোট সংখ্যা পান

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # অ্যাকাউন্ট instance তৈরি করুন
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # প্রথমে সংযোগ স্থাপন করুন
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # deadline সেট করুন
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # পজিশনের মোট সংখ্যা পান
        data = await account.positions_total(deadline=deadline)

        print(f"খোলা পজিশনের মোট সংখ্যা: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) কোনো পজিশন খোলা রয়েছে কি না পরীক্ষা করুন

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    কোনো খোলা পজিশন রয়েছে কি না পরীক্ষা করুন।

    ফেরত দেয়:
        খোলা পজিশন থাকলে True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions}টি পজিশন খোলা রয়েছে")
    else:
        print("[OK] কোনো খোলা পজিশন নেই")

    return has_positions

# ব্যবহার:
if await has_open_positions(account):
    print("অ্যাকাউন্টে সক্রিয় পজিশন রয়েছে")
else:
    print("অ্যাকাউন্টে কোনো খোলা পজিশন নেই")
```

### 3) পজিশনের সীমা পরীক্ষাকারী

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    বর্তমান পজিশনের সংখ্যা সীমার নিচে রয়েছে কি না পরীক্ষা করুন।

    Args:
        account: MT5Account instance
        max_positions: অনুমোদিত খোলা পজিশনের সর্বাধিক সংখ্যা

    ফেরত দেয়:
        আরও পজিশন খোলা গেলে True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] পজিশনের সীমায় পৌঁছে গেছে: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] আরও {remaining}টি পজিশন খোলা যাবে")
    return True

# ব্যবহার:
if await check_position_limit(account, max_positions=5):
    # নতুন অর্ডার স্থাপন করুন
    pass
else:
    print("নতুন পজিশন খোলা যাবে না - সীমায় পৌঁছে গেছে")
```

### 4) পজিশনের সংখ্যা পর্যবেক্ষণ করুন

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    প্রতি N সেকেন্ডে পজিশনের সংখ্যা পর্যবেক্ষণ করুন।

    Args:
        account: MT5Account instance
        interval: সেকেন্ডে আপডেটের ব্যবধান
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] পজিশন খোলা হয়েছে: মোট {count}টি")
                else:
                    print(f"[-] পজিশন বন্ধ হয়েছে: মোট {count}টি")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] পজিশন: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await monitor_positions(account, interval=5.0)  # প্রতি 5 সেকেন্ডে আপডেট করুন
```

### 5) ট্রেডের আগে যাচাই

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    অ্যাকাউন্ট নতুন পজিশন গ্রহণ করতে পারবে কি না যাচাই করুন।

    Args:
        account: MT5Account instance
        max_positions: একই সময়ে অনুমোদিত পজিশনের সর্বাধিক সংখ্যা

    ফেরত দেয়:
        ট্রেডিং অনুমোদিত হলে True
    """
    # পজিশনের সংখ্যা পান
    data = await account.positions_total()
    count = data.total_positions

    # পজিশনের সীমা পরীক্ষা করুন
    if count >= max_positions:
        print(f"[ERROR] পজিশনের সীমা অতিক্রম করেছে: {count}/{max_positions}")
        return False

    print(f"[OK] বর্তমান পজিশন: {count}/{max_positions}")
    return True

# ব্যবহার:
if await validate_can_trade(account, max_positions=10):
    # অর্ডার স্থাপন করুন
    pass
else:
    print("ট্রেডিং ব্লক করা হয়েছে - অতিরিক্ত পজিশন রয়েছে")
```

### 6) পজিশন বন্ধ হওয়ার জন্য অপেক্ষা করুন

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    সব পজিশন বন্ধ না হওয়া পর্যন্ত অপেক্ষা করুন।

    Args:
        account: MT5Account instance
        timeout_seconds: অপেক্ষা করার সর্বাধিক সময়
        check_interval: কতক্ষণ পরপর পরীক্ষা করতে হবে

    Raises:
        TimeoutError: timeout-এর মধ্যে পজিশন বন্ধ না হলে
    """
    import time
    start_time = time.time()

    print("সব পজিশন বন্ধ হওয়ার জন্য অপেক্ষা করা হচ্ছে...")

    while True:
        # timeout পরীক্ষা করুন
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions}টি পজিশন এখনও খোলা রয়েছে {timeout_seconds} সেকেন্ড পরেও"
            )

        # পজিশনের সংখ্যা পান
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] সব পজিশন বন্ধ হয়েছে")
            return

        print(f"[INFO] অপেক্ষা করা হচ্ছে... {count}টি পজিশন এখনও খোলা রয়েছে")
        await asyncio.sleep(check_interval)

# ব্যবহার:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) পজিশনের সংখ্যার জন্য সতর্কতা ব্যবস্থা

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    পজিশনের সংখ্যা নির্ধারিত সীমায় পৌঁছালে সতর্ক করুন।

    Args:
        account: MT5Account instance
        warning_threshold: এই সংখ্যায় সতর্ক করুন
        critical_threshold: এই সংখ্যায় সংকটজনক অবস্থা
        interval: সেকেন্ডে পরীক্ষার ব্যবধান
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count}টি পজিশন - সীমায় পৌঁছে গেছে!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count}টি পজিশন - সীমার কাছাকাছি")
            else:
                print(f"[OK] {count}টি পজিশন")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) লক্ষ্যমাত্রার সঙ্গে পজিশনের সংখ্যার তুলনা করুন

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    বর্তমান পজিশনের সঙ্গে লক্ষ্যমাত্রার তুলনা করুন।

    Args:
        account: MT5Account instance
        target_positions: পজিশনের লক্ষ্যমাত্রা

    ফেরত দেয়:
        তুলনামূলক ডেটাসহ dictionary
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] ঠিক লক্ষ্যমাত্রায় রয়েছে: {current}টি পজিশন")
    elif difference > 0:
        print(f"[INFO] লক্ষ্যমাত্রার চেয়ে {abs(difference)}টি বেশি ({current}/{target_positions})")
    else:
        print(f"[INFO] লক্ষ্যমাত্রার চেয়ে {abs(difference)}টি কম ({current}/{target_positions})")

    return result

# ব্যবহার:
result = await compare_with_target(account, target_positions=5)
print(f"অবস্থা: {result['status']}")
```

---

## প্রচলিত Pattern

### দ্রুত পজিশন পরীক্ষা করা

```python
async def is_flat(account: MT5Account) -> bool:
    """অ্যাকাউন্টে কোনো খোলা পজিশন নেই কি না পরীক্ষা করুন"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### পজিশনের সীমা সুরক্ষা

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """আরও একটি পজিশন খোলা যাবে কি না পরীক্ষা করুন"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### ট্রেডিংয়ের আগে ঝুঁকি পরীক্ষা করা

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """ট্রেডিংয়ের আগে ব্যাপক ঝুঁকি পরীক্ষা করুন"""
    data = await account.positions_total()

    # একই সময়ে 10টির বেশি পজিশন নয়
    if data.total_positions >= 10:
        print("[ERROR] অতিরিক্ত খোলা পজিশন রয়েছে")
        return False

    print(f"[OK] ঝুঁকি পরীক্ষা সফল হয়েছে ({data.total_positions}টি পজিশন)")
    return True
```

---

## 📚 আরও দেখুন

* [opened_orders](./opened_orders.md) - সব খোলা অর্ডার ও পজিশনের সম্পূর্ণ তথ্য পান
* [opened_orders_tickets](./opened_orders_tickets.md) - শুধু Ticket ID পান (opened_orders-এর তুলনায় হালকা)
* [positions_history](./positions_history.md) - অতীতে বন্ধ হওয়া পজিশনের তথ্য পান
