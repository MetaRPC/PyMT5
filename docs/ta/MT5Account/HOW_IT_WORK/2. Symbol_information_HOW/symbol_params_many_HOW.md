## symbol_params_many — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_params_many()` மூலம் pagination பயன்படுத்தி **எல்லா symbols-க்கான parameters-ஐப் பெறுவது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

பல வர்த்தகக் குறியீடுகளின் தரவை `symbol_params_many()` மூலம் தொகுதியாகப் பெறலாம். பட்டியல் நீளமாக இருக்கக்கூடும் என்பதால் API அதை **பக்கம் பக்கமாக** வழங்குகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `SymbolParamsManyRequest` object மூலம் request parameters வழங்கப்படுகின்றன
* pagination அமைப்புகள் request-இல் குறிப்பிடப்படுகின்றன
* ஒவ்வொரு call-லும் ஒரு பக்கத் தரவை method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — எல்லா பக்கங்களிலும் சுழலுதல்

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"பக்கம் {page_number}: {len(data.symbol_infos)} symbols பெறப்பட்டன")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"மொத்தம் {len(all_symbols)} symbols பெறப்பட்டன")
    return all_symbols
```

இந்த எடுத்துக்காட்டில், எல்லா பக்கங்களையும் வரிசையாகப் பெற loop-க்குள் `symbol_params_many()` பயன்படுத்தப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Pagination parameters-ஐத் தொடங்குதல்

```python
page_number = 0
items_per_page = 100
```

* `page_number` — பக்க எண்ணைக் குறிப்பிடுகிறது (எண்ணிக்கை `0`-இலிருந்து தொடங்கும்)
* `items_per_page` — ஒரு பக்கத்தில் அதிகபட்சமாக எத்தனை symbols இருக்கலாம் என்பதை நிர்ணயிக்கிறது

வேகம் மற்றும் தரவு அளவு ஆகியவற்றுக்கு இடையிலான சமநிலையைப் பொறுத்து user பக்க அளவைத் தேர்ந்தெடுக்கிறார்.

---

### 2️⃣ Request-ஐ உருவாக்குதல்

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Loop-இன் ஒவ்வொரு சுற்றிலும்:

* புதிய request object உருவாக்கப்படுகிறது
* தற்போதைய பக்கத்திற்கான parameters அதில் அமைக்கப்படுகின்றன

Method pagination நிலையைச் சேமிக்காது; பக்கங்களை நிர்வகிப்பது user code-இன் பொறுப்பு.

---

### 3️⃣ ஒரு பக்கத் தரவைப் பெறுதல்

```python
data = await account.symbol_params_many(request)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* server ஒரு பக்க symbols-ஐத் திருப்பித் தருகிறது
* response-இல் பின்வருவன இருக்கும்:

  * தற்போதைய பக்கத்திற்கான symbol parameters பட்டியல்
  * மொத்த symbols எண்ணிக்கை (`symbols_total`)

---

### 4️⃣ முடிவுகளைச் சேர்த்தல்

```python
all_symbols.extend(data.symbol_infos)
```

பெற்ற தரவு முழுப் பட்டியலுடன் சேர்க்கப்படுகிறது.

API பக்கங்களைத் தானாக ஒன்றிணைக்காது; user code-இல் இதைச் செய்ய வேண்டும்.

---

### 5️⃣ Loop-ஐ நிறுத்தும் நிபந்தனைகள்

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Loop பின்வரும் நிலையில் முடிவடைகிறது:

* சேகரிக்கப்பட்ட symbols எண்ணிக்கை மொத்த எண்ணிக்கையை எட்டும்போது

---

```python
if len(data.symbol_infos) == 0:
    break
```

கூடுதல் பாதுகாப்புச் சரிபார்ப்பு:

* server காலியான பக்கத்தைத் திருப்பினால்
* அடுத்த request-களை அனுப்புவதில் பயனில்லை

---

### 6️⃣ அடுத்த பக்கத்திற்குச் செல்லுதல்

```python
page_number += 1
```

தற்போதைய பக்கத்தைச் செயலாக்கிய பிறகு, எண்ணிக்கை உயர்த்தப்பட்டு loop தொடர்கிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`symbol_params_many()`**:

* symbol parameters கொண்ட ஒரு பக்கத்தைத் திருப்பித் தருகிறது
* மொத்த symbols எண்ணிக்கையைத் தெரிவிக்கிறது
* pagination-ஐ நிர்வகிப்பதில்லை
* தரவை ஒன்றிணைப்பதில்லை

**`get_all_symbols()`**:

* பக்க எண்களை நிர்வகிக்கிறது
* முடிவுகளைச் சேகரிக்கிறது
* எப்போது நிறுத்த வேண்டும் என்பதைத் தீர்மானிக்கிறது
* இறுதிப் பட்டியலை உருவாக்குகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, pagination கொண்ட குறைந்தநிலை method-களுடன் பணிபுரியும் வழக்கமான முறையைக் காட்டுகிறது:

> **பக்கத்தைக் கோருதல் → தரவைச் செயலாக்குதல் → நிபந்தனைகளைச் சரிபார்த்தல் → அடுத்த பக்கத்தைக் கோருதல்**

`symbol_params_many()` பக்கங்கள் வழியாகத் தரவை அணுக உதவுகிறது; சுழற்சி மற்றும் தரவை ஒன்றிணைக்கும் logic அனைத்தும் user code-இல் செயல்படுத்தப்படுகிறது.
