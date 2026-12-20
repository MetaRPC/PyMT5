# အကောင့် ကိန်းပြည့် အချက် ယူခြင်း

> **တောင်းဆိုမှု:** property မှတ်ပုံ နဲ့ **MT5** terminal ကနေ ကိန်းပြည့် အမျိုးအစား အကောင့် အချက် တစ်ခု။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.account_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **proto သတ်မှတ်ချက်:** `AccountInfoInteger` (`mt5-term-api-account-information.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountInformation`
* **မက်သဒ်:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ID နဲ့ ကိန်းပြည့် အမျိုးအစား အကောင့် အချက် တစ်ခု ယူတယ် (login၊ leverage၊ အရောင်းအဝယ် ပုံစံ စသဖြင့်)။
* **ဘာလို့ လိုသလဲ.** ဒေတာ အားလုံး မဆွဲဘဲ အကောင့် အပြင်အဆင် တစ်ခုချင်း ယူတယ်။ အပြင်အဆင် စစ်ဖို့ အသုံးဝင်တယ်။
* **ဘယ်အချိန် သုံးမလဲ.** အချက် အများအပြား အတွက် `account_summary()` သုံးပါ။ အချက် တစ်ခု မေးဖို့ ဒီ မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

ကိန်းပြည့် အကောင့် အချက် တစ်ခု မေးဖို့ သုံးပါ:

* အကောင့် login နံပါတ် ယူ
* အကောင့် leverage စစ်
* အရောင်းအဝယ် ခွင့်ပြုချက် စစ် (အရောင်းအဝယ် လုပ်လို့ရမရ၊ expert လုပ်လို့ရမရ)
* အကောင့် အရောင်းအဝယ် ပုံစံ စစ် (demo/တကယ်/contest)
* စောင့်နေတဲ့ order အများဆုံး ကန့်သတ်ချက် ယူ
* margin တွက်ပုံ စစ်
* FIFO ပိတ်မှု နဲ့ hedge အပြင်အဆင် စစ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [account_info_integer - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**တောင်းဆိုမှု စာ:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | ယူမယ့် property ကို သတ်မှတ်တဲ့ မှတ်ပုံ |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# deadline နဲ့ (အကြံပြု)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# ပယ်ဖျက် event နဲ့
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# deadline မပါ (သတ်မှတ်ထားရင် ပုံသေ timeout သုံး)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int` | တောင်းထားတဲ့ အကောင့် property ရဲ့ တန်ဖိုး |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `int` ကို တိုက်ရိုက် ပြန်တယ် (`AccountInfoIntegerData.requested_value` ကနေ ထုတ်ထား)။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** ဇယား တွေ က ဖတ်ရလွယ်အောင် ကိန်းသေ အမည် အတို ပြထားတယ်။
> Python ကုဒ် မှာ ပုံစံ အပြည့် သို့မဟုတ် အတို နှစ်မျိုးလုံး သုံးလို့ရတယ်:
>
> **ပုံစံ အပြည့်:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **ပုံစံ အတို:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Python protobuf မှာ နှစ်မျိုးလုံး ရတယ်။ ရိုးရှင်းအောင် **ပုံစံ အတို** ကို အကြံပြုတယ်။

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | အကောင့် နံပါတ် |
| `ACCOUNT_TRADE_MODE` | 1 | အကောင့် အရောင်းအဝယ် ပုံစံ (demo/တကယ်/contest) |
| `ACCOUNT_LEVERAGE` | 2 | အကောင့် leverage |
| `ACCOUNT_LIMIT_ORDERS` | 3 | လက်ရှိ စောင့်နေတဲ့ order အရေအတွက် အများဆုံး |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | ခွင့်ပြု margin အနည်းဆုံး သတ်မှတ်ပုံ |
| `ACCOUNT_TRADE_ALLOWED` | 5 | လက်ရှိ အကောင့် အတွက် အရောင်းအဝယ် ခွင့်ပြုချက် |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor အတွက် အရောင်းအဝယ် ခွင့်ပြုချက် |
| `ACCOUNT_MARGIN_MODE` | 7 | margin တွက်ပုံ |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | အကောင့် ငွေကြေး ဒဿမ ဂဏန်း အရေအတွက် |
| `ACCOUNT_FIFO_CLOSE` | 9 | position ကို FIFO စည်းမျဉ်း နဲ့ ပဲ ပိတ်လို့ရတဲ့ အလံ |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | hedge လုပ်လို့ရတယ် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# ကိန်းသေ ကို တိုက်ရိုက် သုံး
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# ဒါမှမဟုတ် enum အမည် အပြည့် သုံး
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **account_summary ကို ပိုသုံးပါ:** အချက် အများအပြား အတွက် အသွားအပြန် အကြိမ်ကြိမ် မဖြစ်အောင် `account_summary()` သုံးပါ။
* **ချိတ်ဆက်မှု လိုတယ်:** ဒီ မက်သဒ် မသုံးခင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **boolean တန်ဖိုး:** `TRADE_ALLOWED`၊ `TRADE_EXPERT`၊ `FIFO_CLOSE`၊ `HEDGE_ALLOWED` လို property က 1 (true) သို့မဟုတ် 0 (false) ပြန်တယ်။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရ:** async မက်သဒ် အားလုံး ကို asyncio task အများအပြား ကနေ တစ်ပြိုင်တည်း ခေါ်လို့ အန္တရာယ်ကင်းတယ်။
* **UUID ကိုင်တွယ်ပုံ:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိကျကျ ထိန်းချင်ရင် (ဥပမာ stream အခြေအနေ) constructor ကို `id_=uuid4()` ပေးပါ။

---

## 🔗 ဥပမာ

### 1) အကောင့် leverage ယူခြင်း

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

        # leverage ယူ
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"အကောင့် leverage: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) အကောင့် login နံပါတ် ယူခြင်း

```python
async def get_account_login(account: MT5Account) -> int:
    """အကောင့် login နံပါတ် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# သုံးပုံ:
login = await get_account_login(account)
print(f"အကောင့် login: {login}")
```

### 3) အရောင်းအဝယ် လုပ်လို့ရမရ စစ်ခြင်း

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    ဒီ အကောင့် မှာ အရောင်းအဝယ် လုပ်ခွင့် ရှိမရှိ စစ်တယ်။

    Returns:
        လုပ်ခွင့် ရှိရင် True၊ မရှိရင် False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (true) သို့မဟုတ် 0 (false) ပြန်လာ
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] အရောင်းအဝယ် ခွင့်ပြုထားတယ်")
    else:
        print("[ERROR] အရောင်းအဝယ် ပိတ်ထားတယ်")

    return is_allowed

# သုံးပုံ:
if await is_trading_allowed(account):
    # order တင်
    pass
else:
    print("ဒီ အကောင့် မှာ အရောင်းအဝယ် မလုပ်နိုင်ဘူး")
```

### 4) Expert Advisor ခွင့်ပြုချက် စစ်ခြင်း

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Expert Advisor အရောင်းအဝယ် လုပ်ခွင့် ရှိမရှိ စစ်တယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# သုံးပုံ:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor အရောင်းအဝယ် လုပ်လို့ရတယ်")
else:
    print("[ERROR] Expert Advisor ပိတ်ထားတယ်")
```

### 5) စောင့်နေတဲ့ order အများဆုံး ကန့်သတ်ချက် ယူခြင်း

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """pending order အများဆုံး ခွင့်ပြုချက် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# သုံးပုံ:
max_orders = await get_max_pending_orders(account)
print(f"pending order အများဆုံး: {max_orders}")

if max_orders == 0:
    print("[WARNING] pending order ကန့်သတ်ချက် မရှိဘူး (သို့မဟုတ် အကန့်အသတ်မဲ့)")
```

### 6) အကောင့် အမျိုးအစား စစ်ခြင်း (demo/တကယ်/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    အကောင့် အရောင်းအဝယ် mode ယူတယ်။

    Returns:
        "DEMO", "CONTEST", သို့မဟုတ် "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # ဖတ်လို့ရတဲ့ အမည် ပြောင်း
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"အကောင့် အမျိုးအစား: {mode_name}")

    return mode_name

# သုံးပုံ:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] demo အကောင့် မှာ လည်ပတ်နေတယ်")
elif account_type == "REAL":
    print("[CRITICAL] real အကောင့် မှာ လည်ပတ်နေတယ် - သတိထား!")
```

### 7) hedge အပြင်အဆင် စစ်ခြင်း

```python
async def check_hedging_settings(account: MT5Account):
    """hedging နဲ့ FIFO close ဖွင့်ထားသလား စစ်တယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # hedge လုပ်လို့ရမရ စစ်
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO ပိတ် စည်းမျဉ်း စစ်
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"hedging သတ်မှတ်ချက်:")
    print(f"  hedging ခွင့်ပြုတယ်: {'ဟုတ်' if hedge_allowed else 'မဟုတ်'}")
    print(f"  FIFO ပိတ်: {'ဖွင့်ထားတယ်' if fifo_close else 'ပိတ်ထားတယ်'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# သုံးပုံ:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] symbol တူတူ မှာ ပြောင်းပြန် position ဖွင့်လို့ရတယ်")
