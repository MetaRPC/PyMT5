## symbols_total — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbols_total()` மூலம் **trading symbols எண்ணிக்கையைப் பெற்று**, அதன் அடிப்படையில் Market Watch பயன்பாட்டைக் கணக்கிடுவது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

`symbols_total()` மொத்த symbols எண்ணிக்கை என்ற numeric மதிப்பை மட்டுமே திருப்பித் தருகிறது. பகுப்பாய்வும் விளக்கமும் அனைத்தும் user code-இல் செய்யப்படுகின்றன.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `selected_only=True` — Market Watch-இல் உள்ள symbols மட்டும் எண்ணப்படும்
* `selected_only=False` — server-இல் கிடைக்கும் எல்லா symbols-உம் எண்ணப்படும்
* `total` என்ற numeric மதிப்பைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Market Watch பயன்பாட்டைக் கணக்கிடுதல்

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch பயன்பாடு:")
    print(f"  {total} symbols-இல் {used} பயன்படுத்தப்படுகின்றன ({usage_pct:.1f}%)")

    return result
```

மொத்தக் குறியீடுகளின் எண்ணிக்கையையும் Market Watch எண்ணிக்கையையும் ஒப்பிட, இந்த எடுத்துக்காட்டு இரண்டு வெவ்வேறு உள்ளீடுகளுடன் செயல்முறையை அழைக்கிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ மொத்த Symbols எண்ணிக்கையைப் பெறுதல்

```python
all_data = await account.symbols_total(selected_only=False)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* platform-இல் கிடைக்கும் எல்லா symbols-இன் எண்ணிக்கையையும் server திருப்பித் தருகிறது
* அந்த மதிப்பு `all_data.total` field-இல் கிடைக்கும்

---

### 2️⃣ Market Watch Symbols எண்ணிக்கையைப் பெறுதல்

```python
mw_data = await account.symbols_total(selected_only=True)
```

இங்கு வேறொரு தரவுத் தொகுப்புக்காக method மீண்டும் பயன்படுத்தப்படுகிறது:

* Market Watch-இல் சேர்க்கப்பட்ட symbols மட்டும் எண்ணப்படுகின்றன
* முடிவும் `mw_data.total` field-இல் கிடைக்கும்

---

### 3️⃣ Numeric மதிப்புகளைப் பெறுதல்

```python
total = all_data.total
used = mw_data.total
```

இந்த நிலையில்:

* API இனி பயன்படுத்தப்படுவதில்லை
* Python-இல் எண்களுடன் வழக்கமான செயல்பாடுகள் தொடர்கின்றன

---

### 4️⃣ பயன்பாட்டு சதவீதத்தைக் கணக்கிடுதல்

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

பயனர் code:

* பூஜ்ஜியத்தால் வகுப்பதைத் தடுக்கிறது
* Market Watch-இல் சேர்க்கப்பட்டுள்ள symbols-இன் சதவீதத்தைக் கணக்கிடுகிறது

---

### 5️⃣ முடிவை உருவாக்குதல்

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` எண்ணிக்கையை மட்டும் திருப்பித் தருகிறது; முடிவின் அமைப்பு முழுவதும் user code-இல் உருவாக்கப்படுகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`symbols_total()`**:

* symbol எண்ணிக்கையைத் திருப்பித் தருகிறது
* மதிப்புகளை ஒப்பிடுவதில்லை
* சதவீதத்தைக் கணக்கிடுவதில்லை
* முடிவுகளுக்கு வருவதில்லை

**`calculate_mw_usage()`**:

* வெவ்வேறு arguments உடன் method-ஐ அழைக்கிறது
* முடிவுகளை ஒப்பிடுகிறது
* கணக்கீடுகளைச் செய்கிறது
* புள்ளிவிவரங்களை உருவாக்குகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, குறைந்தநிலை API-யுடன் பணிபுரியும் எளியதானாலும் முக்கியமான முறையைக் காட்டுகிறது:

> **numeric மதிப்புகளைப் பெறுதல் → கணக்கிடுதல் → முடிவைப் புரிந்துகொள்ளுதல்**

`symbols_total()` அடிப்படைத் தரவை வழங்குகிறது; பகுப்பாய்வும் முடிவுகளும் அனைத்தும் user code-இல் இருக்கும்.
