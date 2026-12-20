# အကောင့် စာသား အချက် ယူခြင်း

> **တောင်းဆိုမှု:** property မှတ်ပုံ နဲ့ **MT5** terminal ကနေ စာသား အမျိုးအစား အကောင့် အချက် တစ်ခု။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.account_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **proto သတ်မှတ်ချက်:** `AccountInfoString` (`mt5-term-api-account-information.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountInformation`
* **မက်သဒ်:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ID နဲ့ စာသား အမျိုးအစား အကောင့် အချက် တစ်ခု ယူတယ် (အမည်၊ server၊ ငွေကြေး၊ ကုမ္ပဏီ)။
* **ဘာလို့ လိုသလဲ.** ဒေတာ အားလုံး မဆွဲဘဲ အကောင့် စာသား အချက် တစ်ခုချင်း ယူတယ်။ မှတ်တမ်း နဲ့ အပြင်အဆင် အတွက် အသုံးဝင်တယ်။
* **ဘယ်အချိန် သုံးမလဲ.** အချက် အများအပြား အတွက် `account_summary()` သုံးပါ။ အချက် တစ်ခု မေးဖို့ ဒီ မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

စာသား အကောင့် အချက် တစ်ခု မေးဖို့ သုံးပါ:

* အကောင့် ပိုင်ရှင် အမည် ယူ
* အရောင်းအဝယ် server အမည် ယူ
* အကောင့် ငွေကြေး ယူ (USD, EUR စသဖြင့်)
* broker/ကုမ္ပဏီ အမည် ယူ
* server ချိတ်ဆက်မှု စစ်
* အကောင့် အသေးစိတ် မှတ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [account_info_string - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**တောင်းဆိုမှု စာ:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**ပြန်စာ:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | ယူမယ့် property ကို သတ်မှတ်တဲ့ မှတ်ပုံ |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# deadline နဲ့ (အကြံပြု)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# ပယ်ဖျက် event နဲ့
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# deadline မပါ (သတ်မှတ်ထားရင် ပုံသေ timeout သုံး)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str` | တောင်းထားတဲ့ အကောင့် property ရဲ့ တန်ဖိုး |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `str` ကို တိုက်ရိုက် ပြန်တယ် (`AccountInfoStringData.requested_value` ကနေ ထုတ်ထား)။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ အမျိုးအစား မှန်ကန်မှု နဲ့ ရှင်းလင်းမှု အတွက် enum class လမ်း အပြည့် သုံးပါ:
>
> **အကြံပြု:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **ဒါလည်း ရ:** `account_info_pb2.ACCOUNT_CURRENCY` (တိုက်ရိုက် ယူ)
>
> IDE အထောက်အပံ့ ပိုကောင်းပြီး property အမျိုးအစား မတူတာ ရောမသွားအောင် **ပုံစံ အပြည့်** ကို အကြံပြုတယ်။

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | သုံးသူ အမည် |
| `ACCOUNT_SERVER` | 1 | အရောင်းအဝယ် server အမည် |
| `ACCOUNT_CURRENCY` | 2 | အကောင့် ငွေကြေး (USD, EUR စသဖြင့်) |
| `ACCOUNT_COMPANY` | 3 | အကောင့် ကို ဝန်ဆောင်တဲ့ ကုမ္ပဏီ အမည် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# အကြံပြု: enum class လမ်း အပြည့် သုံး
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# ဒါလည်း ရ: တိုက်ရိုက် သုံး (ပို မရှင်းဘူး)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **account_summary ကို ပိုသုံးပါ:** အချက် အများအပြား အတွက် အသွားအပြန် အကြိမ်ကြိမ် မဖြစ်အောင် `account_summary()` သုံးပါ။
* **ချိတ်ဆက်မှု လိုတယ်:** ဒီ မက်သဒ် မသုံးခင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **ငွေကြေး ပုံစံ:** ငွေကြေး က စာလုံး ၃ လုံး ကုဒ် (USD, EUR, GBP စသဖြင့်) အနေနဲ့ ပြန်လာတယ်။

---

## 🔗 ဥပမာ

### 1) အကောင့် ငွေကြေး ယူခြင်း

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

        # ငွေကြေး ယူ
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"အကောင့် ငွေကြေး: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) အကောင့် ပိုင်ရှင် အမည် ယူခြင်း

```python
async def get_account_name(account: MT5Account) -> str:
    """အကောင့် ပိုင်ရှင် အမည် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# သုံးပုံ:
name = await get_account_name(account)
print(f"အကောင့် အမည်: {name}")
```

### 3) အရောင်းအဝယ် server အမည် ယူခြင်း

```python
async def get_server_name(account: MT5Account) -> str:
    """အရောင်းအဝယ် server အမည် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# သုံးပုံ:
server = await get_server_name(account)
print(f"အရောင်းအဝယ် server: {server}")
```

### 4) broker ကုမ္ပဏီ အမည် ယူခြင်း

```python
async def get_broker_name(account: MT5Account) -> str:
    """broker/ကုမ္ပဏီ အမည် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# သုံးပုံ:
broker = await get_broker_name(account)
print(f"broker: {broker}")
```

### 5) အကောင့် အသေးစိတ် မှတ်ခြင်း

```python
async def log_account_details(account: MT5Account):
    """အကောင့် စာသား property အားလုံး မှတ်တယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # စာသား property အားလုံး ယူ
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # အသေးစိတ် မှတ်
    print(f"=" * 50)
    print(f"အကောင့် အသေးစိတ်:")
    print(f"  ပိုင်ရှင်: {name}")
    print(f"  server: {server}")
    print(f"  ငွေကြေး: {currency}")
    print(f"  broker: {company}")
    print(f"=" * 50)

# သုံးပုံ:
await log_account_details(account)
```

### 6) server ချိတ်ဆက်မှု စစ်ခြင်း

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    မျှော်ထားတဲ့ server နဲ့ ချိတ်ထားသလား စစ်တယ်။

    Args:
        account: MT5Account instance
        expected_server: မျှော်ထားတဲ့ server အမည်

    Returns:
        server မှန်ရင် True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] ချိတ်ထားတဲ့ server: {server}, မျှော်ထားတာ: {expected_server}")
        return False

    print(f"[OK] အတည်ပြုပြီး၊ ချိတ်ထားတဲ့ server: {server}")
    return True

# သုံးပုံ:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("server မကိုက်ဘူး")
```

### 7) ငွေကြေး အလိုက် ပုံစံချခြင်း

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    balance ကို အကောင့် ငွေကြေး သင်္ကေတ နဲ့ ဖော်ပြတယ်။

    Args:
        account: MT5Account instance
        balance: balance ပမာဏ

    Returns:
        ဖော်ပြပြီးသား balance စာသား
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # ငွေကြေး ကုဒ် ကို သင်္ကေတ ပြောင်း
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # ငွေကြေး အလိုက် ပုံစံချ
    if currency == "JPY":
        # JPY က ဒသမ နေရာ မသုံး
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# သုံးပုံ:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"balance: {formatted}")  # Output: balance: $10000.50
```

### 8) session ခေါင်းစီး ထုတ်ခြင်း

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """မှတ်တမ်း အတွက် session အချက်အလက် အပြည့် ယူတယ်။"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # စာသား property အားလုံး ယူ
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# သုံးပုံ:
session = await get_session_info(account)
print(f"session စတင်ပြီး: {session.timestamp}")
print(f"အကောင့်: {session.account_name}")
print(f"broker: {session.broker} ({session.server})")
print(f"ငွေကြေး: {session.currency}")
```

---

## အသုံးများတဲ့ ပုံစံ

### အကောင့် ခွဲခြားချက်

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    မှတ်တမ်း အတွက် အကောင့် သီးသန့် အမှတ်အသား လုပ်တယ်။

    Returns:
        အမှတ်အသား စာသား: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# သုံးပုံ:
account_id = await get_account_identifier(account)
print(f"အရောင်းအဝယ် လုပ်သူ: {account_id}")
# Output: အရောင်းအဝယ် လုပ်သူ: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### ငွေကြေး စစ်ချက်

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    အကောင့် ငွေကြေး က ခွင့်ပြုစာရင်း ထဲ ရှိမရှိ စစ်တယ်။

    Args:
        account: MT5Account instance
        allowed_currencies: ခွင့်ပြုတဲ့ ငွေကြေး ကုဒ် စာရင်း (ဥပမာ ["USD", "EUR"])

    Returns:
        ငွေကြေး ခွင့်ပြုရင် True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] ငွေကြေး {currency} ခွင့်မပြုဘူး။ ခွင့်ပြုထားတာ: {allowed_currencies}")
        return False

    print(f"[OK] ငွေကြေး {currency} မှန်တယ်")
    return True

# သုံးပုံ:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("အကောင့် ငွေကြေး ကို မသုံးဘူး")
```

### server ပတ်ဝန်းကျင် စစ်ချက်

```python
async def get_environment(account: MT5Account) -> str:
    """
    server အမည် နဲ့ ပတ်ဝန်းကျင် (production/demo) ကို ဆုံးဖြတ်တယ်။

    Returns:
        "PRODUCTION", "DEMO", သို့မဟုတ် "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# သုံးပုံ:
env = await get_environment(account)
print(f"ပတ်ဝန်းကျင်: {env}")

if env == "PRODUCTION":
    print("[WARNING] PRODUCTION server မှာ အရောင်းအဝယ် လုပ်နေတယ်!")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [account_summary](./account_summary.md) - အကောင့် အချက် အားလုံး ကို တစ်ခါတည်း ယူခြင်း (အကြံပြု)
* [account_info_double](./account_info_double.md) - double အကောင့် အချက် သီးသန့် ယူခြင်း
* [account_info_integer](./account_info_integer.md) - ကိန်းပြည့် အကောင့် အချက် သီးသန့် ယူခြင်း
