# ဖွင့်ထားတဲ့ position စုစုပေါင်း အရေအတွက် ယူခြင်း

> **တောင်းဆိုမှု:** အရောင်းအဝယ် အကောင့် မှာ လက်ရှိ ဖွင့်ထားတဲ့ position စုစုပေါင်း အရေအတွက်။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.positions_total(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **proto သတ်မှတ်ချက်:** `PositionsTotal` (`mt5-term-api-trade-functions.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 0 ခု (အရေအတွက် ပဲ)

### RPC

* **service:** `mt5_term_api.TradeFunctions`
* **မက်သဒ်:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** position အသေးစိတ် မယူဘဲ ဖွင့်ထားတဲ့ position စုစုပေါင်း အရေအတွက် ယူတယ်။
* **ဘာလို့ လိုသလဲ.** ဖွင့်ထားတဲ့ position ကို အမြန် စစ်ဖို့။ အန္တရာယ် စီမံမှု နဲ့ အရောင်းအဝယ် ဆုံးဖြတ်ပုံ အတွက် အသုံးဝင်တယ်။
* **ဘယ်အချိန် သုံးမလဲ.** အရေအတွက် ပဲ လိုတဲ့အခါ ဒါကို သုံးပါ။ position အသေးစိတ် အပြည့် လိုရင် `opened_orders()` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

ဖွင့်ထားတဲ့ position အရေအတွက် ရိုးရိုး ယူဖို့ သုံးပါ:

* ဖွင့်ထားတဲ့ position ရှိမရှိ စစ်
* order အသစ် မတင်ခင် position အရေအတွက် စောင့်ကြည့်
* position အရေအတွက် ကန့်သတ်ချက် ထား (တစ်ပြိုင်တည်း ဖွင့်နိုင်တဲ့ အများဆုံး)
* position ဒေတာ အပြည့် မတင်ဘဲ အခြေအနေ အမြန် စစ်
* ထိရောက်တယ် — ဒေတာ အနည်းငယ် ပဲ ရွှေ့တယ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [positions_total - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message Empty {
  // No parameters needed
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**ထပ်တိုး ပါရာမီတာ မလိုပါ** — ဒီ မက်သဒ် က စုစုပေါင်း အရေအတွက် ပဲ ပြန်တယ်။

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline ပါ (အကြံပြု)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. ပယ်ဖျက် event ပါ
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. deadline မပါ (သတ်မှတ် ထားရင် မူလ timeout သုံးတယ်)
result = await account.positions_total()
```

---

## ⬆️ ရလဒ် - `PositionsTotalData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int` | လက်ရှိ ဖွင့်ထားတဲ့ position စုစုပေါင်း အရေအတွက် |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `total_positions` အကွက် ကို attribute အနေနဲ့ ဖတ်လို့ရတဲ့ `PositionsTotalData` object ပြန်တယ်။

**အရေအတွက် ဖတ်ပုံ:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"ဖွင့်ထားတဲ့ position: {count}")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **ပေါ့တယ်:** ဒီ မက်သဒ် က အရေအတွက် ပဲ ပြန်တယ် — position အသေးစိတ် အပြည့် လိုရင် `opened_orders()` သုံးပါ။
* **ချိတ်ဆက်မှု လိုတယ်:** ဒီ မက်သဒ် မသုံးခင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **ချက်ချင်း ရောက်လာတဲ့ အရေအတွက်:** ခေါ်တဲ့ အချိန် က လက်ရှိ အခြေအနေ ကို ပြတယ်။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်:** async မက်သဒ် အားလုံး ကို asyncio task အများအပြား က တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်။
* **UUID ကိုင်တွယ်ပုံ:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိ ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခြေအနေ) constructor ကို `id_=uuid4()` ပေးပါ။

---

## 🔗 ဥပမာ

### 1) ဖွင့်ထားတဲ့ position စုစုပေါင်း ယူခြင်း

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # အကောင့် instance ဆောက်
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # အရင် ချိတ်ဆက်
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # deadline သတ်မှတ်
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # position စုစုပေါင်း ယူ
        data = await account.positions_total(deadline=deadline)

        print(f"စုစုပေါင်း ဖွင့်ထားတဲ့ position: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ဖွင့်ထားတဲ့ position ရှိမရှိ စစ်ခြင်း

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    ဖွင့်ထားတဲ့ position ရှိမရှိ စစ်တယ်။

    Returns:
        ဖွင့်ထားတဲ့ position ရှိရင် True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position ဖွင့်ထားတယ်")
    else:
        print("[OK] ဖွင့်ထားတဲ့ position မရှိဘူး")

    return has_positions

# သုံးပုံ:
if await has_open_positions(account):
    print("အကောင့် မှာ ဖွင့်ထားတဲ့ position ရှိတယ်")
else:
    print("အကောင့် ဗလာ ဖြစ်နေတယ်")
```

### 3) position ကန့်သတ်ချက် စစ်ခြင်း

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    လက်ရှိ position အရေအတွက် ကန့်သတ်ချက် အောက် မှာ ရှိမရှိ စစ်တယ်။

    Args:
        account: MT5Account instance
        max_positions: ဖွင့်ခွင့်ရှိတဲ့ position အများဆုံး

    Returns:
        position ထပ်ဖွင့်လို့ရရင် True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] position ကန့်သတ်ချက် ရောက်ပြီး: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] ထပ်ဖွင့်လို့ရသေးတယ် {remaining} position")
    return True

# သုံးပုံ:
if await check_position_limit(account, max_positions=5):
    # order အသစ် တင်
    pass
else:
    print("position အသစ် မဖွင့်နိုင်ဘူး - ကန့်သတ်ချက် ရောက်ပြီး")
```

### 4) position အရေအတွက် စောင့်ကြည့်ခြင်း

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    position အရေအတွက် ကို N စက္ကန့် တိုင်း စောင့်ကြည့်တယ်။

    Args:
        account: MT5Account instance
        interval: update ကြားကာလ စက္ကန့်
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] position ဖွင့်ပြီး: {count} စုစုပေါင်း")
                else:
                    print(f"[-] position ပိတ်ပြီးပြီ: {count} စုစုပေါင်း")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positions: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await monitor_positions(account, interval=5.0)  # ၅ စက္ကန့် ခြား ပြီး အပ်ဒိတ်
