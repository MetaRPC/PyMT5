## positions_total — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `positions_total()` மூலம் account-இல் தற்போது **எத்தனை open positions உள்ளன** என்பதைப் பெற்று, குறிப்பிட்ட இலக்கு எண்ணிக்கையுடன் ஒப்பிடுவது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

இந்தச் சூழல் risk management மற்றும் trading நிலைக் கட்டுப்பாட்டில் வழக்கமாகப் பயன்படுகிறது:

* அதிகபட்ச positions எண்ணிக்கையை வரையறுத்தல்
* குறிப்பிட்ட எண்ணிக்கையிலான trades-ஐப் பராமரித்தல்
* account அளவுக்கு மீறிப் பயன்படுத்தப்படுகிறதா எனக் கட்டுப்படுத்தல்

இந்த method தற்போதைய நிலையைப் பெறுவதற்காக மட்டுமே பயன்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* filters அல்லது parameters ஏற்காது
* **open positions எண்ணிக்கையை மட்டும்** திருப்பித் தரும்
* சரிபார்ப்போ ஒப்பீடோ செய்வதில்லை

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Position எண்ணிக்கையை இலக்குடன் ஒப்பிடுதல்

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] இலக்கு எண்ணிக்கையே உள்ளது: {current} positions")
    elif difference > 0:
        print(f"[INFO] இலக்கை விட {abs(difference)} அதிகம் ({current}/{target_positions})")
    else:
        print(f"[INFO] இலக்கை விட {abs(difference)} குறைவு ({current}/{target_positions})")

    return result
```

குறிப்பிட்ட வரம்புடன் trading நிலையை ஒப்பிட்டு நடைமுறையில் சரிபார்க்கும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ தற்போதைய Position எண்ணிக்கையைப் பெறுதல்

```python
data = await account.positions_total()
current = data.total_positions
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* **open** positions எண்ணிக்கையை server திருப்பித் தருகிறது
* கூடுதல் தகவல் எதுவும் அனுப்பப்படுவதில்லை

இந்த method வரலாற்றை அல்ல, தற்போதைய நிலையைத் தருகிறது.

---

### 2️⃣ இலக்கு மதிப்புடன் ஒப்பிடுதல்

```python
difference = current - target_positions
```

இங்கிருந்து user logic தொடங்குகிறது:

* இலக்கு மதிப்பிலிருந்து உள்ள வேறுபாடு கணக்கிடப்படுகிறது
* நேர்மறை மதிப்பு வரம்பை மீறுவதைக் குறிக்கும்
* எதிர்மறை மதிப்பு positions எண்ணிக்கை போதவில்லை என்பதைக் குறிக்கும்

---

### 3️⃣ Status-ஐ உருவாக்குதல்

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status முழுவதும் user code-ஆல் தீர்மானிக்கப்படுகிறது:

* `exact` — தற்போதைய எண்ணிக்கை இலக்குடன் பொருந்துகிறது
* `above` — தேவையானதை விட positions அதிகம்
* `below` — தேவையானதை விட positions குறைவு

API முடிவுக்கு விளக்கம் அளிப்பதில்லை.

---

### 4️⃣ முடிவுக்கு எதிர்வினையாற்றுதல்

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

இந்த நிலையில்:

* முடிவு எடுக்கப்படுகிறது
* log பதிவு செய்யப்படுகிறது
* தேவைப்பட்டால் trading logic-ஐ இங்கு சேர்க்கலாம் (positions-ஐ மூடுதல் / திறத்தல்)

---

### 5️⃣ ஒருங்கிணைக்கப்பட்ட முடிவைத் திருப்புதல்

```python
return result
```

ஏற்கெனவே விளக்கம் அளிக்கப்பட்ட நிலையை விவரிக்கும் structure-ஐ function திருப்பித் தருகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`positions_total()`**:

* open positions எண்ணிக்கையை மட்டும் திருப்பித் தருகிறது
* “இலக்கு” அல்லது “வரம்பு” என்பதன் பொருளை அறியாது
* முடிவுகளை எடுப்பதில்லை

**பயனர் code**:

* இலக்கு மதிப்பை அமைக்கிறது
* தற்போதைய நிலையை இலக்குடன் ஒப்பிடுகிறது
* முடிவை விளக்குகிறது
* அடுத்த செயல்பாடுகளை மேற்கொள்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, எளிமையானதானாலும் முக்கியமான நிலைக் கட்டுப்பாட்டு முறையைக் காட்டுகிறது:

> **தற்போதைய மதிப்பைப் பெறுதல் → இலக்குடன் ஒப்பிடுதல் → முடிவெடுத்தல்**

`positions_total()` கணக்கில் தற்போது எத்தனை நிலைகள் திறந்துள்ளன என்பதை வழங்குகிறது. அந்த எண்ணிக்கையை எப்படிப் பயன்படுத்துவது என்பதை உங்கள் நிரல் தீர்மானிக்கும்.
