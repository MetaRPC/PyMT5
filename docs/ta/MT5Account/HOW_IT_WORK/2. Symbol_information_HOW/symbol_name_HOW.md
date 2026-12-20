## symbol_name — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_name()` மூலம் **index அடிப்படையில் trading symbol பெயர்களைப் பெறுவது**, மேலும் error-handling உடன் அவற்றின் பட்டியலைப் பாதுகாப்பாக உருவாக்குவது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

`symbol_name()` method எளிமையானது — கொடுக்கப்பட்ட index-க்கான symbol பெயரைத் திருப்பித் தரும். ஆனால் நடைமுறையில் இது பெரும்பாலும் `symbols_total()` உடன் இணைத்து, loop-க்குள் பயன்படுத்தப்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `index` — symbol-இன் index (எண்ணிக்கை `0`-இலிருந்து தொடங்கும்)
* symbol பட்டியல் எங்கிருந்து எடுக்கப்படுகிறது என்பதை `selected` தீர்மானிக்கிறது:

  * `True` — Market Watch-இல் உள்ள symbols மட்டும்
  * `False` — கிடைக்கக்கூடிய எல்லா symbols-உம்
* symbol பெயரைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Symbol பட்டியலைப் பாதுகாப்பாகப் பெறுதல்

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Index {i}-இல் உள்ள symbol-ஐப் பெறுவதில் error: {e}")
                continue

        print(f"{total} symbols-இல் {len(symbols)} வெற்றிகரமாகப் பெறப்பட்டன")

    except Exception as e:
        print(f"Symbol எண்ணிக்கையைப் பெறுவதில் error: {e}")

    return symbols
```

இந்த எடுத்துக்காட்டு, symbol பட்டியலில் பிழைகளைச் சமாளித்தபடி சுழல்வதற்கான முறையைக் காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Symbol எண்ணிக்கையைப் பெறுதல்

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

இந்த நிலையில்:

* தனியான குறைந்தநிலை call செய்யப்படுகிறது
* மொத்த symbols எண்ணிக்கையை server திருப்பித் தருகிறது
* இந்த மதிப்பு loop-இன் எல்லையாகப் பயன்படுகிறது

இந்த படி இல்லாமல் `symbol_name()`-ஐச் சரியாகப் பயன்படுத்த முடியாது.

---

### 2️⃣ Index-களில் சுழலுதல்

```python
for i in range(total):
```

கிடைக்கக்கூடிய எல்லா index-களிலும் code சுழல்கிறது:

* ஒவ்வொரு index-உம் ஒரு symbol-ஐக் குறிக்கும்
* வரிசையை server தீர்மானிக்கிறது

Index-கள் symbol-களுக்கான நிலையான அடையாளங்கள் அல்ல.

---

### 3️⃣ Index மூலம் Symbol பெயரைப் பெறுதல்

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* கொடுக்கப்பட்ட index-க்கான symbol பெயரை server திருப்பித் தருகிறது
* அந்தப் பெயர் `symbol_data.name` field-இல் கிடைக்கும்

இந்த method symbol பற்றிய கூடுதல் தகவலைத் தராது.

---

### 4️⃣ உள்ளூரில் Error-ஐ கையாளுதல்

```python
except Exception as e:
    print(f"Index {i}-இல் உள்ள symbol-ஐப் பெறுவதில் error: {e}")
    continue
```

இங்கு முக்கியமான பாதுகாப்பு logic செயல்படுத்தப்பட்டுள்ளது:

* ஒரு symbol-ஐப் பெறுவதில் ஏற்படும் error முழுச் செயல்முறையையும் நிறுத்தாது
* சிக்கலுள்ள index மட்டும் தவிர்க்கப்படும்
* loop தொடர்ந்து இயங்கும்

பெரிய symbol பட்டியல்களுடன் பணிபுரியும்போது இது மிகவும் பயனுள்ளது.

---

### 5️⃣ Symbol எண்ணிக்கையைப் பெறுவதில் ஏற்பட்ட Error-ஐ கையாளுதல்

```python
except Exception as e:
    print(f"Symbol எண்ணிக்கையைப் பெறுவதில் error: {e}")
```

மொத்த symbols எண்ணிக்கையைப் பெற முடியாவிட்டால்:

* தொடர்ந்து சுழல முடியாது
* function காலியான பட்டியலைத் திருப்பும்

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`symbol_name()`**:

* index-க்கான symbol பெயரைத் திருப்பித் தருகிறது
* மொத்த symbols எண்ணிக்கை தெரியாது
* பட்டியலில் சுழல்வதை நிர்வகிப்பதில்லை
* சுழற்சியில் ஏற்படும் error-களை கையாள்வதில்லை

**`get_symbols_safe()`**:

* symbols எண்ணிக்கையைப் பெறுகிறது
* loop-ஐ நிர்வகிக்கிறது
* error-களைக் கையாளுகிறது
* இறுதிப் பட்டியலை உருவாக்குகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, index அடிப்படையிலான குறைந்தநிலை method-களுடன் பணிபுரியும் வழக்கமான முறையைக் காட்டுகிறது:

> **எண்ணிக்கையைப் பெறுதல் → சுழலுதல் → error-களைக் கையாளுதல் → முடிவைச் சேகரித்தல்**

`symbol_name()` கொடுத்த இடத்திலுள்ள பெயரை மட்டும் வழங்குகிறது. பட்டியல் முழுவதையும் சுற்றிப் பார்ப்பதையும் பிழைகளைக் கையாள்வதையும் உங்கள் நிரலில் எழுத வேண்டும்.
