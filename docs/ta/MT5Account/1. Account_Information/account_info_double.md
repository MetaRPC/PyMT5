# Account-இன் Double வகை பண்புகளைப் பெறுதல்

> பண்பின் அடையாளங்காட்டியைக் கொடுத்து, MT5 terminal-இலிருந்து `double` வகைக் கணக்குப் பண்பின் மதிப்பைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.account_info_double(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.AccountInformation`
* **Proto வரையறை:** `AccountInfoDouble` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** பண்பின் ID-ஐக் கொடுத்து, இருப்பு, equity, மார்ஜின் போன்றவற்றில் ஒரு `double` மதிப்பைப் பெறலாம்.
* **எதற்குப் பயன்படும்?** எல்லா data-வையும் பெறாமல் குறிப்பிட்ட account அளவீடுகளை மட்டும் பெறலாம். தனிப்பட்ட சரிபார்ப்புகளுக்கு ஏற்றது.
* **எப்போது பயன்படுத்த வேண்டும்?** பல கணக்குப் பண்புகள் தேவைப்பட்டால் `account_summary()` பயன்படுத்துங்கள். ஒரே பண்பு மட்டும் தேவைப்பட்டால் இந்தச் செயல்முறையைப் பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

குறிப்பிட்ட எண் சார்ந்த account property-களைப் பெற இதைப் பயன்படுத்துங்கள்:

* trading தொடங்கும் முன் account balance-ஐச் சரிபார்க்க
* margin பயன்பாடு மற்றும் margin level-ஐக் கண்காணிக்க
* free margin உள்ளதா என உறுதிப்படுத்த
* floating profit/loss-ஐப் பின்தொடர
* margin call மற்றும் stop out level-களைக் கண்காணிக்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [account_info_double - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Request message:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Reply message:**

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                              | விளக்கம்                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | பெற வேண்டிய property-ஐக் குறிப்பிடும் identifier |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் event                    |

**Deadline அமைக்கும் வழிகள்:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. deadline உடன் (பரிந்துரைக்கப்படுகிறது)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. cancellation event உடன்
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# பின்னர்: cancel_event.set()

# 3. deadline இல்லாமல் (அமைக்கப்பட்டிருந்தால் இயல்புநிலை timeout பயன்படுத்தப்படும்)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ வெளியீடு

| புலம்             | வகை      | Python Type | விளக்கம்                                         |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | கோரப்பட்ட account property-யின் மதிப்பு          |

**திரும்பும் மதிப்பு:** இந்த method `AccountInfoDoubleData.requested_value`-இலிருந்து எடுக்கப்பட்ட `float` மதிப்பை நேரடியாகத் திருப்பும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **💡 குறிப்பு:** படிக்க எளிதாக இருக்க அட்டவணைகளில் சுருக்கமான constant பெயர்கள் காட்டப்பட்டுள்ளன.
> Python code-இல் முழுப் பெயரையோ சுருக்கப் பெயரையோ பயன்படுத்தலாம்:
>
> **முழு வடிவம்:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **சுருக்க வடிவம்:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Python protobuf-இல் இரு வடிவங்களும் செல்லுபடியாகும். எளிமைக்காக **சுருக்க வடிவத்தை**ப் பரிந்துரைக்கிறோம்.

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | வைப்பு நாணயத்தில் உள்ள account balance |
| `ACCOUNT_CREDIT` | 1 | வைப்பு நாணயத்தில் உள்ள account credit |
| `ACCOUNT_PROFIT` | 2 | வைப்பு நாணயத்தில் உள்ள account-இன் தற்போதைய profit |
| `ACCOUNT_EQUITY` | 3 | வைப்பு நாணயத்தில் உள்ள account equity |
| `ACCOUNT_MARGIN` | 4 | பயன்படுத்தப்பட்ட margin-இன் தொகை (வைப்பு நாணயத்தில்) |
| `ACCOUNT_MARGIN_FREE` | 5 | account-இல் பயன்படுத்தக் கிடைக்கும் free margin (வைப்பு நாணயத்தில்) |
| `ACCOUNT_MARGIN_LEVEL` | 6 | account margin level, சதவீதத்தில் |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | margin call level (சதவீதம் அல்லது வைப்பு நாணயத்தில்) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | margin stop out level (சதவீதம் அல்லது வைப்பு நாணயத்தில்) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | ஆரம்ப margin (pending order-களுக்காக ஒதுக்கப்பட்டது) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | பராமரிப்பு margin (ஒதுக்கி வைக்கப்படும் குறைந்தபட்ச equity) |
| `ACCOUNT_ASSETS` | 11 | account-இன் தற்போதைய சொத்துகள் |
| `ACCOUNT_LIABILITIES` | 12 | account-இன் தற்போதைய பொறுப்புகள் |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | தற்போது முடக்கி வைக்கப்பட்ட commission தொகை |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# constant-களை நேரடியாக அணுகுதல்
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# அல்லது முழு enum பெயரைப் பயன்படுத்துதல்
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க எல்லா `MT5Account` method-களிலும் `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால், method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **Property வகைகள்:** account அமைப்பைப் பொறுத்து margin call மற்றும் stop out level-கள் சதவீதமாகவோ வைப்பு நாணய மதிப்பாகவோ இருக்கலாம்.
* **Thread safety:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் அழைத்தாலும் எல்லா async method-களும் பாதுகாப்பாகச் செயல்படும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Account balance-ஐப் பெறுதல்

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

        # balance-ஐப் பெறவும்
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"கணக்கு இருப்பு: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) தற்போதைய equity-ஐப் பெறுதல்

```python
async def get_equity(account: MT5Account) -> float:
    """தற்போதைய account equity-ஐப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# பயன்பாடு:
equity = await get_equity(account)
print(f"தற்போதைய equity: ${equity:.2f}")
```

### 3) trading-க்கு முன் margin level-ஐச் சரிபார்த்தல்

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    margin level குறைந்தபட்ச வரம்பை விட அதிகமாக உள்ளதா எனச் சரிபார்க்கிறது.

    வாதங்கள்:
        account: MT5Account instance
        min_level: தேவையான குறைந்தபட்ச margin level (%)

    திருப்பும் மதிப்பு:
        margin level போதுமானதாக இருந்தால் True

    ஏற்படக்கூடிய பிழை:
        margin level குறைந்தபட்சத்தைவிடக் குறைவாக இருந்தால் ValueError
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"மார்ஜின் அளவு: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% குறைந்தபட்சமான {min_level:.2f}%-ஐ விடக் குறைவு"
        )

    return True

