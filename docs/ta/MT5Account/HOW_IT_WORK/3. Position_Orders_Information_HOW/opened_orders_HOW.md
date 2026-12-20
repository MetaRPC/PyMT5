## opened_orders — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `opened_orders()` மூலம் **trading account-இன் தற்போதைய நிலையைப் பெறுவது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்:

* pending orders பட்டியல்
* open positions பட்டியல்

Account-ஐக் கண்காணிக்கவும், trading நிலையைத் திரையில் காட்டவும், அடுத்த முடிவுகளை எடுக்கவும் இந்த method பயன்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `sort_mode` **pending orders-இன் வரிசையை மட்டும்** பாதிக்கிறது
* positions வரிசைப்படுத்தப்படாமல் திரும்பும்
* ஒருங்கிணைக்கப்பட்ட தற்போதைய நிலை object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Open orders மற்றும் positions-ஐப் பெறுதல்

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"நிலுவை orders: {len(data.opened_orders)}")
print(f"திறந்த positions: {len(data.position_infos)}")

# Positions-ஐக் காட்டுதல்
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Orders-ஐக் காட்டுதல்
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

கூடுதல் filtering அல்லது மாற்றங்கள் செய்யாமல் முடிவுடன் பணிபுரியும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ opened_orders Method-ஐ அழைத்தல்

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* account-இன் தற்போதைய trading நிலையை server உருவாக்குகிறது
* தரவு ஒரே object-ஆகத் திரும்புகிறது

இந்த object **ஒரு குறிப்பிட்ட நேரத்திலான நிலையின் snapshot** ஆகும்.

---

### 2️⃣ முடிவின் அமைப்பு

Response-இல் ஒன்றுக்கொன்று தனித்த இரண்டு பட்டியல்கள் உள்ளன:

```python
data.opened_orders     # Pending orders
data.position_infos    # திறந்த positions
```

இவை அடிப்படையிலேயே வெவ்வேறு வகையானவை:

* positions — ஏற்கெனவே திறக்கப்பட்ட trades
* orders — செயல்படுத்தப்படுவதற்காகக் காத்திருக்கும் instructions

ஒரே account நிலையைப் பிரதிபலிப்பதால் இவை இரண்டும் ஒன்றாகத் திரும்புகின்றன.

---

### 3️⃣ Orders மற்றும் Positions எண்ணிக்கையைப் பெறுதல்

```python
len(data.opened_orders)
len(data.position_infos)
```

இங்கு:

* பட்டியல்களை server ஏற்கெனவே உருவாக்கியுள்ளது
* client அவற்றின் உருப்படிகளை மட்டும் எண்ணுகிறது

இந்த method தரவை filter செய்யவோ மறைக்கவோாது.

---

### 4️⃣ Open Positions-இல் சுழலுதல்

```python
for pos in data.position_infos:
```

Positions பட்டியலின் ஒவ்வொரு உருப்படியிலும் பின்வருவது போன்ற fields இருக்கும்:

* `ticket` — position அடையாள எண்
* `symbol` — வர்த்தகக் கருவி
* `volume` — position அளவு
* `price_open` — திறந்த விலை
* `profit` — தற்போதைய லாபம் அல்லது இழப்பு

பயனர் code:

* தேவையான fields-ஐத் தேர்ந்தெடுக்கிறது
* output-ஐ வடிவமைக்கிறது
* எது முக்கியம் என முடிவுசெய்கிறது

---

### 5️⃣ Pending Orders-இல் சுழலுதல்

```python
for order in data.opened_orders:
```

நிலுவையில் உள்ள orders:

* தற்போதைய profit-ஐக் கொண்டிருக்காது
* `volume`-க்குப் பதிலாக `volume_initial`-ஐப் பயன்படுத்தும்
* positions-இலிருந்து தனியாக இருக்கும்

இரண்டு வேறுபட்ட பட்டியல்களை method ஏன் திருப்புகிறது என்பதை இது விளக்குகிறது.

---

### 6️⃣ sort_mode Parameter-இன் பங்கு

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

கவனிக்க:

* வரிசைப்படுத்தல் **pending orders-க்கு மட்டுமே** பொருந்தும்
* positions வரிசைப்படுத்தப்படுவதில்லை
* வரிசைப்படுத்தலை server செய்கிறது

ஏற்கெனவே வரிசைப்படுத்தப்பட்ட orders பட்டியலை client பெறுகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`opened_orders()`**:

* orders மற்றும் positions-இன் தற்போதைய நிலையைத் திருப்பித் தருகிறது
* server பக்கத்தில் தரவை ஒருங்கிணைக்கிறது
* அவற்றை filter செய்யவோ பகுப்பாய்வு செய்யவோாது
* trading முடிவுகளை எடுக்காது

**பயனர் code**:

* எந்த fields-ஐப் பயன்படுத்த வேண்டும் என முடிவுசெய்கிறது
* தரவை எப்படிக் காட்ட வேண்டும் என நிர்ணயிக்கிறது
* அடுத்து என்ன செயல்பாடுகளைச் செய்ய வேண்டும் எனத் தீர்மானிக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, ஒருங்கிணைந்த முடிவுகளை வழங்கும் குறைந்தநிலை method-களுடன் பணிபுரியும் அடிப்படை முறையைக் காட்டுகிறது:

> **நிலையின் snapshot-ஐப் பெறுதல் → தரவைப் பிரித்துப் புரிந்துகொள்ளுதல் → முடிவெடுத்தல்**

`opened_orders()` தற்போதைய ஆர்டர்களையும் திறந்த வர்த்தக நிலைகளையும் வழங்குகிறது. அவற்றைப் பகுப்பாய்வு செய்து அடுத்து என்ன செய்வது என்பதை உங்கள் நிரல் தீர்மானிக்கும்.
