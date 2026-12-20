## symbol_info_string — செயல்முறை விளக்கம் (SYMBOL_PATH)

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_string()` மூலம் symbol-இன் string property-ஐப் பெற்று, application code-இல் அதை parse செய்வது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

MetaTrader terminal-இன் Market Watch hierarchy-யில் symbol எங்கு உள்ளது என்பதை விவரிக்கும் `SYMBOL_PATH` property இங்கு பயன்படுத்தப்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்க வேண்டும்
* `symbol` — trading symbol-இன் பெயர்
* `property` — symbol-இல் எந்த string property-ஐப் பெற வேண்டும் என்பதைக் குறிப்பிடுகிறது
* string property மதிப்பைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Symbol path-ஐப் பெற்று பிரித்தல்

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol-இன் Path: {path}")
print(f"அடுக்கமைப்பு: {' > '.join(folders)}")
```

இந்த எடுத்துக்காட்டில், `symbol_info_string()` மூலம் symbol path பெறப்படுகிறது; பின்னர் அந்த string தனித்தனி நிலைகளாகப் பிரிக்கப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Symbol-இன் string property-ஐக் கோருதல்

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* symbol பெயரும் string property வகையும் terminal-க்கு அனுப்பப்படுகின்றன
* response object திரும்பப் பெறப்படுகிறது

இந்த method மதிப்பைத் தானாகப் புரிந்துகொள்வதில்லை; symbol-உடன் தொடர்புடைய string-ஐ மட்டும் திருப்பித் தருகிறது.

---

### 2️⃣ மதிப்பைப் பெறுதல்

```python
path = result.value
```

இங்கு:

* `result.value` — வழக்கமான Python string
* எடுத்துக்காட்டு மதிப்பு:

```
Forex\\Majors\\EURUSD
```

இந்த வரிக்குப் பிறகு API செயல்பாடு முடிந்துவிடுகிறது; அடுத்ததாக உள்ளூரில் உள்ள மதிப்பு மட்டுமே பயன்படுத்தப்படுகிறது.

---

### 3️⃣ String-ஐ நிலைகளாகப் பிரித்தல்

```python
folders = path.split("\\")
```

நிலைகளைப் பிரிக்கும் குறியீடு `\\`.

இதன் முடிவாக string-களின் பட்டியல் கிடைக்கும்:

```python
["Forex", "Majors", "EURUSD"]
```

String-ஐப் பிரிக்கும் பணி முழுவதும் user code-இல் நடக்கிறது.

---

### 4️⃣ எளிதில் படிக்கக்கூடிய வடிவம்

```python
print(f"அடுக்கமைப்பு: {' > '.join(folders)}")
```

இந்த படி API-யுடன் தொடர்புடையதல்ல.

இது பின்வருவனவற்றுக்காக மட்டுமே தேவைப்படுகிறது:

* hierarchy-யைத் திரையில் காட்ட
* பிழைதிருத்தம் செய்ய
* interface-இல் காட்ட

---

## SYMBOL_PATH என்பதன் பொருள்

MetaTrader terminal-இன் Market Watch கோப்பமைப்பில் வர்த்தகக் குறியீடு எங்கு உள்ளது என்பதை `SYMBOL_PATH` உரை மதிப்பு தெரிவிக்கிறது.

Path-இன் கடைசி உருப்படி எப்போதும் symbol-ஐக் குறிக்கும்; அதற்கு முந்தைய உருப்படிகள் அது காட்டப்படும் group-களைக் குறிக்கும்.

எடுத்துக்காட்டாக:

```
Forex\\Majors\\EURUSD
```

என்பதன் பொருள்:

> `EURUSD` symbol, `Forex` group-க்குள் உள்ள `Majors` group-இல் அமைந்துள்ளது

---

## முக்கியக் குறிப்பு

`SYMBOL_PATH` அமைப்பு:

* ஒரே மாதிரியாக நிர்ணயிக்கப்படவில்லை
* broker-ஐப் பொறுத்து மாறலாம்
* நிலைகளின் ஆழம் மாறுபடலாம்

எனவே, path-ஐ கட்டாயமான வடிவமாகக் கருதாமல், **விளக்கத்திற்கான metadata**-வாகக் கருத வேண்டும்.

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், symbol-இன் string property-ஐப் பெற்று application code-இல் parse செய்ய `symbol_info_string()` பயன்படுகிறது.

Method string-ஐ விளக்கம் சேர்க்காமல் திருப்பித் தருகிறது; மதிப்பை ஆய்வு செய்து பயன்படுத்தும் logic முழுவதும் user code-இலேயே இருக்கும்.
