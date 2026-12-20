## account_info_string — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण दिखाता है कि low-level asynchronous method `account_info_string()` से **trading account की string property** कैसे प्राप्त करें।

इस method से MetaTrader में string के रूप में मौजूद values माँगी जाती हैं, जैसे server का नाम, account का नाम, deposit currency और अन्य text parameters।

यह method **एक request** करता है और **एक string value (`str`)** लौटाता है।

---

## Method Signature

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना ज़रूरी है
* `property_id` बताता है कि **कौन-सी string property** माँगनी है
* `deadline` और `cancellation_event` execution का समय नियंत्रित करते हैं
* नतीजा सामान्य Python string (`str`) के रूप में लौटता है

---

## 🧩 Server connection की पुष्टि का उदाहरण

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server} से connection है, जबकि अपेक्षित server {expected_server} है")
        return False

    print(f"[OK] पुष्टि हुई: {server} से connection स्थापित है")
    return True
```

इस उदाहरण में `account_info_string()` से server का नाम लिया जाता है, फिर जाँचा जाता है कि account अपेक्षित trading environment से जुड़ा है या नहीं।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ String property माँगना

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

इस चरण में account की एक string property माँगी जाती है।

* `ACCOUNT_SERVER` बताता है कि **कौन-सी value प्राप्त करनी है**
* Method response का asynchronous रूप से इंतज़ार करता है
* नतीजा सामान्य Python string होता है

यहाँ ये काम **नहीं** होते:

* String के content की validation नहीं होती
* Uppercase/lowercase एकसमान नहीं किए जाते
* Value का अर्थ नहीं निकाला जाता

Method terminal से मिली text value को सीधे लौटा देता है।

---

### 2️⃣ मिली हुई string का उपयोग

```python
if server.lower() != expected_server.lower():
```

Value मिलने के बाद application का logic शुरू होता है।

इस उदाहरण में:

* `server` — terminal से मिला वास्तविक server name
* `expected_server` — user या strategy के अनुसार अपेक्षित server name

तुलना में uppercase/lowercase का फर्क न पड़े, इसलिए दोनों values को lowercase में बदला जाता है।

---

### 3️⃣ जाँच के नतीजे के अनुसार कार्रवाई

```python
print(f"[WARNING] {server} से connection है, जबकि अपेक्षित server {expected_server} है")
return False
```

अगर server का नाम मेल नहीं खाता:

* Warning दिखाई जाती है
* Function `False` लौटाता है

यह application code में लिया गया फैसला है। `account_info_string()` method खुद:

* यह नहीं जानता कि कौन-सा server सही माना जाएगा
* Connection सही है या नहीं, इसका फैसला नहीं करता

---

```python
print(f"[OK] पुष्टि हुई: {server} से connection स्थापित है")
return True
```

अगर server का नाम मेल खाता है:

* पुष्टि का संदेश दिखाया जाता है
* Function `True` लौटाता है

---

## सारांश

इस उदाहरण में `account_info_string()` से account की string parameters प्राप्त की जाती हैं।

Method एक string value लौटाता है; जाँच और नतीजे के अनुसार कार्रवाई का पूरा logic call करने वाले code में रहता है।
