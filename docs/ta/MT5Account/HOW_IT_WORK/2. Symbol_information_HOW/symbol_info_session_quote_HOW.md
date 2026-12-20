## symbol_info_session_quote — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_session_quote()`-ஐப் பயன்படுத்தி trading symbol-இன் **quote sessions-ஐப் பெறுவது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

வாரத்தின் ஒரு குறிப்பிட்ட நாளில், குறிப்பிட்ட symbol-க்கு **எந்த நேரங்களில் terminal quotes வெளியிடுகிறது** என்பதை அறிய இந்த method பயன்படுகிறது.

கவனிக்க:

* இது *quotes* பற்றியது; trading செய்ய முடியுமா என்பதைப் பற்றியது அல்ல
* வாரத்தின் நாளைப் பொறுத்து sessions மாறலாம்
* ஒரே நாளில் பல sessions இருக்கலாம்

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்க வேண்டும்
* `symbol` — trading symbol-இன் பெயர் (எ.கா., `"EURUSD"`)
* `day_of_week` — வாரத்தின் குறிப்பிட்ட நாள்
* `session_index` — அன்றைய session-இன் index (எண்ணிக்கை `0`-இலிருந்து தொடங்கும்)
* session தொடங்கும் மற்றும் முடியும் நேரங்களைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — வாரத்தின் quote sessions அனைத்தையும் பெறுதல்

```python
days = {
    market_info_pb2.SUNDAY: "ஞாயிறு",
    market_info_pb2.MONDAY: "திங்கள்",
    market_info_pb2.TUESDAY: "செவ்வாய்",
    market_info_pb2.WEDNESDAY: "புதன்",
    market_info_pb2.THURSDAY: "வியாழன்",
    market_info_pb2.FRIDAY: "வெள்ளி",
    market_info_pb2.SATURDAY: "சனி"
}

print("EURUSD-க்கான Quote Sessions:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Session இல்லை")
```

இந்த எடுத்துக்காட்டில், வாரத்தின் ஒவ்வொரு நாளுக்கும் **முதல் quote session (`session_index = 0`)** கோரப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ வாரத்தின் நாட்களில் ஒவ்வொன்றாகச் செல்லுதல்

```python
for day_enum, day_name in days.items():
```

இந்த code வாரத்தின் எல்லா நாட்களிலும் வரிசையாகச் செல்கிறது.

* API-ஐ அழைக்க `day_enum` பயன்படுகிறது
* வடிவமைக்கப்பட்ட output-இல் காட்டுவதற்கு மட்டும் `day_name` பயன்படுகிறது

ஒவ்வொரு நாளும் தனித்தனியாகச் செயலாக்கப்படுகிறது.

---

### 2️⃣ Quote session-ஐக் கோருதல்

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

இந்த நிலையில் asynchronous request அனுப்பப்படுகிறது.

இந்த method பின்வரும் கேள்விக்குப் பதிலளிக்கிறது:

> *இந்த நாளில், இந்த symbol-க்கு index 0 கொண்ட quote session உள்ளதா?*

Session இருந்தால்:

* தொடக்க மற்றும் முடிவு நேரங்களைக் கொண்ட object திரும்பும்

Session இல்லாவிட்டால்:

* server error-ஐத் திருப்பும்
* செயல்பாடு `except` பகுதிக்குச் செல்லும்

---

### 3️⃣ Session நேரத்தின் வடிவம்

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Session-இன் தொடக்கமும் முடிவும் **நாளின் தொடக்கத்திலிருந்து கணக்கிடப்படும் விநாடிகளின் எண்ணிக்கையாக** கிடைக்கும்.

அதை `HH:MM` வடிவமாக மாற்றுவது முழுவதும் user code-இல் செய்யப்படுகிறது.

API raw நேர மதிப்புகளை மட்டுமே திருப்பித் தருகிறது.

---

### 4️⃣ Session தகவலைக் காட்டுதல்

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Session இருந்தால்:

* வாரத்தின் நாள் காட்டப்படும்
* quote interval காட்டப்படும்

இது தரவைப் பார்ப்பதற்கான காட்சி வடிவம் மட்டுமே.

---

### 5️⃣ Session இல்லாததை கையாளுதல்

```python
except Exception:
    print(f"  {day_name:10s} Session இல்லை")
```

கொடுக்கப்பட்ட நாளில் index `0` கொண்ட quote session இல்லாவிட்டால்:

* exception கையாளப்படும்
* `Session இல்லை` என்ற செய்தி காட்டப்படும்

Session இல்லாதது இயல்பான நிலையாகக் கருதப்படுகிறது.

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், trading symbol-இன் quote sessions பற்றிய தகவலைப் பெற `symbol_info_session_quote()` பயன்படுகிறது.

கொடுத்த நாளுக்கும் இட எண்ணுக்கும் உரிய விலை அமர்வின் தொடக்க, முடிவு நேரங்களைச் செயல்முறை வழங்கும். ஒவ்வொரு நாளையும் சரிபார்ப்பது, நேரத்தை வடிவமைப்பது, அமர்வு இல்லாதபோது என்ன செய்வது ஆகியவற்றை உங்கள் நிரல் கையாள வேண்டும்.
