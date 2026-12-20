## account_info_integer — செயல்படும் விதம்

---

## 📌 அறிமுகம்

இந்த எடுத்துக்காட்டு, கீழ்நிலை async செயல்முறையான `account_info_integer()` மூலம் **integer கணக்குப் பண்புகளை** எப்படிப் பெறலாம் என்பதைக் காட்டுகிறது.

வர்த்தக அனுமதி, leverage, கணக்கின் உள்நுழைவு எண், வர்த்தக முறை போன்ற முழு எண் மதிப்புகளை MetaTrader-லிருந்து இந்தச் செயல்முறை பெறுகிறது.

`account_info_double()` போலல்லாமல், இந்த method எப்போதும் **integer (`int`)** மதிப்பையே வழங்குகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**முக்கிய குறிப்புகள்:**

* இந்த method asynchronous; `await` உடன் அழைக்கப்படுகிறது.
* கணக்கில் எந்த integer பண்பைக் கோர வேண்டும் என்பதை `property_id` குறிப்பிடுகிறது.
* call செயல்பாட்டின் நேர வரம்பையும் ரத்துசெய்வதையும் `deadline`, `cancellation_event` கட்டுப்படுத்துகின்றன.
* முடிவு வழக்கமான Python `int` ஆகத் திரும்பும்.

---

## 🧩 Code எடுத்துக்காட்டு — வர்த்தகத்திற்கு முன் கணக்கைச் சரிபார்த்தல்

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # கணக்கில் trading அனுமதி உள்ளதா எனச் சரிபார்த்தல்
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[பிழை] இந்தக் கணக்கில் trading முடக்கப்பட்டுள்ளது")
        return False

    # leverage சரியாக அமைக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[பிழை] தவறான leverage அமைப்பு")
        return False

    print(f"[OK] கணக்கு வர்த்தகத்திற்குத் தயார் (Leverage: 1:{leverage})")
    return True
```

இந்த எடுத்துக்காட்டில், வர்த்தகத்திற்குக் கணக்கு தயாராக உள்ளதா என்பதை அடிப்படையாகச் சரிபார்க்கத் தேவையான **flag-கள் மற்றும் அளவுருக்களின்** மூலமாக `account_info_integer()` பயன்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ வர்த்தக அனுமதியைச் சரிபார்த்தல்

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

இங்கே, வர்த்தகத்திற்கு அனுமதி உள்ளதா என்பதைக் காட்டும் flag-ஆகிய ஒரு integer கணக்குப் பண்புக்காக request செய்யப்படுகிறது.

* method asynchronous call செய்கிறது
* திரும்ப வரும் மதிப்பு integer (`int`) ஆகும்

நடைமுறையில், இந்த மதிப்பு boolean flag-ஆகப் பயன்படுத்தப்படுகிறது:

* `0` — வர்த்தகம் முடக்கப்பட்டுள்ளது
* பூஜ்ஜியமல்லாத மதிப்பு — வர்த்தகத்திற்கு அனுமதி உண்டு

இந்த method இந்த மதிப்பை **தானாகப் பொருள் கொள்ளாது**; எண்ணை மட்டும் வழங்கும்.

---

### 2️⃣ பயன்பாட்டு logic-இல் மதிப்பைப் பயன்படுத்துதல்

```python
if not trade_allowed:
    print("[பிழை] இந்தக் கணக்கில் trading முடக்கப்பட்டுள்ளது")
    return False
```

இந்தக் கட்டத்தில் பயன்பாட்டின் வழக்கமான logic தொடங்குகிறது:

* `account_info_integer()`-இலிருந்து கிடைத்த மதிப்பு ஒரு condition-இல் பயன்படுத்தப்படுகிறது
* வர்த்தகம் முடக்கப்பட்டிருந்தால் function செயல்பாடு நிறுத்தப்படுகிறது

இந்த முடிவு **low-level API-யின் பொறுப்புக்கு முற்றிலும் வெளியே உள்ளது**.

---

### 3️⃣ Leverage-ஐச் சரிபார்த்தல்

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

இங்கே அதே method-ஐ வேறொரு `property_id` உடன் இரண்டாவது முறையாக அழைக்கிறோம்.

கவனிக்கவும்:

* ஒவ்வொரு call-லும் **ஒரு பண்பு மட்டுமே** கோரப்படுகிறது
* method மதிப்புகளை cache செய்யாது
* ஒவ்வொரு மதிப்பும் தனித்தனியாகப் பெறப்படுகிறது

---

### 4️⃣ சரிபார்ப்பைப் பயன்படுத்துதல்

```python
if leverage < 1:
    print("[பிழை] தவறான leverage அமைப்பு")
    return False
```

பெறப்பட்ட மதிப்பு நேரடியாகப் பயன்படுத்தப்படுகிறது:

* எதிர்பார்க்கப்படும் threshold-உடன் ஒப்பிடப்படுகிறது
* மதிப்பு தவறாக இருந்தால் செயல்பாடு நிறுத்தப்படுகிறது

முந்தையதைப் போலவே:

* எந்த leverage ஏற்றுக்கொள்ளத்தக்கது என்பதை method அறியாது
* மதிப்பைப் பொருள் கொள்வது அதை அழைக்கும் code-இன் பொறுப்பு

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், `account_info_integer()` integer கணக்கு அளவுருக்களைப் பெறும் எளிய மூலமாகப் பயன்படுத்தப்படுகிறது.

வேறுபட்ட `property_id`-களுடன் method பலமுறை அழைக்கப்படுகிறது; திரும்பிய மதிப்புகளின் அடிப்படையில் முடிவெடுக்கும் logic அமைக்கப்படுகிறது.

இந்த அணுகுமுறை உதவுவது:

* data பெறுதலையும் அதைப் பொருள் கொள்வதையும் தனித்தனியாக வைத்தல்
* வெவ்வேறு strategy-களில் low-level API-ஐ மீண்டும் பயன்படுத்துதல்
* trading logic-இன் நடத்தையைத் தெளிவாகக் கட்டுப்படுத்துதல்
