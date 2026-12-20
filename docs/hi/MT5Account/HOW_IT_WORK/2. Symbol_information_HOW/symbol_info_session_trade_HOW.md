## symbol_info_session_trade — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level asynchronous method `symbol_info_session_trade()` से **मौजूदा समय में symbol पर trading की अनुमति है या नहीं** पता करने का तरीका बताता है।

Quote session से अलग, trading session एक दूसरा सवाल बताता है:

> *क्या इस समय इस symbol पर **trades खोल और बंद** सकते हैं?*

Order भेजने से पहले आम तौर पर यह safety check किया जाता है।

---

## Method का signature

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `symbol` — trading symbol name
* `day_of_week` — जिस weekday का trading session जाँचना है
* `session_index` — दिन के भीतर trading session का index (गिनती `0` से शुरू होती है)
* Method trading session के शुरू और खत्म होने के समय वाला object लौटाता है

---

## 🧩 Code Example — अभी trading की अनुमति है या नहीं, जाँचना

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

इस उदाहरण में method का उपयोग मौजूदा समय में **एक trading session** की जाँच के लिए किया गया है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ आज सप्ताह का कौन-सा दिन है, पता करना

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

यहाँ API call के लिए data तैयार किया जाता है।

* `datetime.weekday()` `0` (Monday) से `6` (Sunday) तक की संख्या लौटाता है
* MT5 में `DayOfWeek` enum के values इस प्रकार हैं:

  * `0` — Sunday
  * `1` — Monday
  * …

Code value को `symbol_info_session_trade()` method के अपेक्षित format में बदलता है।

---

### 2️⃣ Trading session की जानकारी माँगना

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

इस चरण में एक asynchronous call किया जाता है।

Method इस सवाल का जवाब देता है:

> *क्या इस दिन इस symbol के लिए index 0 वाला trading session मौजूद है?*

अगर session मौजूद है:

* Trading शुरू और खत्म होने के समय वाला object लौटता है

अगर session मौजूद नहीं है:

* Server error लौटाता है
* Control `except` block में चला जाता है

---

### 3️⃣ मौजूदा समय को API format में बदलना

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Trading session का समय **दिन की शुरुआत से बीते seconds की संख्या** के रूप में लौटता है।

मौजूदा समय की session boundaries से सही तुलना करने के लिए इसे उसी format में बदला जाता है।

---

### 4️⃣ समय session के interval में है या नहीं, जाँचना

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

यह इस उदाहरण की मुख्य जाँच है।

* मौजूदा समय trading session के अंदर हो
* तो trading की अनुमति मानी जाती है

मौजूदा समय interval से बाहर हो तो trading बंद मानी जाती है।

---

### 5️⃣ Trading session न मिलने की स्थिति संभालना

```python
except Exception:
    return False
```

If:

* Trading session मौजूद न हो
* उस दिन trading न होती हो
* Session index मौजूद न हो

Function `False` लौटाता है।

Trading session न होना सामान्य स्थिति माना जाता है。

---

## सारांश

इस उदाहरण में `symbol_info_session_trade()` से जाँचा जाता है कि मौजूदा समय में symbol पर trading की अनुमति है या नहीं।

Method एक trading session की time boundaries लौटाता है। मौजूदा समय पता करने, तुलना और नतीजे का अर्थ समझने का पूरा logic user code में होता है।