# பயன்பாடு:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] வர்த்தகம் செய்யலாம்")
except ValueError as e:
    print(f"[பிழை] வர்த்தகம் செய்ய முடியாது: {e}")
```

### 4) free margin-ஐப் பெறுதல்

```python
async def get_free_margin(account: MT5Account) -> float:
    """பயன்படுத்தக் கிடைக்கும் free margin-ஐப் பெறுகிறது."""
    # deadline இல்லை - இயல்புநிலை timeout பயன்படுத்தப்படும்
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# பயன்பாடு:
free_margin = await get_free_margin(account)
print(f"கிடைக்கும் மார்ஜின்: ${free_margin:.2f}")
```

### 5) floating profit/loss-ஐக் கண்காணித்தல்

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """ஒவ்வொரு N விநாடிக்கும் floating P/L-ஐக் கண்காணிக்கிறது."""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] மிதக்கும் P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"பிழை: {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await monitor_profit(account, interval=5.0)  # ஒவ்வொரு 5 விநாடிக்கும் update
```

### 6) பல property-களை வரிசையாகச் சரிபார்த்தல்

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """margin குறித்த முழுமையான தகவலைப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # பயன்படுத்திய margin-ஐப் பெறுதல்
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # free margin-ஐப் பெறுதல்
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # margin level-ஐப் பெறுதல்
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# பயன்பாடு:
info = await get_margin_info(account)
print(f"Margin விவரம்:")
print(f"  பயன்படுத்தியது: ${info.used_margin:.2f}")
print(f"  மீதமுள்ளது: ${info.free_margin:.2f}")
print(f"  மார்ஜின் அளவு: {info.margin_level:.2f}%")

# குறிப்பு: செயல்திறனை மேம்படுத்த, இதற்குப் பதிலாக account_summary() பயன்படுத்துங்கள்
# எல்லா property-களையும் ஒரே அழைப்பில் பெற
```

### 7) cancellation event உடன்

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """ரத்து செய்யும் வசதியுடன் balance-ஐப் பெறுகிறது."""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("செயல்பாடு ரத்து செய்யப்பட்டது")
        raise

# பயன்பாடு:
cancel_event = asyncio.Event()

# செயல்பாட்டைத் தொடங்குதல்
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 விநாடிக்குப் பிறகு ரத்து செய்தல்
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("பயனரால் ரத்து செய்யப்பட்டது")
```

---

## 🔧 பொதுவான நடைமுறைகள்

### பாதுகாப்பான trading சரிபார்ப்பு

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    trading செய்ய account-இல் போதுமான free margin உள்ளதா எனச் சரிபார்க்கிறது.

    வாதங்கள்:
        account: MT5Account instance
        required_margin: இந்த trade-க்குத் தேவையான margin

    திருப்பும் மதிப்பு:
        போதுமான margin இருந்தால் True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[பிழை] போதுமான margin இல்லை: ${required_margin:.2f} தேவை; ${free_margin:.2f} உள்ளது")
        return False

    print(f"[OK] போதுமான margin உள்ளது: ${free_margin:.2f} கிடைக்கிறது")
    return True
```

### Margin level எச்சரிக்கை அமைப்பு

```python
async def check_margin_warning(account: MT5Account):
    """margin level-ஐச் சரிபார்த்து, மிகக் குறைவாக இருந்தால் எச்சரிக்கிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Margin level {level:.2f}% - Stop out நெருங்குகிறது!")
    elif level < 200:
        print(f"[எச்சரிக்கை] Margin level {level:.2f}% - Margin call வரம்பு")
    elif level < 500:
        print(f"[CAUTION] Margin level {level:.2f}% - கவனமாகக் கண்காணிக்கவும்")
    else:
        print(f"[OK] Margin level {level:.2f}%")
