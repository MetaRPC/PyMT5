## order_check — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

Server-க்கு உண்மையாக அனுப்புவதற்கு முன் trade request செயல்படுத்த முடியுமா என்பதைச் **சரிபார்க்க**, கீழ்நிலைச் செயல்முறையான `order_check()`-ஐ எப்படிப் பயன்படுத்துவது என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

இந்த method, trade செய்வதற்கு முன் validation செய்யும் கட்டத்தில் பயன்பட்டு, முக்கியமான கேள்விக்குப் பதிலளிக்கிறது:

> "தற்போதைய சூழ்நிலையில் இத்தகைய trade-ஐ server ஏற்குமா?"

கவனிக்க: `order_check()` **trade-ஐத் திறப்பதில்லை**, **account நிலையை மாற்றுவதுமில்லை**. சரிபார்ப்பிற்காக மட்டுமே பயன்படுத்தப்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

முக்கிய அம்சங்கள்:

* இது asynchronous method
* கிட்டத்தட்ட முழுமையான trade request-ஐ ஏற்கிறது
* server பக்கத்தில் validation செய்கிறது
* order உருவாக்குவதில்லை; funds-ஐ reserve செய்வதுமில்லை

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — பல Volume மதிப்புகளைச் சரிபார்த்தல்

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD BUY-க்கான volume-களைச் சரிபார்க்கிறது:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ சாத்தியமான Volume-களில் சுழலுதல்

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

இங்கு user code:

* சாத்தியமான position அளவுகளை வரையறுக்கிறது
* எவை ஏற்கப்படும் என முன்கூட்டியே அறியாது
* `order_check()`-ஐ சரிபார்ப்புக் கருவியாகப் பயன்படுத்துகிறது

---

### 2️⃣ Trade Request-ஐ உருவாக்குதல்

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

கவனிக்க:

* request அமைப்பு உண்மையான order-ஐ ஒத்திருக்கிறது
* முக்கியமான parameters அனைத்தும் அமைக்கப்படுகின்றன
* இது திட்டமிட்ட trade; உண்மையான trade அல்ல

---

### 3️⃣ Server பக்கத்தில் Order-ஐச் சரிபார்த்தல்

```python
result = await account.order_check(request)
```

இந்தக் கட்டத்தில் server பின்வருவனவற்றைச் சரிபார்க்கிறது:

* parameter-கள் சரியானவையா
* போதுமான funds உள்ளனவா
* broker-இன் trading கட்டுப்பாடுகள்
* தற்போதைய market நிலை
* செயல்படுத்த முடியுமா (filling, deviation)

Account நிலை மாறாது.

---

### 4️⃣ Validation முடிவைப் பகுப்பாய்வு செய்தல்

```python
result.mql_trade_check_result.returned_code
```

விளக்கம்:

* `0` — order-ஐச் செயல்படுத்தலாம்
* பூஜ்ஜியமல்லாத மதிப்பு — order நிராகரிக்கப்படும்

கூடுதலாகத் திரும்புபவை:

* கணக்கிடப்பட்ட margin
* trade-க்குப் பிறகு இருக்கும் free margin
* நிராகரிப்புக்கான காரணத்தை விளக்கும் text comment

---

### 5️⃣ ஏற்றுக்கொள்ளக்கூடிய Volume வரம்பைக் கண்டறிதல்

Volume-களில் சுழல்வதன் மூலம் user code:

* அதிகபட்சமாக ஏற்கக்கூடிய volume-ஐக் கண்டறிகிறது
* எந்த இடத்தில் நிராகரிப்பு தொடங்குகிறது எனப் பார்க்கிறது
* வரம்புக்கான துல்லியமான காரணத்தைப் பெறுகிறது

உண்மையான trading-க்கு முன் இது இறுதிக் கட்டமாகும்.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`order_check()`**:

* server-இல் trade request-ஐச் சரிபார்க்கிறது
* technical validation முடிவைத் திருப்புகிறது
* trading முடிவுகளை எடுக்காது

**பயனர் code**:

* trade parameters-ஐ அமைக்கிறது
* volume-களில் சுழல்கிறது
* முடிவை விளக்குகிறது
* order-ஐ அனுப்பலாமா என முடிவுசெய்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, trading-க்கு முன் செய்யக்கூடிய கடைசி பாதுகாப்பான படியைக் காட்டுகிறது:

> **செயல்படுத்த முடியுமா எனச் சரிபார்த்தல் → முடிவைப் பகுப்பாய்வு செய்தல் → முடிவெடுத்தல்**

`order_send()` மூலம் ஆர்டர் அனுப்புவதற்கு முன், அதன் அளவுருக்களை `order_check()` மூலம் சரிபார்க்கலாம். வர்த்தக அளவு மாறும்போதும் தானியங்கி வர்த்தகத்திலும் இது பயன்படும்.
