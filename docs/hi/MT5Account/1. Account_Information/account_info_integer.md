# खाते की integer प्रॉपर्टी प्राप्त करना

> **अनुरोध:** property ID देकर **MT5** terminal से खाते की कोई खास integer प्रॉपर्टी प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.account_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountInformation`
* **Proto परिभाषा:** `AccountInfoInteger` (`mt5-term-api-account-information.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.AccountInformation`
* **विधि:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **जनरेट किया गया Low-level client:** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** ID के ज़रिए खाते की integer प्रॉपर्टी (login, leverage, trade mode आदि) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** पूरी जानकारी लिए बिना खाते की अलग-अलग settings जाँचें। configuration verify करने में यह उपयोगी है।
* **कब इस्तेमाल करें।** कई प्रॉपर्टी चाहिए हों तो `account_summary()` इस्तेमाल करें; सिर्फ एक चाहिए तो यह method इस्तेमाल करें।

---

## 🎯 उद्देश्य

खाते की कोई खास integer प्रॉपर्टी चाहिए हो तो इसका इस्तेमाल करें:

* खाते का login नंबर प्राप्त करें
* खाते का leverage जाँचें
* ट्रेडिंग अनुमतियों की पुष्टि करें (trade allowed, expert allowed)
* खाते का trade mode जाँचें (demo/real/contest)
* pending orders की अधिकतम सीमा प्राप्त करें
* margin calculation mode की पुष्टि करें
* FIFO close और hedge settings जाँचें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [account_info_integer - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## मेथड सिग्नेचर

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

## 🔽 इनपुट

| पैरामीटर     | प्रकार                              | विवरण                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | कौन-सी property प्राप्त करनी है, यह बताने वाला ID |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation cancel करने के लिए event                           |

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline के साथ (अनुशंसित)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. cancellation event के साथ
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. बिना deadline के (कॉन्फ़िगर होने पर default timeout इस्तेमाल होगा)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ आउटपुट

| फ़ील्ड             | प्रकार    | Python प्रकार | विवरण                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | अनुरोधित account property का मान      |

**लौटाया गया मान:** method सीधे `int` लौटाता है (`AccountInfoIntegerData.requested_value` से प्राप्त)।

---

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** पढ़ने में आसानी के लिए तालिकाओं में constants के संक्षिप्त नाम दिए गए हैं।
> Python code में पूरा या संक्षिप्त रूप इस्तेमाल कर सकते हैं:
>
> **पूरा रूप:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **संक्षिप्त रूप:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Python protobuf में दोनों रूप मान्य हैं। सरलता के लिए **संक्षिप्त रूप** इस्तेमाल करने की सलाह दी जाती है।

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | खाते का नंबर |
| `ACCOUNT_TRADE_MODE` | 1 | खाते का trade mode (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | खाते का leverage |
| `ACCOUNT_LIMIT_ORDERS` | 3 | सक्रिय pending orders की अधिकतम अनुमत संख्या |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | न्यूनतम अनुमत margin तय करने का mode |
| `ACCOUNT_TRADE_ALLOWED` | 5 | मौजूदा खाते पर ट्रेडिंग की अनुमति |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor को ट्रेड करने की अनुमति |
| `ACCOUNT_MARGIN_MODE` | 7 | margin की गणना का mode |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | खाते की मुद्रा में दशमलव के बाद अंकों की संख्या |
| `ACCOUNT_FIFO_CLOSE` | 9 | संकेत कि position केवल FIFO नियम के अनुसार बंद की जा सकती है |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging की अनुमति है |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# constants को सीधे इस्तेमाल करें
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# या enum का पूरा नाम इस्तेमाल करें
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC error आने पर सभी `MT5Account` methods `execute_with_reconnect` के ज़रिए अपने आप फिर से connect करने की कोशिश करते हैं।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने तक या server timeout होने तक प्रतीक्षा करेगा।
* **account_summary को प्राथमिकता दें:** कई प्रॉपर्टी चाहिए हों तो बार-बार round-trip से बचने के लिए `account_summary()` इस्तेमाल करें।
* **Connection ज़रूरी है:** इस method को इस्तेमाल करने से पहले `connect_by_host_port()` या `connect_by_server_name()` call करना ज़रूरी है।
* **Boolean मान:** `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` जैसी प्रॉपर्टी 1 (true) या 0 (false) लौटाती हैं।
* **Thread safety:** सभी async methods को कई asyncio tasks से एक साथ सुरक्षित रूप से call किया जा सकता है।
* **UUID का प्रबंधन:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। 
  स्पष्ट रूप से तय करने के लिए (जैसे streaming में), constructor को `id_=uuid4()` दें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) प्राप्त करें: account leverage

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

        # प्राप्त करें: leverage
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"खाते का leverage: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) खाते का login नंबर प्राप्त करें

```python
async def get_account_login(account: MT5Account) -> int:
    """खाते का login नंबर प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# इस्तेमाल:
login = await get_account_login(account)
print(f"खाते का login: {login}")
```

### 3) जाँचें कि trading की अनुमति है या नहीं

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Check if trading is allowed for this account.

    Returns:
        अनुमति होने पर True, अन्यथा False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (true) या 0 (false) लौटाता है
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] ट्रेडिंग की अनुमति है")
    else:
        print("[ERROR] ट्रेडिंग बंद है")

    return is_allowed

# इस्तेमाल:
if await is_trading_allowed(account):
    # orders दें
    pass
else:
    print("इस खाते पर ट्रेड नहीं कर सकते")
```

### 4) Expert Advisor की अनुमतियाँ जाँचें

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """जाँचें कि Expert Advisors को trade करने की अनुमति है या नहीं"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# इस्तेमाल:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors ट्रेड कर सकते हैं")
else:
    print("[ERROR] Expert Advisors बंद हैं")
