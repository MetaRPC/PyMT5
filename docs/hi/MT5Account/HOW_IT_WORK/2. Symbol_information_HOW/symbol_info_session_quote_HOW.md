## symbol_info_session_quote — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level asynchronous method `symbol_info_session_quote()` का उपयोग करके trading symbol के **quote sessions** प्राप्त करने का तरीका बताता है।

इस method से पता चलता है कि सप्ताह के किसी खास दिन terminal किसी symbol के **किस समय quotes प्रकाशित करता है**।

ध्यान दें:

* यह *quotes* के समय की बात है, trading उपलब्ध होने की नहीं
* सप्ताह के अलग-अलग दिनों में sessions अलग हो सकते हैं
* एक दिन में कई sessions हो सकते हैं

---

## Method का signature

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना होता है
* `symbol` — trading symbol का नाम (जैसे `"EURUSD"`)
* `day_of_week` — सप्ताह का खास दिन
* `session_index` — दिन के भीतर session का index (गिनती `0` से शुरू होती है)
* Method session के शुरू और खत्म होने का समय वाला object लौटाता है

---

## 🧩 Code Example — पूरे सप्ताह के quote sessions प्राप्त करना

```python
days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD के quote sessions:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} कोई session नहीं")
```

इस उदाहरण में सप्ताह के हर दिन के लिए **पहला quote session (`session_index = 0`)** माँगा जाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ सप्ताह के दिनों पर क्रम से जाना

```python
for day_enum, day_name in days.items():
```

Code सप्ताह के सभी दिनों पर क्रम से चलता है।

* API call में `day_enum` का उपयोग होता है
* `day_name` का उपयोग केवल formatted output में होता है

हर दिन को अलग-अलग process किया जाता है।

---

### 2️⃣ Quote session की जानकारी माँगना

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

इस चरण में एक asynchronous call किया जाता है।

Method इस सवाल का जवाब देता है:

> *क्या इस दिन इस symbol के लिए index 0 वाला quote session मौजूद है?*

अगर session मौजूद है:

* शुरू और खत्म होने के समय वाला object लौटता है

अगर उस समय कोई session नहीं है:

* Server error लौटाता है
* Control passes to `except`

---

### 3️⃣ Session time का format

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Session का शुरू और खत्म होने का समय **दिन की शुरुआत से बीते seconds की संख्या** के रूप में लौटता है।

`HH:MM` format में बदलने का पूरा काम user code में होता है।

API केवल raw time values लौटाता है।

---

### 4️⃣ Session की जानकारी दिखाना

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

अगर session मौजूद है:

* सप्ताह का दिन दिखाया जाता है
* Quotes का interval दिखाया जाता है

यह केवल data को दिखाने का तरीका है।

---

### 5️⃣ Session न मिलने की स्थिति संभालना

```python
except Exception:
    print(f"  {day_name:10s} कोई session नहीं")
```

अगर दिए गए दिन के लिए index `0` वाला quote session नहीं है:

* Exception को पकड़कर संभाला जाता है
* `कोई session नहीं` message दिखाया जाता है

Session न होना सामान्य स्थिति माना जाता है।

---

## सारांश

इस उदाहरण में `symbol_info_session_quote()` से trading symbol के quote sessions की जानकारी ली जाती है।

Method दिए गए weekday और index के लिए एक session का शुरू और खत्म होने का समय लौटाता है। दिनों पर loop चलाने, समय को format करने और session न मिलने की स्थिति संभालने का पूरा logic user code में रहता है।