```

### 5) အရောင်းအဝယ် မလုပ်ခင် စစ်ခြင်း

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    အကောင့် က position အသစ် လက်ခံနိုင်မလဲ စစ်တယ်။

    Args:
        account: MT5Account instance
        max_positions: တစ်ပြိုင်နက် ခွင့်ပြုတဲ့ position အများဆုံး

    Returns:
        အရောင်းအဝယ် လုပ်ခွင့် ရှိရင် True
    """
    # position အရေအတွက် ယူ
    data = await account.positions_total()
    count = data.total_positions

    # position ကန့်သတ် စစ်
    if count >= max_positions:
        print(f"[ERROR] position ကန့်သတ်ချက် ကျော်ပြီး: {count}/{max_positions}")
        return False

    print(f"[OK] လက်ရှိ position: {count}/{max_positions}")
    return True

# သုံးပုံ:
if await validate_can_trade(account, max_positions=10):
    # order တင်
    pass
else:
    print("အရောင်းအဝယ် ပိတ်ထားတယ် - position အရမ်းများတယ်")
```

### 6) position အားလုံး ပိတ်တဲ့အထိ စောင့်ခြင်း

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    position အားလုံး ပိတ်သည် အထိ စောင့်တယ်။

    Args:
        account: MT5Account instance
        timeout_seconds: စောင့်မယ့် အချိန် အများဆုံး
        check_interval: ဘယ်လောက်ကြာတိုင်း စစ်မလဲ

    Raises:
        TimeoutError: timeout အတွင်း position မပိတ်ရင်
    """
    import time
    start_time = time.time()

    print("position အားလုံး ပိတ်သည် အထိ စောင့်နေတယ်...")

    while True:
        # timeout စစ်
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"timeout: စက္ကန့် {timeout_seconds} ကြာတဲ့အထိ position {data.total_positions} ခု ဖွင့်ထားဆဲ"
            )

        # position အရေအတွက် ယူ
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] position အားလုံး ပိတ်ပြီးပြီ")
            return

        print(f"[INFO] စောင့်နေတယ်... {count} position ဖွင့်ထားဆဲ")
        await asyncio.sleep(check_interval)

# သုံးပုံ:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) position အရေအတွက် သတိပေး စနစ်

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    position အရေအတွက် သတ်မှတ်ချက် ရောက်ရင် သတိပေးတယ်။

    Args:
        account: MT5Account instance
        warning_threshold: ဒီ အရေအတွက် မှာ သတိပေး
        critical_threshold: ဒီ အရေအတွက် မှာ အရေးကြီး
        interval: စစ်တဲ့ ကြားကာလ စက္ကန့်
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} position - ကန့်သတ်ချက် ရောက်ပြီး!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} position - ကန့်သတ်ချက် နီးလာပြီ")
            else:
                print(f"[OK] {count} position")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) ရည်မှန်း အရေအတွက် နဲ့ နှိုင်းခြင်း

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    လက်ရှိ position ကို ပစ်မှတ် နဲ့ နှိုင်းတယ်။

    Args:
        account: MT5Account instance
        target_positions: position ပစ်မှတ် အရေအတွက်

    Returns:
        နှိုင်းယှဉ်ချက် ပါတဲ့ dictionary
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
        print(f"[OK] ပစ်မှတ် အတိုင်း အတိအကျ: {current} position")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} ပစ်မှတ်ထက် များတယ် ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} ပစ်မှတ်ထက် နည်းတယ် ({current}/{target_positions})")

    return result

# သုံးပုံ:
result = await compare_with_target(account, target_positions=5)
print(f"အခြေအနေ: {result['status']}")
```

---

## အသုံးများတဲ့ ပုံစံ

### position အမြန် စစ်ချက်

```python
async def is_flat(account: MT5Account) -> bool:
    """အကောင့် မှာ ဖွင့်ထားတဲ့ position မရှိဘူး လား စစ်တယ်။"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### position ကန့်သတ်ချက် ကာကွယ်ချက်

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """position ထပ်ဖွင့်လို့ ရမရ စစ်တယ်။"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### အရောင်းအဝယ် မလုပ်ခင် အန္တရာယ် စစ်ချက်

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """အရောင်းအဝယ် မလုပ်ခင် risk ကို စုံစမ်း စစ်တယ်။"""
    data = await account.positions_total()

    # တစ်ပြိုင်တည်း position 10 ထက် မပိုရ
    if data.total_positions >= 10:
        print("[ERROR] ဖွင့်ထားတဲ့ position အရမ်းများတယ်")
        return False

    print(f"[OK] risk စစ်ဆေးမှု အောင်တယ် ({data.total_positions} position)")
    return True
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [opened_orders](./opened_orders.md) - ဖွင့်ထားတဲ့ order နဲ့ position အသေးစိတ် အပြည့် ယူခြင်း
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID ပဲ ယူခြင်း (`opened_orders` ထက် ပေါ့တယ်)
* [positions_history](./positions_history.md) - ပိတ်ပြီးသား position မှတ်တမ်း ယူခြင်း
