## order_send — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

முடிவைக் கையாளுதல் மற்றும் retry logic உடன், server-க்கு trading order-ஐ **உண்மையாக அனுப்ப**, கீழ்நிலைச் செயல்முறையான `order_send()`-ஐ எப்படிப் பயன்படுத்துவது என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

முழு trading செயல்முறையிலும் `order_send()` முக்கியமான கட்டம்:

* இதற்கு முன் கணக்கீடுகளும் சரிபார்ப்புகளும் செய்யப்படுகின்றன
* இதற்குப் பிறகு account நிலை மாறக்கூடும்

இந்த இடத்தில்தான் trading முடிவு செயல்பாடாக மாறுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

முக்கிய அம்சங்கள்:

* இது asynchronous method
* உண்மையான trading செயல்பாட்டை மேற்கொள்கிறது
* order-ஐ server-க்கு அனுப்புகிறது
* execution முடிவைத் திருப்புகிறது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Retry logic உடன் Order அனுப்புதல்

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[முயற்சி {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[வெற்றி] {attempt}-வது முயற்சியில் order செயல்படுத்தப்பட்டது")
        print(f"பரிவர்த்தனை: #{result.deal}, Price: {result.price}")
        break
    else:
        print(f"[தோல்வி] குறியீடு: {result.returned_code}")
        print(f"காரணம்: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Trading Request-ஐ உருவாக்குதல்

```python
request = OrderSendRequest(...)
```

இந்தக் கட்டத்தில்:

* முழுமையான trading order உருவாக்கப்படுகிறது
* தேவையான parameters அனைத்தும் குறிப்பிடப்படுகின்றன
* எதிர்கால trade-ஐ request முழுமையாக விவரிக்கிறது

உண்மையான trading-இலும் இதே object பயன்படுத்தப்படும்.

---

### 2️⃣ Order-ஐ Server-க்கு அனுப்புதல்

```python
result = await account.order_send(request)
```

ஒவ்வொரு call-இலும்:

* request trading server-க்கு அனுப்பப்படுகிறது
* server order-ஐச் செயல்படுத்த முயற்சிக்கிறது
* execution முடிவு திரும்புகிறது

கவனிக்க: exception ஏற்படாதது மட்டும் வெற்றி எனப் பொருளல்ல.

---

### 3️⃣ Execution முடிவைச் சரிபார்த்தல்

```python
result.returned_code
```

Return code செயல்பாட்டின் முடிவைக் குறிப்பிடுகிறது:

* `10009` — order வெற்றிகரமாகச் செயல்படுத்தப்பட்டது
* வேறு எந்த மதிப்பும் — நிராகரிப்பு

மேலும், server பின்வருவனவற்றைத் திருப்புகிறது:

* deal எண் (`deal`)
* execution விலை (`price`)
* நிராகரிப்புக்கான காரணத்தின் text விளக்கம்

---

### 4️⃣ மீண்டும் முயற்சிக்கும் முறை

```python
for attempt in range(...)
```

எப்போது மீண்டும் முயல்வது என்பதை இந்த எடுத்துக்காட்டில் அழைக்கும் நிரலே தீர்மானிக்கிறது. இங்கே மீண்டும் முயல்வதற்கான முடிவு, MT5 வழங்கிய `returned_code` மதிப்பை அடிப்படையாகக் கொண்டது. `TradeOutcomeUnknownError` ஏற்பட்டால் ஆர்டர் ஏற்கெனவே நிறைவேறியிருக்கலாம். அதே கோரிக்கையை அனுப்பும் முன் ஆர்டரின் நிலையைச் சரிபாருங்கள்.

* API தானாக மீண்டும் முயற்சிப்பதில்லை
* எத்தனை முறை முயற்சிப்பது என்பதை user தீர்மானிக்கிறார்
* முயற்சிகளுக்கு இடையில் இடைவேளை வைக்கப்படுகிறது

இதனால் மாறிவரும் market நிலைகளுக்கு ஏற்ப மாற்றியமைக்கலாம்.

---

### 5️⃣ Loop-ஐ முடித்தல்

பின்வரும் நிலையில் loop முடிவடைகிறது:

* order வெற்றிகரமாகச் செயல்படுத்தப்படும்போது
* அல்லது எல்லா முயற்சிகளும் முடிந்த பிறகு

இரண்டு நிலைகளிலும் செயல்பாட்டின் முடிவு என்ன என்பதை user code துல்லியமாக அறியும்.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`order_send()`**:

* trading order-ஐ அனுப்புகிறது
* server-இல் அதைச் செயல்படுத்த முயற்சிக்கிறது
* technical முடிவைத் திருப்புகிறது
* வெற்றிக்கு உத்தரவாதம் தருவதில்லை
* மீண்டும் முயற்சிப்பதில்லை

**பயனர் code**:

* trading முடிவை உருவாக்குகிறது
* retry strategy-ஐ வரையறுக்கிறது
* முடிவைப் பகுப்பாய்வு செய்கிறது
* மீண்டும் அனுப்புவதால் ஏற்படும் risk-ஐ நிர்வகிக்கிறது

---

## சுருக்கம்

`order_send()` method trading செயல்முறையின் இறுதிக் கட்டம்:

> **கணக்கீடு → சரிபார்ப்பு → அனுப்புதல் → முடிவு**

சரியான பயன்பாட்டில் எப்போதும் பின்வருவன இடம்பெற வேண்டும்:

* `returned_code`-ஐச் சரிபார்த்தல்
* நிராகரிப்புகளைக் கையாளுதல்
* retry முயற்சிகளைப் பொறுப்புடன் நிர்வகித்தல்

இந்த அணுகுமுறை உண்மையான market நிலைகளில் trading system-களை உறுதியானதாகவும் கணிக்கக்கூடியதாகவும் ஆக்குகிறது.
