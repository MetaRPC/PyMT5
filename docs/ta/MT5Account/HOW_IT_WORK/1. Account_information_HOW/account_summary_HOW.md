## account_summary — செயல்படும் விதம்

---

## 📌 அறிமுகம்

இந்த எடுத்துக்காட்டு, கீழ்நிலை async செயல்முறையான `account_summary()` மூலம் **வர்த்தகக் கணக்கின் சுருக்கத் தகவலை** எப்படிப் பெறலாம் என்பதைக் காட்டுகிறது.

ஒரு குறிப்பிட்ட மதிப்பை மட்டும் வழங்கும் `account_info_*` method-களைப் போலல்லாமல், **தொடர்புடைய பல கணக்கு அளவுருக்களை ஒரே நேரத்தில்** பெற `account_summary()` பயன்படுகிறது.

இந்த method **ஒரு request** செய்து, முன்கூட்டியே தொகுக்கப்பட்ட கணக்கு state data கொண்ட object-ஐ வழங்குகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய குறிப்புகள்:

* இந்த method asynchronous; `await` உடன் அழைக்க வேண்டும்
* செயல்படும் காலத்தை `deadline` மற்றும் `cancellation_event` அளவுருக்கள் கட்டுப்படுத்துகின்றன
* இது ஒரு field-ஐ அல்ல, **பல மதிப்புகளின் தொகுப்பை** வழங்குவதால் `property_id` ஏற்காது

---

## 🧩 Code எடுத்துக்காட்டு — வர்த்தக risk-ஐ மதிப்பிடுதல்

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # risk காரணிகளைக் கணக்கிடுதல்
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # risk மதிப்பெண்
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # தற்போதைய நட்டத்தைச் சரிபார்த்தல்
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk மதிப்பீடு: {risk}")
    print(f"  Leverage அளவு: 1:{leverage}")
    print(f"  கணக்கு balance: ${balance:.2f}")
    print(f"  கணக்கு equity: ${equity:.2f}")

    return risk
```

இந்த எடுத்துக்காட்டில், கணக்கின் தற்போதைய நிலையைப் பெற்று வர்த்தக risk அளவை மதிப்பிட `account_summary()` பயன்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ கணக்குச் சுருக்கத் தரவைப் பெறுதல்

```python
summary = await account.account_summary()
```

இந்தப் படியில் ஒரு asynchronous request அனுப்பப்படுகிறது.

* method கணக்கின் முழு நிலையைப் பெறுகிறது
* முடிவு `summary` object-ஆக இருக்கும்
* தனித்தனி field-களைப் படிக்க API-ஐ மீண்டும் மீண்டும் அழைக்க வேண்டியதில்லை

இந்த வரிக்குப் பிறகு தேவையான data அனைத்தும் local-ஆகக் கிடைக்கும்.

---

### 2️⃣ summary-இலிருந்து மதிப்புகளைப் பிரித்தெடுத்தல்

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

இந்தப் படியில் server-ஐ அழைக்க வேண்டியதில்லை.

* `summary` வழக்கமான Python object ஆகும்
* மதிப்புகளை attribute-களாக அணுகலாம்
* field-களைப் படிப்பது உள்ளூர் செயல்பாடு

ஒவ்வொரு வரியும் ஏற்கெனவே பெறப்பட்ட account state snapshot-இலிருந்து தேவையான அளவுருவைப் பிரித்தெடுக்கிறது.

---

### 3️⃣ Leverage அடிப்படையில் தொடக்க risk மதிப்பீடு

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

risk மதிப்பிடும் application logic இங்கே தொடங்குகிறது.

* leverage மதிப்பு மட்டுமே பயன்படுத்தப்படுகிறது
* threshold மதிப்புகள் வரையறுக்கப்படுகின்றன
* அடிப்படை risk நிலை தேர்ந்தெடுக்கப்படுகிறது

இந்த threshold-கள் பயனர் logic-இன் பகுதி; API செயல்பாட்டுடன் தொடர்புடையவை அல்ல.

---

### 4️⃣ தற்போதைய நட்டத்தை கூடுதலாகச் சரிபார்த்தல்

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

இரண்டாவது சரிபார்ப்பு தொடக்க மதிப்பீட்டிற்கு துணையாக உள்ளது.

* தற்போதைய equity, balance-உடன் ஒப்பிடப்படுகிறது
* நட்டம் குறிப்பிடப்பட்ட threshold-ஐ மீறினால் risk அதிகரிக்கப்படுகிறது

இங்கே சிறப்பு விதிகள் ஏதுமின்றி வழக்கமான கணித ஒப்பீடு செய்யப்படுகிறது.

---

### 5️⃣ முடிவைக் காட்டி வழங்குதல்

```python
print(f"Risk மதிப்பீடு: {risk}")
...
return risk
```

function முடிவில்:

* இறுதி risk மதிப்பீடு காட்டப்படுகிறது
* risk நிலையின் string மதிப்பு திரும்ப வழங்கப்படுகிறது

இந்த முடிவை அடுத்து எப்படிப் பயன்படுத்துவது என்பதை அழைக்கும் code தீர்மானிக்கும்.

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், `account_summary()` **கணக்கு state snapshot**-ஐப் பெறும் மூலமாகப் பயன்படுத்தப்படுகிறது.

ஒரே API அழைப்பில் தொடர்புடைய அளவுருக்களைப் பெறலாம். பிறகு சேவையகத்துக்கு மீண்டும் கோரிக்கை அனுப்பாமல், உங்கள் நிரலிலேயே அவற்றைப் பகுப்பாய்வு செய்து முடிவெடுக்கலாம்.
