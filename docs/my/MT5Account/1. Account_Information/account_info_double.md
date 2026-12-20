# အကောင့် double အချက် ယူခြင်း

> **တောင်းဆိုမှု:** property မှတ်ပုံ နဲ့ **MT5** terminal ကနေ double အမျိုးအစား အကောင့် အချက် တစ်ခု။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.account_info_double(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **proto သတ်မှတ်ချက်:** `AccountInfoDouble` (`mt5-term-api-account-information.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountInformation`
* **မက်သဒ်:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ID နဲ့ double အမျိုးအစား အကောင့် အချက် တစ်ခု ယူတယ် (balance၊ equity၊ margin စသဖြင့်)။
* **ဘာလို့ လိုသလဲ.** ဒေတာ အားလုံး မဆွဲဘဲ အကောင့် ကိန်းဂဏန်း တစ်ခုချင်း ယူတယ်။ တိတိကျကျ စစ်ဖို့ အသုံးဝင်တယ်။
* **ဘယ်အချိန် သုံးမလဲ.** အချက် အများအပြား အတွက် `account_summary()` သုံးပါ။ အချက် တစ်ခု မေးဖို့ ဒီ မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

ကိန်းဂဏန်း အကောင့် အချက် တစ်ခု မေးဖို့ သုံးပါ:

* အရောင်းအဝယ် မလုပ်ခင် အကောင့် balance စစ်
* margin သုံးနှုန်း နဲ့ margin အဆင့် စောင့်ကြည့်
* လွတ်နေတဲ့ margin ရှိမရှိ စစ်
* floating အမြတ်/အရှုံး လိုက်ကြည့်
* margin call နဲ့ stop out အဆင့် စောင့်ကြည့်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [account_info_double - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**တောင်းဆိုမှု စာ:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | ယူမယ့် property ကို သတ်မှတ်တဲ့ မှတ်ပုံ |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# deadline နဲ့ (အကြံပြု)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# ပယ်ဖျက် event နဲ့
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# နောက်မှ: cancel_event.set()

# deadline မပါ (သတ်မှတ်ထားရင် ပုံသေ timeout သုံး)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double` | `float` | တောင်းထားတဲ့ အကောင့် property ရဲ့ တန်ဖိုး |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `float` ကို တိုက်ရိုက် ပြန်တယ် (`AccountInfoDoubleData.requested_value` ကနေ ထုတ်ထား)။

---

## 🧱 ဆက်စပ် enum (proto က)

> **💡 မှတ်ချက်:** ဇယား တွေ က ဖတ်ရလွယ်အောင် ကိန်းသေ အမည် အတို ပြထားတယ်။
> Python ကုဒ် မှာ ပုံစံ အပြည့် သို့မဟုတ် အတို နှစ်မျိုးလုံး သုံးလို့ရတယ်:
>
> **ပုံစံ အပြည့်:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **ပုံစံ အတို:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Python protobuf မှာ နှစ်မျိုးလုံး ရတယ်။ ရိုးရှင်းအောင် **ပုံစံ အတို** ကို အကြံပြုတယ်။

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | အပ်ငွေ ငွေကြေး နဲ့ အကောင့် balance |
| `ACCOUNT_CREDIT` | 1 | အပ်ငွေ ငွေကြေး နဲ့ အကောင့် credit |
| `ACCOUNT_PROFIT` | 2 | အပ်ငွေ ငွေကြေး နဲ့ အကောင့် ရဲ့ လက်ရှိ အမြတ် |
| `ACCOUNT_EQUITY` | 3 | အပ်ငွေ ငွေကြေး နဲ့ အကောင့် equity |
| `ACCOUNT_MARGIN` | 4 | အပ်ငွေ ငွေကြေး နဲ့ သုံးနေတဲ့ အကောင့် margin |
| `ACCOUNT_MARGIN_FREE` | 5 | အပ်ငွေ ငွေကြေး နဲ့ လွတ်နေတဲ့ margin |
| `ACCOUNT_MARGIN_LEVEL` | 6 | ရာခိုင်နှုန်း နဲ့ အကောင့် margin အဆင့် |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | margin call အဆင့် (% သို့မဟုတ် အပ်ငွေ ငွေကြေး) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | margin stop out အဆင့် (% သို့မဟုတ် အပ်ငွေ ငွေကြေး) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | အစ margin (စောင့်နေတဲ့ order အတွက် ချန်ထား) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | ထိန်းသိမ်း margin (ချန်ထားတဲ့ equity အနည်းဆုံး) |
| `ACCOUNT_ASSETS` | 11 | အကောင့် ရဲ့ လက်ရှိ ပိုင်ဆိုင်မှု |
| `ACCOUNT_LIABILITIES` | 12 | အကောင့် ပေါ်က လက်ရှိ ပေးရန် |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | လက်ရှိ ပိတ်ထားတဲ့ ကော်မရှင် ပမာဏ |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# ကိန်းသေ ကို တိုက်ရိုက် သုံး
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# ဒါမှမဟုတ် enum အမည် အပြည့် သုံး
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **property အမျိုးအစား:** margin call နဲ့ stop out အဆင့် က အကောင့် အပြင်အဆင် အလိုက် ရာခိုင်နှုန်း သို့မဟုတ် အပ်ငွေ ငွေကြေး ဖြစ်နိုင်တယ်။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရ:** async မက်သဒ် အားလုံး ကို asyncio task အများအပြား ကနေ တစ်ပြိုင်တည်း ခေါ်လို့ အန္တရာယ်ကင်းတယ်။

---

## 🔗 ဥပမာ

### 1) အကောင့် balance ယူခြင်း

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # အကောင့် instance ဆောက်
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # အရင် ချိတ်
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline သတ်မှတ်
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # balance ယူ
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"အကောင့် balance: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) လက်ရှိ equity ယူခြင်း

```python
async def get_equity(account: MT5Account) -> float:
    """လက်ရှိ အကောင့် equity ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# သုံးပုံ:
equity = await get_equity(account)
print(f"လက်ရှိ equity: ${equity:.2f}")
```

### 3) အရောင်းအဝယ် မလုပ်ခင် margin အဆင့် စစ်ခြင်း

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    margin အဆင့် က အနည်းဆုံး သတ်မှတ်ချက် ထက် များမများ စစ်တယ်။

    Args:
        account: MT5Account instance
        min_level: လိုအပ်တဲ့ margin အဆင့် အနည်းဆုံး (%)

    Returns:
        margin အဆင့် လုံလောက်ရင် True

    Raises:
        ValueError: margin အဆင့် အနည်းဆုံး အောက် ရောက်ရင်
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"margin အဆင့်: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"margin အဆင့် {margin_level:.2f}% က အနည်းဆုံး {min_level:.2f}% အောက်"
        )

    return True

# သုံးပုံ:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] အရောင်းအဝယ် ဘေးကင်းတယ်")
except ValueError as e:
    print(f"[ERROR] အရောင်းအဝယ် မလုပ်နိုင်ဘူး: {e}")
```

### 4) လွတ်နေတဲ့ margin ယူခြင်း

```python
async def get_free_margin(account: MT5Account) -> float:
    """ရနိုင်တဲ့ လွတ် margin ယူတယ်။"""
    # deadline မပါ - ပုံသေ timeout သုံး
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# သုံးပုံ:
free_margin = await get_free_margin(account)
print(f"လွတ် margin: ${free_margin:.2f}")
```

### 5) floating အမြတ်/အရှုံး စောင့်ကြည့်ခြင်း

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """ရေပေါ် အမြတ်/အရှုံး ကို N စက္ကန့် တိုင်း စောင့်ကြည့်တယ်။"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] ရေပေါ် အမြတ်/အရှုံး: {sign}${profit:.2f}")

        except Exception as e:
            print(f"အမှား: {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await monitor_profit(account, interval=5.0)  # 5 စက္ကန့် တစ်ခါ အပ်ဒိတ်
```

### 6) အချက် အများ ကို အစဉ်လိုက် စစ်ခြင်း

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """margin အချက်အလက် အပြည့် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # သုံးထားတဲ့ margin ယူ
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # လွတ်နေတဲ့ margin ယူ
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # margin အဆင့် ယူ
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# သုံးပုံ:
info = await get_margin_info(account)
print(f"margin အချက်အလက်:")
print(f"  သုံးပြီး: ${info.used_margin:.2f}")
print(f"  လွတ်: ${info.free_margin:.2f}")
print(f"  အဆင့်: {info.margin_level:.2f}%")

# မှတ်ချက်: ပို မြန်အောင် account_summary() သုံး
# property အားလုံး ကို တစ်ခါတည်း ခေါ်ပြီး ယူ
```

### 7) ပယ်ဖျက် event နဲ့

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """ပယ်ဖျက်လို့ ရအောင် balance ယူတယ်။"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("လုပ်ဆောင်ချက် ပယ်ဖျက်ပြီး")
        raise

# သုံးပုံ:
cancel_event = asyncio.Event()

# လုပ်ငန်း စ
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 စက္ကန့် ကြာမှ ပယ်ဖျက်
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("အသုံးပြုသူ ပယ်ဖျက်လိုက်တယ်")
```

---

## 🔧 အသုံးများတဲ့ ပုံစံ

### အရောင်းအဝယ် လုပ်လို့ရမရ စစ်ချက်

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    အကောင့် မှာ အရောင်းအဝယ် လုပ်ဖို့ လွတ် margin လုံလောက်မလဲ စစ်တယ်။

    Args:
        account: MT5Account instance
        required_margin: အရောင်းအဝယ် အတွက် လိုအပ်တဲ့ margin

    Returns:
        margin လုံလောက်ရင် True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] margin မလုံလောက်ဘူး: လို ${required_margin:.2f}, ရှိတာ ${free_margin:.2f}")
        return False

    print(f"[OK] margin လုံလောက်တယ်: ${free_margin:.2f} ရနိုင်တယ်")
    return True
```

### margin အဆင့် သတိပေး စနစ်

```python
async def check_margin_warning(account: MT5Account):
    """margin အဆင့် စစ်ပြီး နည်းရင် သတိပေးတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] margin အဆင့် {level:.2f}% - stop out တော့မယ်!")
    elif level < 200:
        print(f"[WARNING] margin အဆင့် {level:.2f}% - margin call ဇုန်")
    elif level < 500:
        print(f"[CAUTION] margin အဆင့် {level:.2f}% - အနီးကပ် စောင့်ကြည့်")
    else:
        print(f"[OK] margin အဆင့် {level:.2f}%")
```

### အကောင့် ကျန်းမာရေး စစ်ချက်

```python
async def check_account_health(account: MT5Account):
    """အကောင့် ကျန်းမာရေး ကို စုံစမ်း စစ်တယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # အရေးကြီး တိုင်းတာချက် အားလုံး ယူ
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

    print(f"အကောင့် ကျန်းမာရေး အစီရင်ခံစာ:")
    print(f"  balance: ${balance:.2f}")
    print(f"  equity: ${equity:.2f}")
    print(f"  ရေပေါ် အမြတ်/အရှုံး: ${profit:+.2f}")
    print(f"  margin အဆင့်: {margin_level:.2f}%")

    # ကျန်းမာရေး အမှတ်
    if margin_level > 500 and equity >= balance:
        print("  အခြေအနေ: [HEALTHY]")
    elif margin_level > 200:
        print("  အခြေအနေ: [MODERATE]")
    else:
        print("  အခြေအနေ: [RISKY]")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [account_summary](./account_summary.md) - အကောင့် အချက် အားလုံး ကို တစ်ခါတည်း ယူခြင်း (အကြံပြု)
* [account_info_integer](./account_info_integer.md) - ကိန်းပြည့် အကောင့် အချက် သီးသန့် ယူခြင်း
* [account_info_string](./account_info_string.md) - စာသား အကောင့် အချက် သီးသန့် ယူခြင်း
