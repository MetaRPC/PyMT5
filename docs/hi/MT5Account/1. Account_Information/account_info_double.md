# खाते की double property प्राप्त करना

> **अनुरोध:** property ID के ज़रिए **MT5** terminal से खाते की कोई खास double property प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.account_info_double(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto definition:** `AccountInfoDouble` (`mt5-term-api-account-information.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.AccountInformation`
* **विधि:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **जनरेट किया गया Low-level client:** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** ID के ज़रिए खाते की कोई खास double property (balance, equity, margin आदि) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** पूरे account data को मँगाए बिना अलग-अलग metrics जाँच सकते हैं। यह किसी खास जाँच के लिए उपयोगी है।
* **कब इस्तेमाल करें।** कई प्रॉपर्टी चाहिए हों तो `account_summary()` इस्तेमाल करें। किसी एक प्रॉपर्टी के लिए यह method इस्तेमाल करें।

---

## 🎯 उद्देश्य

खाते की किसी खास numeric property को पाने के लिए इसका इस्तेमाल करें:

* ट्रेड करने से पहले खाते का balance जाँचें
* margin के उपयोग और margin level पर नज़र रखें
* उपलब्ध free margin की पुष्टि करें
* floating profit/loss पर नज़र रखें
* margin call और stop out levels पर नज़र रखें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [account_info_double - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## मेथड सिग्नेचर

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

## 🔽 इनपुट

| पैरामीटर     | प्रकार                              | विवरण                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | कौन-सी property प्राप्त करनी है, यह बताने वाला ID |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation cancel करने के लिए event                           |

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline के साथ (अनुशंसित)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. cancellation event के साथ
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# बाद में: cancel_event.set()

# 3. बिना deadline के (कॉन्फ़िगर होने पर default timeout इस्तेमाल होगा)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ आउटपुट

| फ़ील्ड             | प्रकार      | Python प्रकार | विवरण                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | अनुरोधित account property का मान      |

**लौटाया गया मान:** method सीधे `float` लौटाता है (`AccountInfoDoubleData.requested_value` से प्राप्त)।

---

## 🧱 संबंधित enum (proto से)

> **💡 ध्यान दें:** पढ़ने में आसानी के लिए तालिकाओं में constants के संक्षिप्त नाम दिए गए हैं।
> Python code में आप पूरा या संक्षिप्त, दोनों में से कोई भी रूप इस्तेमाल कर सकते हैं:
>
> **पूरा रूप:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **संक्षिप्त रूप:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Python protobuf में दोनों रूप मान्य हैं। सरलता के लिए **संक्षिप्त रूप** इस्तेमाल करने की सलाह दी जाती है।

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | खाते की जमा मुद्रा में account balance |
| `ACCOUNT_CREDIT` | 1 | खाते की जमा मुद्रा में account credit |
| `ACCOUNT_PROFIT` | 2 | खाते की जमा मुद्रा में मौजूदा profit |
| `ACCOUNT_EQUITY` | 3 | खाते की जमा मुद्रा में equity |
| `ACCOUNT_MARGIN` | 4 | खाते की जमा मुद्रा में इस्तेमाल किया गया margin |
| `ACCOUNT_MARGIN_FREE` | 5 | खाते की जमा मुद्रा में उपलब्ध free margin |
| `ACCOUNT_MARGIN_LEVEL` | 6 | खाते का margin level, प्रतिशत में |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | margin call level (% या जमा मुद्रा में) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | margin stop out level (% या जमा मुद्रा में) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | शुरुआती margin (pending orders के लिए आरक्षित) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | maintenance margin (आरक्षित न्यूनतम equity) |
| `ACCOUNT_ASSETS` | 11 | खाते की मौजूदा संपत्तियाँ |
| `ACCOUNT_LIABILITIES` | 12 | खाते की मौजूदा देनदारियाँ |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | अभी रोकी गई commission की राशि |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# constants को सीधे इस्तेमाल करें
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# या enum का पूरा नाम इस्तेमाल करें
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC error आने पर सभी `MT5Account` methods `execute_with_reconnect` के ज़रिए अपने आप फिर से connect करने की कोशिश करते हैं।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने तक या server timeout होने तक प्रतीक्षा करेगा।
* **Property types:** खाते की settings के आधार पर margin call और stop out levels प्रतिशत या जमा मुद्रा में हो सकते हैं।
* **Thread safety:** सभी async methods को कई asyncio tasks से एक साथ सुरक्षित रूप से call किया जा सकता है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) खाते का balance प्राप्त करें

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # account instance बनाएँ
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # पहले connect करें
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline तय करें
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # balance प्राप्त करें
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"खाते का balance: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) मौजूदा equity प्राप्त करें

```python
async def get_equity(account: MT5Account) -> float:
    """खाते की मौजूदा equity प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# इस्तेमाल:
equity = await get_equity(account)
print(f"मौजूदा equity: ${equity:.2f}")
```

### 3) ट्रेड करने से पहले margin level जाँचें

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    जाँचें कि margin level न्यूनतम सीमा से ऊपर है या नहीं।

    आर्ग्युमेंट्स (Args):
        account: MT5Account instance
        min_level: ज़रूरी न्यूनतम margin level (%)

    लौटाया गया मान:
        margin level पर्याप्त होने पर True

    संभावित error:
        ValueError: अगर margin level न्यूनतम सीमा से नीचे हो
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"margin level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% न्यूनतम {min_level:.2f}% से कम है"
        )

    return True

# इस्तेमाल:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] ट्रेड करना सुरक्षित है")
except ValueError as e:
    print(f"[ERROR] ट्रेड नहीं कर सकते: {e}")
```

### 4) उपलब्ध free margin प्राप्त करें

```python
async def get_free_margin(account: MT5Account) -> float:
    """उपलब्ध free margin प्राप्त करें"""
    # deadline नहीं दिया गया है — default timeout इस्तेमाल होगा
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# इस्तेमाल:
free_margin = await get_free_margin(account)
print(f"उपलब्ध free margin: ${free_margin:.2f}")
```

### 5) floating profit/loss पर नज़र रखें

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """हर N सेकंड में floating P/L पर नज़र रखें"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] floating P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"त्रुटि: {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await monitor_profit(account, interval=5.0)  # हर 5 सेकंड में अपडेट करें
```

### 6) कई प्रॉपर्टी क्रम से जाँचें

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """margin की पूरी जानकारी प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # इस्तेमाल किया गया margin प्राप्त करें
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # उपलब्ध free margin प्राप्त करें
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # margin level प्राप्त करें
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# इस्तेमाल:
info = await get_margin_info(account)
print(f"Margin का ब्यौरा:")
print(f"  इस्तेमाल किया गया: ${info.used_margin:.2f}")
print(f"  उपलब्ध: ${info.free_margin:.2f}")
print(f"  स्तर: {info.margin_level:.2f}%")

# ध्यान दें: बेहतर performance के लिए account_summary() इस्तेमाल करें
# इससे सभी प्रॉपर्टी एक ही call में मिल जाती हैं
```

### 7) cancellation event के साथ

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """cancellation support के साथ balance प्राप्त करें"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("कार्रवाई रद्द हो गई")
        raise

# इस्तेमाल:
cancel_event = asyncio.Event()

# operation शुरू करें
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 सेकंड बाद रद्द करें
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("उपयोगकर्ता ने रद्द किया")
```

---

## 🔧 सामान्य उपयोग के तरीके

### Trade से पहले margin की जाँच

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    जाँचें कि खाते में ट्रेड के लिए पर्याप्त free margin है या नहीं।

    आर्ग्युमेंट्स (Args):
        account: MT5Account instance
        required_margin: ट्रेड के लिए ज़रूरी margin

    लौटाया गया मान:
        margin पर्याप्त होने पर True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] पर्याप्त margin नहीं है: ${required_margin:.2f} चाहिए, उपलब्ध ${free_margin:.2f} है")
        return False

    print(f"[OK] पर्याप्त margin उपलब्ध है: ${free_margin:.2f}")
    return True
```

### Margin level की चेतावनी प्रणाली

```python
async def check_margin_warning(account: MT5Account):
    """margin level जाँचें और बहुत कम होने पर चेतावनी दें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] margin level {level:.2f}% — stop out होने वाला है!")
    elif level < 200:
        print(f"[WARNING] margin level {level:.2f}% — margin call का जोखिम")
    elif level < 500:
        print(f"[CAUTION] margin level {level:.2f}% — ध्यान से निगरानी करें")
    else:
        print(f"[OK] margin level {level:.2f}%")
```

### खाते की स्थिति की जाँच

```python
async def check_account_health(account: MT5Account):
    """खाते की स्थिति की पूरी जाँच करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # खाते के सभी ज़रूरी metrics प्राप्त करें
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

    print(f"खाते की स्थिति का ब्यौरा:")
    print(f"  balance: ${balance:.2f}")
    print(f"  equity: ${equity:.2f}")
    print(f"  floating P/L: ${profit:+.2f}")
    print(f"  margin level: {margin_level:.2f}%")

    # खाते की स्थिति का आकलन
    if margin_level > 500 and equity >= balance:
        print("  स्थिति: [HEALTHY]")
    elif margin_level > 200:
        print("  स्थिति: [MODERATE]")
    else:
        print("  स्थिति: [RISKY]")
```

---

## 📚 यह भी देखें

* [account_summary](./account_summary.md) - खाते की सभी प्रॉपर्टी एक call में प्राप्त करें (अनुशंसित)
* [account_info_integer](./account_info_integer.md) - खाते की खास integer प्रॉपर्टी प्राप्त करें
* [account_info_string](./account_info_string.md) - खाते की खास string प्रॉपर्टी प्राप्त करें
