# Account-இன் Integer வகை பண்புகளைப் பெறுதல்

> பண்பின் அடையாளங்காட்டியைக் கொடுத்து, MT5 terminal-இலிருந்து முழு எண் வகைக் கணக்குப் பண்பின் மதிப்பைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.account_info_integer(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.AccountInformation`
* **Protobuf வரையறை:** `AccountInfoInteger` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **உருவாக்கப்பட்ட low-level client:** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** பண்பின் ID-ஐக் கொடுத்து, உள்நுழைவு எண், leverage, வர்த்தக முறை போன்றவற்றில் ஒரு முழு எண் மதிப்பைப் பெறலாம்.
* **எதற்குப் பயன்படும்?** எல்லா data-வையும் பெறாமல் குறிப்பிட்ட account அமைப்புகளைப் பெறலாம். Configuration-ஐச் சரிபார்க்க இது உதவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** பல கணக்குப் பண்புகள் தேவைப்பட்டால் `account_summary()` பயன்படுத்துங்கள். ஒரே பண்பு மட்டும் தேவைப்பட்டால் இந்தச் செயல்முறையைப் பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

குறிப்பிட்ட integer account property-களைப் பெற இதைப் பயன்படுத்துங்கள்:

* account login எண்ணைப் பெற
* account leverage-ஐச் சரிபார்க்க
* trading அனுமதிகளைச் சரிபார்க்க (trade அனுமதி, Expert Advisor அனுமதி)
* account trade mode-ஐச் சரிபார்க்க (demo/real/contest)
* pending order-களுக்கான அதிகபட்ச எண்ணிக்கையைப் பெற
* margin கணக்கீட்டு mode-ஐ உறுதிப்படுத்த
* FIFO close மற்றும் hedge அமைப்புகளைச் சரிபார்க்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [account_info_integer - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                              | விளக்கம்                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | பெற வேண்டிய property-ஐக் குறிப்பிடும் identifier |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் event                    |

**Deadline அமைக்கும் வழிகள்:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. deadline உடன் (பரிந்துரைக்கப்படுகிறது)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. cancellation event உடன்
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. deadline இல்லாமல் (அமைக்கப்பட்டிருந்தால் இயல்புநிலை timeout பயன்படுத்தப்படும்)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ வெளியீடு

| புலம்             | வகை    | Python Type | விளக்கம்                                         |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | கோரப்பட்ட account property-யின் மதிப்பு          |

**திரும்பும் மதிப்பு:** `AccountInfoIntegerData.requested_value`-இலிருந்து எடுக்கப்பட்ட `int` மதிப்பை method நேரடியாகத் திருப்பும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** படிக்க எளிதாக இருக்க அட்டவணைகளில் சுருக்கமான constant பெயர்கள் காட்டப்பட்டுள்ளன.
> Python code-இல் முழுப் பெயரையோ சுருக்கப் பெயரையோ பயன்படுத்தலாம்:
>
> **முழு வடிவம்:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **சுருக்க வடிவம்:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Python protobuf-இல் இரு வடிவங்களும் செல்லுபடியாகும். எளிமைக்காக **சுருக்க வடிவத்தை**ப் பரிந்துரைக்கிறோம்.

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | account login எண் |
| `ACCOUNT_TRADE_MODE` | 1 | account-இன் trade mode (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | கணக்கின் leverage |
| `ACCOUNT_LIMIT_ORDERS` | 3 | செயலிலுள்ள pending order-களுக்கான அதிகபட்ச எண்ணிக்கை |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | குறைந்தபட்ச margin வரம்பை அமைக்கும் mode |
| `ACCOUNT_TRADE_ALLOWED` | 5 | இந்த account-இல் trading அனுமதிக்கப்பட்டுள்ளதா |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor மூலம் trading செய்ய அனுமதி உள்ளதா |
| `ACCOUNT_MARGIN_MODE` | 7 | margin கணக்கீட்டு mode |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | account நாணயத் தொகையில் தசமப் புள்ளிக்குப் பின் வரும் இலக்கங்களின் எண்ணிக்கை |
| `ACCOUNT_FIFO_CLOSE` | 9 | FIFO விதிப்படி மட்டுமே position-ஐ மூட முடியுமா என்பதைக் குறிக்கும் flag |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | hedging அனுமதிக்கப்பட்டுள்ளதா |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# constant-களை நேரடியாக அணுகுதல்
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# அல்லது முழு enum பெயரைப் பயன்படுத்துதல்
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **account_summary-ஐ விரும்புங்கள்:** பல property-களைப் பெற ஒவ்வொன்றாக request அனுப்புவதைத் தவிர்க்க `account_summary()` பயன்படுத்துங்கள்.
* **Connection அவசியம்:** இந்த method-ஐப் பயன்படுத்தும் முன் `connect_by_host_port()` அல்லது `connect_by_server_name()`-ஐ அழைக்க வேண்டும்.
* **Boolean மதிப்புகள்:** `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` போன்ற property-கள் 1 (true) அல்லது 0 (false) எனத் திருப்பும்.
* **Thread safety:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் அழைத்தாலும் எல்லா async method-களும் பாதுகாப்பாகச் செயல்படும்.
* **UUID கையாளுதல்:** terminal instance-க்கான UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும்.
  (உதாரணமாக streaming சூழலில்) இதைத் தெளிவாகக் கட்டுப்படுத்த constructor-க்கு `id_=uuid4()` வழங்குங்கள்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Account leverage-ஐப் பெறுதல்

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # account instance-ஐ உருவாக்குதல்
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # முதலில் இணைக்கவும்
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline அமைக்கவும்
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # leverage-ஐப் பெறுதல்
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"கணக்கு leverage: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Account login எண்ணைப் பெறுதல்

```python
async def get_account_login(account: MT5Account) -> int:
    """account login எண்ணைப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# பயன்பாடு:
login = await get_account_login(account)
print(f"கணக்கு login: {login}")
```

### 3) Trading அனுமதி உள்ளதா எனச் சரிபார்த்தல்

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    இந்த account-இல் trading செய்ய அனுமதி உள்ளதா எனச் சரிபார்க்கிறது.

    திருப்பும் மதிப்பு:
        trading அனுமதிக்கப்பட்டிருந்தால் True; இல்லையெனில் False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (true) அல்லது 0 (false) எனத் திரும்பும்
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Trading செய்ய அனுமதி உள்ளது")
    else:
        print("[பிழை] Trading முடக்கப்பட்டுள்ளது")

    return is_allowed

# பயன்பாடு:
if await is_trading_allowed(account):
    # order-களை இடுதல்
    pass
else:
    print("இந்த account-இல் trading செய்ய முடியாது")
```

### 4) Expert Advisor அனுமதியைச் சரிபார்த்தல்

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Expert Advisor-கள் trading செய்ய அனுமதி உள்ளதா எனச் சரிபார்க்கிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# பயன்பாடு:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor-கள் trading செய்யலாம்")
else:
    print("[பிழை] Expert Advisor-கள் முடக்கப்பட்டுள்ளன")
```

### 5) pending order-களுக்கான அதிகபட்ச வரம்பைப் பெறுதல்

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """அனுமதிக்கப்படும் pending order-களின் அதிகபட்ச எண்ணிக்கையைப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# பயன்பாடு:
max_orders = await get_max_pending_orders(account)
print(f"அதிகபட்ச pending order-கள்: {max_orders}")

if max_orders == 0:
    print("[எச்சரிக்கை] pending order-களுக்கு வரம்பு இல்லை (அல்லது வரம்பற்றது)")
```

### 6) Account வகையைச் சரிபார்த்தல் (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    account trade mode-ஐப் பெறுகிறது.

    திருப்பும் மதிப்பு:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # படிக்க எளிய பெயர்களுடன் பொருத்துதல்
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Account வகை: {mode_name}")

    return mode_name

# பயன்பாடு:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[எச்சரிக்கை] demo account-இல் இயங்குகிறது")
elif account_type == "REAL":
    print("[CRITICAL] real account-இல் இயங்குகிறது - கவனமாகச் செயல்படுங்கள்!")
```

### 7) hedging அமைப்புகளைச் சரிபார்த்தல்

```python
async def check_hedging_settings(account: MT5Account):
    """hedging மற்றும் FIFO close செயல்படுத்தப்பட்டுள்ளதா எனச் சரிபார்க்கிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # hedging அனுமதிக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO close விதியைச் சரிபார்த்தல்
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging அமைப்புகள்:")
    print(f"  Hedging அனுமதி: {'Yes' if hedge_allowed else 'No'}")
    print(f"  FIFO close: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# பயன்பாடு:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] ஒரே symbol-இல் எதிர்திசை position-களைத் திறக்கலாம்")
else:
    print("[INFO] hedge செய்ய முடியாது - netting mode மட்டுமே")
```

---

## பொதுவான நடைமுறைகள்

### Trading-க்கு முந்தைய சரிபார்ப்பு

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    account trading-க்கு தயாராக உள்ளதா எனச் சரிபார்க்கிறது.

    திருப்பும் மதிப்பு:
        True என்றால் account is ready to trade
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # trading அனுமதி உள்ளதா எனச் சரிபார்த்தல்
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[பிழை] இந்த account-இல் trading முடக்கப்பட்டுள்ளது")
        return False

    # leverage பொருத்தமாக உள்ளதா எனச் சரிபார்த்தல்
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[பிழை] leverage அமைப்பு தவறானது")
        return False

    print(f"[OK] Account trading-க்கு தயார் (leverage: 1:{leverage})")
    return True
```

### Account வகையைச் சரிபார்த்தல்

```python
async def require_demo_account(account: MT5Account):
    """demo account-இல்தான் இயங்குகிறோம் என்பதை உறுதிப்படுத்துகிறது (பாதுகாப்புச் சரிபார்ப்பு)."""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] இந்த script-க்கு DEMO account தேவை! தற்போதைய mode: {trade_mode}"
        )

    print("[OK] உறுதிப்படுத்தப்பட்டது: DEMO account-இல் இயங்குகிறது")
```

---

## 📚 மேலும் பார்க்க

* [account_summary](./account_summary.md) - எல்லா account property-களையும் ஒரே அழைப்பில் பெற (பரிந்துரைக்கப்படுகிறது)
* [account_info_double](./account_info_double.md) - குறிப்பிட்ட double account property-களைப் பெற
* [account_info_string](./account_info_string.md) - குறிப்பிட்ட string account property-களைப் பெற
