## account_info_integer — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण दिखाता है कि low-level asynchronous method `account_info_integer()` से **integer account properties** कैसे प्राप्त करें।

इस method से MetaTrader में integer के रूप में मौजूद values माँगी जाती हैं, जैसे trading की अनुमति, leverage, account login, trade mode और अन्य flags या parameters।

`account_info_double()` से अलग, यह method हमेशा **integer (`int`)** लौटाता है।

---

## Method Signature

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**मुख्य बातें:**

* यह method asynchronous है और इसे `await` के साथ call किया जाता है।
* `property_id` बताता है कि account की **कौन-सी integer property** माँगनी है।
* `deadline` और `cancellation_event` call के execution का समय नियंत्रित करते हैं।
* नतीजा सामान्य Python `int` के रूप में लौटता है।

---

## 🧩 Trading से पहले Account की शुरुआती जाँच का उदाहरण

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # जाँचें: क्या account पर trading की अनुमति है
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] इस account पर trading की अनुमति नहीं है")
        return False

    # जाँचें: leverage सही सेट है या नहीं
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] leverage की setting अमान्य है")
        return False

    print(f"[OK] account trading के लिए तैयार है (leverage: 1:{leverage})")
    return True
```

इस उदाहरण में `account_info_integer()` से trading के लिए account तैयार है या नहीं, इसकी बुनियादी जाँच हेतु **flags और parameters** लिए जाते हैं।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Trading की अनुमति जाँचना

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

यहाँ account की एक integer property के लिए request की जाती है — यह flag बताता है कि trading की अनुमति है या नहीं।

* method asynchronous call करता है
* लौटाई गई value integer (`int`) होती है

आम तौर पर इस value को boolean flag की तरह इस्तेमाल किया जाता है:

* `0` — trading बंद है
* non-zero value — trading की अनुमति है

Method खुद इस value का **अर्थ नहीं निकालता** — यह केवल number लौटाता है।

---

### 2️⃣ Application logic में value का उपयोग

```python
if not trade_allowed:
    print("[ERROR] इस account पर trading की अनुमति नहीं है")
    return False
```

इस चरण में application का सामान्य logic शुरू होता है:

* `account_info_integer()` से मिली value को condition में इस्तेमाल किया जाता है
* trading बंद होने पर function का execution रोक दिया जाता है

यह फैसला पूरी तरह **low-level API की ज़िम्मेदारी से बाहर** है।

---

### 3️⃣ Leverage जाँचना

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

यहाँ उसी method को दूसरी बार call किया जाता है, लेकिन `property_id` अलग होता है।

ध्यान दें:

* हर call में **ठीक एक property** माँगी जाती है
* method values को cache नहीं करता
* हर value अलग से प्राप्त होती है

---

### 4️⃣ जाँच लागू करना

```python
if leverage < 1:
    print("[ERROR] leverage की setting अमान्य है")
    return False
```

मिली हुई value का सीधे उपयोग किया जाता है:

* उसकी तुलना अपेक्षित threshold से की जाती है
* value सही न हो तो execution रोक दिया जाता है

पिछले उदाहरण की तरह:

* method को नहीं पता कि कौन-सा leverage स्वीकार्य है
* value का अर्थ समझना call करने वाले code की ज़िम्मेदारी है

---

## सारांश

इस उदाहरण में `account_info_integer()` से integer account parameters प्राप्त किए जाते हैं।

Method को अलग-अलग `property_id` के साथ कई बार call किया जाता है; लौटाई गई values के आधार पर ही फैसले लेने का logic बनता है।

इस तरीके से:

* data प्राप्त करने और उसका अर्थ निकालने के काम अलग रख सकते हैं
* अलग-अलग strategies में low-level API दोबारा इस्तेमाल कर सकते हैं
* trading logic के व्यवहार को स्पष्ट रूप से नियंत्रित कर सकते हैं
