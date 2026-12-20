## order_modify — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

ஏற்கெனவே உள்ள order-இன் parameters-ஐ, குறிப்பாக pending order-இன் entry price-ஐ **மாற்ற**, கீழ்நிலைச் செயல்முறையான `order_modify()`-ஐ எப்படிப் பயன்படுத்துவது என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

புரிந்துகொள்ள வேண்டியவை:

* order **ஏற்கெனவே உள்ளது**
* அதற்கு `ticket` உள்ளது
* இந்த method புதிய order-ஐ **உருவாக்குவதில்லை**
* position-ஐ **திறப்பதில்லை**

முன்பு வைத்த order-ஐ தற்போதைய market நிலைக்கு ஏற்ப மாற்ற வேண்டியபோது இது பயன்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

முக்கிய அம்சங்கள்:

* இது asynchronous method
* உண்மையான trading செயல்பாட்டை மேற்கொள்கிறது
* `ticket` மூலம் இருக்கும் order-உடன் செயல்படுகிறது
* வெளிப்படையாகக் குறிப்பிடப்பட்ட parameters-ஐ **மட்டுமே** மாற்றுகிறது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Pending order விலையை மாற்றுதல்

```python
# தற்போதைய instrument விலையைப் பெறுதல்
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# புதிய விலையைக் கணக்கிடுதல் (market-ஐ விட 15 pips குறைவு)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Order modification request-ஐ உருவாக்குதல்
request = OrderModifyRequest(
    ticket=789012,      # ஏற்கெனவே உள்ள pending order-இன் ticket
    stop_loss=0,        # SL மாற்றப்படாது
    take_profit=0,      # TP மாற்றப்படாது
    price=new_price     # புதிய entry விலை
)

result = await account.order_modify(request)
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ தற்போதைய Market விலையைப் பெறுதல்

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

இந்த நிலையில்:

* அந்த symbol-இன் கடைசி tick கோரப்படுகிறது
* தற்போதைய Bid விலை பயன்படுத்தப்படுகிறது
* API trading logic இன்றி market தரவை மட்டும் திருப்புகிறது

புதிய order விலையைக் கணக்கிட இந்த விலை அடிப்படையாகப் பயன்படுகிறது.

---

### 2️⃣ நிலுவையில் உள்ள order-க்கான புதிய விலையைக் கணக்கிடுதல்

```python
new_price = current_bid - (15 * pip_size)
```

இது user-இன் trading logic:

* order தற்போதைய விலைக்குக் கீழே நகர்த்தப்படுகிறது
* BUY LIMIT-க்கான வழக்கமான சூழல்
* எவ்வளவு நகர்த்துவது (15 pips) என்பதை strategy நிர்ணயிக்கிறது

இந்தப் படியில் API பங்கேற்காது.

---

### 3️⃣ OrderModifyRequest-ஐ உருவாக்குதல்

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

முக்கிய அம்சங்கள்:

* `ticket` — மாற்றப்படும் order-இன் அடையாள எண்
* `price` parameter **மட்டுமே மாற்றப்படுகிறது**
* மாற்றமில்லாத SL மற்றும் TP parameters வெளிப்படையாகக் குறிப்பிடப்பட்டுள்ளன

`order_modify()` method எதையும் ஊகிப்பதில்லை; அனுப்பப்படாத parameters-ஐ மாற்றுவதுமில்லை.

---

### 4️⃣ Modification Command-ஐ அனுப்புதல்

```python
result = await account.order_modify(request)
```

இந்தக் கட்டத்தில்:

* trading command server-க்கு அனுப்பப்படுகிறது
* புதிய விலை செல்லுபடியாகிறதா என server சரிபார்க்கிறது
* broker கட்டுப்பாடுகளும் trading விதிகளும் கணக்கில் எடுத்துக்கொள்ளப்படுகின்றன

Order மாற்றப்படும் அல்லது செயல்பாடு நிராகரிக்கப்படும்.

---

### 5️⃣ செயல்பாட்டின் முடிவு

Response-இல் பின்வருவன இருக்கும்:

* செயல்பாட்டின் return code
* முடிவின் விளக்கம்
* புதுப்பிக்கப்பட்ட order தகவல்

முடிவை user code **கட்டாயம் சரிபார்க்க வேண்டும்**.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`order_modify()`**:

* order மாற்ற request-ஐ ஏற்கிறது
* server-இல் மாற்றங்களைச் செயல்படுத்த முயற்சிக்கிறது
* technical முடிவைத் திருப்புகிறது
* trading logic-ஐக் கணக்கிடுவதில்லை

**பயனர் code**:

* order-ஐ எப்போது, ஏன் மாற்ற வேண்டும் என முடிவுசெய்கிறது
* புதிய விலையைக் கணக்கிடுகிறது
* மாற்ற வேண்டிய parameters-ஐத் தேர்ந்தெடுக்கிறது
* செயல்பாட்டு முடிவைப் பகுப்பாய்வு செய்கிறது

---

## சுருக்கம்

ஏற்கெனவே உள்ள order parameters-ஐ **துல்லியமாக மாற்ற** `order_modify()` பயன்படுகிறது.

சரியான பயன்பாட்டு முறை:

> **market தரவைப் பெறுதல் → புதிய parameters-ஐக் கணக்கிடுதல் → modification-ஐ அனுப்புதல் → முடிவைச் சரிபார்த்தல்**

சந்தை நிலவரம் மாறும்போது நிலுவை ஆர்டர்களைத் தானாகச் சரிசெய்ய இந்தச் செயல்முறையைப் பயன்படுத்தலாம்.