```

### Account நிலை சரிபார்ப்பு

```python
async def check_account_health(account: MT5Account):
    """account நிலையை முழுமையாகச் சரிபார்க்கிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # முக்கியமான அளவீடுகள் அனைத்தையும் பெறுதல்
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

    print(f"Account நிலை அறிக்கை:")
    print(f"  இருப்பு: ${balance:.2f}")
    print(f"  கணக்கின் நிகர மதிப்பு: ${equity:.2f}")
    print(f"  மிதக்கும் P/L: ${profit:+.2f}")
    print(f"  மார்ஜின் அளவு: {margin_level:.2f}%")

    # நிலை மதிப்பீடு
    if margin_level > 500 and equity >= balance:
        print("  நிலை: [HEALTHY]")
    elif margin_level > 200:
        print("  நிலை: [MODERATE]")
    else:
        print("  நிலை: [RISKY]")
```

---

## 📚 மேலும் பார்க்க

* [account_summary](./account_summary.md) - எல்லா account property-களையும் ஒரே அழைப்பில் பெற (பரிந்துரைக்கப்படுகிறது)
* [account_info_integer](./account_info_integer.md) - குறிப்பிட்ட integer account property-களைப் பெற
* [account_info_string](./account_info_string.md) - குறிப்பிட்ட string account property-களைப் பெற