else:
    print("[INFO] hedge မလုပ်နိုင်ဘူး - netting mode ပဲ")
```

---

## အသုံးများတဲ့ ပုံစံ

### အရောင်းအဝယ် မလုပ်ခင် စစ်ချက်

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    အကောင့် က အရောင်းအဝယ် အတွက် အဆင်သင့် ဖြစ်မဖြစ် စစ်တယ်။

    Returns:
        အရောင်းအဝယ် လုပ်ဖို့ အဆင်သင့် ဖြစ်ရင် True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # အရောင်းအဝယ် လုပ်လို့ရမရ စစ်
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] ဒီ အကောင့် မှာ အရောင်းအဝယ် ပိတ်ထားတယ်")
        return False

    # leverage သင့်တော်မတော် စစ်
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] leverage သတ်မှတ်ချက် မမှန်ဘူး")
        return False

    print(f"[OK] အကောင့် အရောင်းအဝယ် အဆင်သင့် (leverage: 1:{leverage})")
    return True
```

### အကောင့် အမျိုးအစား စစ်ချက်

```python
async def require_demo_account(account: MT5Account):
    """demo အကောင့် မှာ ဖြစ်နေအောင် စစ်တယ် (လုံခြုံရေး စစ်ချက်)။"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] This script requires DEMO account! Current mode: {trade_mode}"
        )

    print("[OK] အတည်ပြုပြီး: DEMO အကောင့် မှာ လည်ပတ်နေတယ်")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [account_summary](./account_summary.md) - အကောင့် အချက် အားလုံး ကို တစ်ခါတည်း ယူခြင်း (အကြံပြု)
* [account_info_double](./account_info_double.md) - double အကောင့် အချက် သီးသန့် ယူခြင်း
* [account_info_string](./account_info_string.md) - စာသား အကောင့် အချက် သီးသန့် ယူခြင်း
