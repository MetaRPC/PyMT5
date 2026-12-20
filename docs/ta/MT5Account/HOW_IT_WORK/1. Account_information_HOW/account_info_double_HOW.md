## account_info_double — செயல்படும் விதம்

---

## 📌 அறிமுகம்

இந்த எடுத்துக்காட்டு, கீழ்நிலை async செயல்முறையான `account_info_double()` மூலம் **கணக்கின் குறிப்பிட்ட எண் மதிப்புப் பண்பை** எப்படிப் பெறலாம் என்பதைக் காட்டுகிறது.

இந்தச் செயல்முறை floating-point எண்ணாகச் சேமிக்கப்பட்ட **ஒரு கணக்கு மதிப்பை மட்டும்** பெறுவதற்காக வடிவமைக்கப்பட்டுள்ளது (எ.கா., balance, equity, margin level).

இது **ஒரு request** செய்து, **`float` வகையைச் சேர்ந்த ஒரு மதிப்பை** வழங்குகிறது.

இந்த method aggregation, validation, trading logic ஆகிய எதையும் மேற்கொள்ளாது.

எளிமையாகச் சொன்னால்:

> இந்த method *"இந்த எண் கணக்குப் பண்பைத் தாருங்கள்"* என்று மட்டும் கேட்கிறது
> அதன் முடிவை வழக்கமான Python `float` ஆகத் தருகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**முக்கிய குறிப்புகள்:**

* இந்த method **asynchronous**; இதை `await` உடன் அழைக்க வேண்டும்.
* எந்தக் கணக்குப் பண்பைக் கோர வேண்டும் என்பதை `property_id` குறிப்பிடுகிறது.
* call செயல்பாட்டின் நேர வரம்பையும் ரத்துசெய்வதையும் `deadline`, `cancellation_event` கட்டுப்படுத்துகின்றன.
* திரும்ப வரும் மதிப்பு வழக்கமான Python `float` ஆகும்.

---

## 🧩 Code எடுத்துக்காட்டு — வர்த்தகத்திற்கு முன் margin level-ஐச் சரிபார்த்தல்

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"மார்ஜின் அளவு: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

இந்த எடுத்துக்காட்டில், வர்த்தகங்களைத் திறப்பதற்கு முன் செய்யும் எளிய பாதுகாப்புச் சரிபார்ப்புக்கான **அடிப்படைப் பகுதியாக** `account_info_double()` பயன்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ செயல்முறையை அழைத்தல்

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

இந்த வரி கணக்கின் ஒரு எண் பண்புக்காக **ஒரு request** செய்கிறது.

* எந்த மதிப்பைப் பெற வேண்டும் என்பதை `ACCOUNT_MARGIN_LEVEL` குறிப்பிடுகிறது
* terminal-இன் பதிலுக்காக method asynchronous-ஆகக் காத்திருக்கிறது
* செயல்பாடு வெற்றியடைந்தால் `float` திரும்ப வரும்

இந்தக் கட்டத்தில்:

* validation எதுவும் செய்யப்படாது
* மதிப்புக்கு எந்தப் பொருளும் வழங்கப்படாது
* terminal வழங்கிய எண்ணே மாற்றமின்றித் திரும்ப வரும்

---

### 2️⃣ கிடைத்த மதிப்பைப் பயன்படுத்துதல்

```python
print(f"மார்ஜின் அளவு: {margin_level:.2f}%")
```

திரும்பிய மதிப்பு **வழக்கமான Python எண்** ஆகும்.

* protobuf object-கள் இல்லை
* nested structure-கள் இல்லை
* கூடுதல் data parsing தேவையில்லை

இந்த மதிப்பை உடனே கணக்கீடுகள், log-கள் அல்லது condition-களில் பயன்படுத்தலாம்.

---

### 3️⃣ பயன்பாட்டு விதிகளைச் செயல்படுத்துதல்

```python
if margin_level < min_level:
    raise ValueError(...)
```

எண் மதிப்பு கிடைத்ததும், **பயன்பாட்டின் வழக்கமான logic** தொடங்குகிறது.

இந்த எடுத்துக்காட்டில்:

* `margin_level` என்பது `account_info_double()` வழங்கிய மதிப்பு
* `min_level` என்பது strategy logic அல்லது risk management வரையறுக்கும் threshold

இந்த code இரண்டு எண்களை ஒப்பிட்டு முடிவெடுக்கிறது:

* margin level ஏற்றுக்கொள்ளத்தக்க அளவுக்குக் கீழே இருந்தால் செயல்பாடு நிறுத்தப்படும்
* நிபந்தனை பூர்த்தியானால் function வெற்றிகரமாக முடியும்

பொறுப்பின் எல்லையைப் புரிந்துகொள்வது அவசியம்:

* `account_info_double()` **எண்ணை மட்டும் வழங்குகிறது**
* மதிப்பை ஒப்பிடுதல், பொருள் கொள்ளுதல், அதற்கேற்ப செயல்படுதல் ஆகியவை **API-யின் பொறுப்பு அல்ல**

கீழ்நிலைச் செயல்முறையிலிருந்து தேவையான மதிப்பைப் பெறுங்கள். அதைப் பயன்படுத்தி உங்கள் வர்த்தக உத்திக்கான விதிகளை நிரலில் எழுதலாம்.

---

## இந்தச் செயல்முறை என்ன செய்கிறது?

* கணக்கின் **ஒரு எண் பண்பைக்** கோருகிறது
* **ஒரு asynchronous call** செய்கிறது
* **`float` வகையிலான ஒரு மதிப்பை** வழங்குகிறது

வழக்கமான பயன்பாடுகள்:

* balance-ஐச் சரிபார்த்தல்
* equity-ஐக் கண்காணித்தல்
* margin மற்றும் free margin-ஐக் கட்டுப்படுத்துதல்
* risk management நிபந்தனைகள்


---

## சுருக்கம்

* `account_info_double()` என்பது எண் கணக்குப் பண்புகளைப் பெறும் **low-level getter** ஆகும்.
* ஒவ்வொரு call-லும் **ஒரு பண்பை மட்டுமே** பெறுகிறது.
* இந்த method பயன்படுத்தத் தயாரான **Python `float` மதிப்பை** வழங்குகிறது.
* முடிவெடுக்கும் logic அனைத்தும் இதை அழைக்கும் code-இல் இருக்கும்.
