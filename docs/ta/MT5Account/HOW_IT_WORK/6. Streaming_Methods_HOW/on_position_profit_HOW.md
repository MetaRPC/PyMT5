## on_position_profit — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

திறந்திருக்கும் positions-இன் profit மாறும்போது **நிகழ்நேரத்தில் எதிர்வினையாற்றவும்**, குறிப்பிட்ட நிபந்தனை நிறைவேறும்போது தானாக trading செயல்பாடுகளைச் செய்யவும் கீழ்நிலை ஸ்ட்ரீமிங் செயல்முறையான `on_position_profit()`-ஐ எப்படிப் பயன்படுத்துவது என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

இங்கு logical take-profit செயல்படுத்தப்படுகிறது:

> position-இன் profit குறிப்பிட்ட மதிப்பை எட்டினால், position தானாக மூடப்படும்.

இந்த எடுத்துக்காட்டில் நிரல் லாபப் புதுப்பிப்புகளைப் படித்து எப்போது மூடுவது என்பதைத் தீர்மானிக்கிறது. சேவையகத்தில் அமைக்கும் Take Profit தனியாகச் செயல்படும்.

---

## செயல்முறையின் கையொப்பம்

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; streaming முறையில் (`async for`) பயன்படுத்தப்படுகிறது
* ஒரே முறை அழைக்கப்படுவது அல்ல; காலப்போக்கில் செயல்படுகிறது
* முழுமையான நிலை snapshot-ஐ அல்ல, **updates-ஐ** திருப்பித் தருகிறது
* trading முடிவுகளை எடுக்காது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Profit இலக்கை எட்டும்போது தானாக Take Profit செய்தல்

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[வெற்றி] Position #{pos.ticket} மூடப்பட்டது")
            else:
                print(f"[தோல்வி] குறியீடு: {result.returned_code}")
                print(f"விளக்கம்: {result.returned_code_description}")
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Profit Update Stream-இல் Subscribe செய்தல்

```python
async for update in account.on_position_profit(...):
```

இந்தக் கட்டத்தில்:

* profit updates-க்கான subscription உருவாக்கப்படுகிறது
* server குறிப்பிட்ட இடைவெளியில் தரவை அனுப்புகிறது
* வெளிப்படையாக நிறுத்தும் வரை loop இயங்கும்

இது வழக்கமான request அல்ல; **stream** ஆகும்.

---

### 2️⃣ Update இடைவெளி

```python
interval_ms=500
```

இந்த parameter பின்வருவனவற்றை அமைக்கிறது:

* server-ஐச் சோதிக்கும் இடைவெளி
* தரவு புதிதாக இருப்பதற்கும் load அளவுக்கும் இடையிலான சமநிலை

இந்த method "market event ஏற்பட்டவுடன்" செயல்படுவதில்லை; குறிப்பிட்ட இடைவெளியில் செயல்படுகிறது.

---

### 3️⃣ காலியான Updates-ஐ வடிகட்டுதல்

```python
ignore_empty=True
```

இது செயல்படுத்தப்பட்டால்:

* மாற்றமில்லாத frames தவிர்க்கப்படும்
* அர்த்தமுள்ள events மட்டும் user code-க்கு கிடைக்கும்

இதனால் செயலாக்கம் எளிமையாகி தேவையற்ற தகவல் குறையும்.

---

### 4️⃣ மாறிய Positions-உடன் மட்டும் பணிபுரிதல்

```python
for pos in update.updated_positions:
```

கவனிக்க:

* ஒவ்வொரு update-லும் எல்லா positions-உம் வருவதில்லை
* profit மாறிய positions மட்டும் வரும்
* இது வழக்கமான event-driven முறை

---

### 5️⃣ User நிபந்தனையைச் சரிபார்த்தல்

```python
if pos.profit >= target_profit:
```

இங்கு **user business logic** செயல்படுகிறது:

* target profit என்றால் என்ன என்பதை API அறியாது
* மதிப்புகளை API ஒப்பிடுவதில்லை
* நிகழ்ந்தவற்றை மட்டும் API தெரிவிக்கிறது

---

### 6️⃣ Trading செயல்பாட்டைத் தொடங்குதல்

```python
result = await account.order_close(close_req)
```

நிபந்தனை நிறைவேறும்போது:

* position-ஐ மூடும் command அனுப்பப்படுகிறது
* account நிலை மாறக்கூடும்
* உண்மையான trading செயல்பாடு நடைபெறுகிறது

---

### 7️⃣ Close முடிவைச் சரிபார்த்தல்

```python
if result.returned_code == 10009:
```

தானாக மூடும் செயல்பாடும்:

* இயல்பாகவே வெற்றி எனக் கருதப்படுவதில்லை
* முடிவைச் சரிபார்க்க வேண்டும் (code 10009 = வெற்றிகரமான execution)
* server-ஆல் நிராகரிக்கப்படலாம்

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`on_position_profit()`**:

* profit update stream-ஐ வழங்குகிறது
* முடிவுகளை எடுப்பதில்லை
* positions-ஐ மூடுவதில்லை

**`order_close()`**:

* trading செயல்பாட்டை மேற்கொள்கிறது
* position-ஐ மூட முயற்சிக்கிறது
* முடிவைத் திருப்புகிறது

**பயனர் code**:

* target profit-ஐ அமைக்கிறது
* மூட வேண்டுமா என முடிவெடுக்கிறது
* event-ஐச் செயல்பாட்டுடன் இணைக்கிறது

---

## கட்டமைப்பு முறை

இந்த எடுத்துக்காட்டு அடிப்படையான ஒரு முறையைக் காட்டுகிறது:

> **stream → நிபந்தனை → செயல்பாடு**

அல்லது trading strategy மொழியில்:

> **கவனித்தல் → தூண்டுதல் → செயல்படுத்துதல்**

---

## சுருக்கம்

`on_position_profit()` method **நிலை மாற்றங்களுக்கு எதிர்வினையாற்றும் position கட்டுப்பாட்டிற்காக** உருவாக்கப்பட்டுள்ளது.

இது பின்வருவன போன்ற தனிப்பயன் நிர்வாக உத்திகளை உருவாக்க உதவுகிறது:

* take-profit
* trailing logic
* risk அடிப்படையிலான exits

ஆனால் இது முடிவெடுக்கும் mechanism ஆக இல்லாமல், குறைந்தநிலைத் தரவு மூலமாகவே இருக்கும்.