```

### 5) pending orders की अधिकतम सीमा प्राप्त करें

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """pending orders की अधिकतम अनुमत संख्या प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# इस्तेमाल:
max_orders = await get_max_pending_orders(account)
print(f"pending orders की अधिकतम संख्या: {max_orders}")

if max_orders == 0:
    print("[WARNING] Pending orders पर कोई सीमा नहीं है (या असीमित है)")
```

### 6) खाते का प्रकार जाँचें (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Get account trade mode.

    Returns:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # पढ़ने योग्य नामों में बदलें
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"खाते का प्रकार: {mode_name}")

    return mode_name

# इस्तेमाल:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Demo खाते पर चल रहा है")
elif account_type == "REAL":
    print("[CRITICAL] असली खाते पर चल रहा है — सावधान रहें!")
```

### 7) जाँचें: hedging settings

```python
async def check_hedging_settings(account: MT5Account):
    """जाँचें कि hedging और FIFO close चालू हैं या नहीं"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # जाँचें कि hedging की अनुमति है या नहीं
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO close नियम जाँचें
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"hedging की सेटिंग्स:")
    print(f"  Hedging की अनुमति: {'हाँ' if hedge_allowed else 'नहीं'}")
    print(f"  FIFO close: {'चालू' if fifo_close else 'बंद'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# इस्तेमाल:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] एक ही symbol पर विपरीत positions खोली जा सकती हैं")
else:
    print("[INFO] Hedging संभव नहीं — केवल netting mode उपलब्ध है")
```

---

## आम इस्तेमाल के तरीके

### ट्रेड से पहले जाँच

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    जाँचें कि खाता ट्रेडिंग के लिए तैयार है या नहीं।

    Returns:
        खाता ट्रेड के लिए तैयार होने पर True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # जाँचें कि trading की अनुमति है या नहीं
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] इस खाते पर ट्रेडिंग बंद है")
        return False

    # जाँचें कि leverage उचित है या नहीं
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Leverage की setting अमान्य है")
        return False

    print(f"[OK] खाता ट्रेड के लिए तैयार है (leverage: 1:{leverage})")
    return True
```

### खाते के प्रकार की जाँच

```python
async def require_demo_account(account: MT5Account):
    """पुष्टि करें कि script demo खाते पर चल रही है (safety check)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] इस script के लिए DEMO खाता ज़रूरी है! मौजूदा mode: {trade_mode}"
        )

    print("[OK] पुष्टि हुई: DEMO खाते पर चल रहा है")
```

---

## 📚 यह भी देखें

* [account_summary](./account_summary.md) - खाते की सभी प्रॉपर्टी एक call में प्राप्त करें (अनुशंसित)
* [account_info_double](./account_info_double.md) - खाते की खास double प्रॉपर्टी प्राप्त करें
* [account_info_string](./account_info_string.md) - खाते की खास string प्रॉपर्टी प्राप्त करें
