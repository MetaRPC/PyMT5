## symbol_info_session_trade — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_session_trade()` மூலம், **தற்போது ஒரு symbol-க்கு trading அனுமதிக்கப்பட்டுள்ளதா** என்பதை அறியும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

Quote sessions-இலிருந்து மாறுபட்டு, trading sessions வேறொரு கேள்விக்குப் பதிலளிக்கின்றன:

> *இந்த symbol-க்கு இப்போது **trades-ஐத் திறக்கவும் மூடவும்** முடியுமா?*

Orders அனுப்புவதற்கு முன் செய்யப்படும் வழக்கமான பாதுகாப்புச் சரிபார்ப்பு இது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `symbol` — trading symbol-இன் பெயர்
* `day_of_week` — trading session-ஐச் சரிபார்க்க வேண்டிய வார நாள்
* `session_index` — அன்றைய trading session-இன் index (`0`-இலிருந்து தொடங்கும்)
* trading session-இன் தொடக்க மற்றும் முடிவு நேரங்களைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — இப்போது Trading அனுமதிக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # ஞாயிறு
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

இந்த எடுத்துக்காட்டில், தற்போதைய நேரத்தில் **ஒரு trading session** சரிபார்க்கப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ தற்போதைய வார நாளைக் கண்டறிதல்

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

API call-க்குத் தேவையான தரவு இங்கு தயாரிக்கப்படுகிறது.

* `datetime.weekday()` திங்கள் `0` முதல் ஞாயிறு `6` வரை எண்ணைத் தருகிறது
* MT5-இன் `DayOfWeek` enum-இல்:

  * `0` — ஞாயிறு
  * `1` — திங்கள்
  * …

`symbol_info_session_trade()` எதிர்பார்க்கும் வடிவத்திற்கு ஏற்றவாறு code இந்த மதிப்பை மாற்றுகிறது.

---

### 2️⃣ Trading session-ஐக் கோருதல்

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

இந்த நிலையில் ஒரு asynchronous request அனுப்பப்படுகிறது.

Method பின்வரும் கேள்விக்குப் பதிலளிக்கிறது:

> *இந்த நாளில், இந்த symbol-க்கு index 0 கொண்ட trading session உள்ளதா?*

Session இருந்தால்:

* trading தொடங்கும் மற்றும் முடியும் நேரங்களைக் கொண்ட object கிடைக்கும்

Session இல்லாவிட்டால்:

* server error-ஐத் திருப்பும்
* செயல்பாடு `except` பகுதிக்குச் செல்லும்

---

### 3️⃣ தற்போதைய நேரத்தை API வடிவத்திற்கு மாற்றுதல்

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Trading session நேரம் **நாளின் தொடக்கத்திலிருந்து விநாடிகளின் எண்ணிக்கையாக** கிடைக்கும்.

தற்போதைய நேரத்தை session எல்லைகளுடன் சரியாக ஒப்பிட, அதே வடிவத்திற்கு மாற்றுகிறோம்.

---

### 4️⃣ நேரம் session வரம்புக்குள் உள்ளதா எனச் சரிபார்த்தல்

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

இந்த எடுத்துக்காட்டின் முக்கியச் சரிபார்ப்பு இதுவே.

* தற்போதைய நேரம் trading session-க்குள் இருந்தால்
* trading அனுமதிக்கப்பட்டதாகக் கருதப்படும்

நேரம் அந்த வரம்புக்கு வெளியே இருந்தால் trading மூடப்பட்டிருக்கும்.

---

### 5️⃣ Trading session இல்லாததை கையாளுதல்

```python
except Exception:
    return False
```

பின்வரும் நிலைகளில்:

* trading session இல்லாதபோது
* அந்த நாள் trading நாள் இல்லாதபோது
* குறிப்பிட்ட session index இல்லாதபோது

function `False`-ஐத் திருப்பும்.

Trading session இல்லாதது இயல்பான நிலையாகக் கருதப்படுகிறது.

---

## சுருக்கம்

தற்போதைய நேரத்தில் அந்த symbol-க்கு trading அனுமதிக்கப்பட்டுள்ளதா என்பதைச் சரிபார்க்க `symbol_info_session_trade()` பயன்படுகிறது.

கொடுத்த வர்த்தக அமர்வின் தொடக்க, முடிவு நேரங்களைச் செயல்முறை வழங்குகிறது. தற்போதைய நேரம் அந்த இடைவெளிக்குள் வருகிறதா என்பதை உங்கள் நிரல் சரிபார்க்க வேண்டும்.
