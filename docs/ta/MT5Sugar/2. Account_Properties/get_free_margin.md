# கிடைக்கும் margin-ஐப் பெறுதல் (`get_free_margin`)

> புதிய வர்த்தக நிலைகளைத் திறக்கக் கிடைக்கும் மார்ஜினை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_free_margin()`
* **திருப்பும் மதிப்பு:** free margin (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `free_margin` | `float` | புதிய வர்த்தக நிலைகளுக்குக் கிடைக்கும் மார்ஜின் |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** equity-இலிருந்து used margin-ஐக் கழித்தால் கிடைப்பது; புதிய positions திறக்கப் பயன்படுத்தக்கூடிய நிதி.
* **இது ஏன் தேவை:** trades திறப்பதற்கு முன் போதிய margin உள்ளதா எனச் சரிபார்க்க.
* **சூத்திரம்:** கிடைக்கும் மார்ஜின் = நிகரக் கணக்கு மதிப்பு (`equity`) − பயன்படுத்திய மார்ஜின்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_free_margin()
    ↓ அழைக்கிறது
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ அழைக்கிறது
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** `ACCOUNT_MARGIN_FREE` constant உடன் service-ஐ அழைக்கிறது
2. **Service layer:** account-இலிருந்து குறிப்பிட்ட property-ஐக் கோருகிறது
3. **Account அடுக்கு:** பண்புக்குரிய enum மதிப்புடன் gRPC கோரிக்கையை அனுப்புகிறது.
4. **முடிவு:** MT5 கணக்கிட்ட கிடைக்கும் மார்ஜின்.

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## எப்போது பயன்படுத்துவது?

**Trading-க்கு முன்** - புதிய positions திறக்கும் முன் எப்போதும் சரிபார்க்கவும்

**Position அளவு** - ஏற்றுக்கொள்ளக்கூடிய அதிகபட்ச volume-ஐக் கணக்கிடுதல்

**இடர் மேலாண்மை** - போதிய margin buffer இருப்பதை உறுதிசெய்தல்

**பல orders** - திட்டமிட்ட trades-க்கான margin-ஐச் சரிபார்த்தல்

**தோல்விகளைத் தவிர்த்தல்** - "not enough money" errors ஏற்படுவதைத் தவிர்த்தல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Position திறப்பதற்கு முன் சரிபார்த்தல்

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("வர்த்தகம் செய்யப் போதிய மார்ஜின் இல்லை")
    return

# தொடரலாம்
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) அதிகபட்ச position அளவைக் கணக்கிடுதல்

```python
free_margin = await sugar.get_free_margin()
# 1 lot-க்கு சுமார் 1000 margin தேவை எனக் கொள்வோம்
max_lots = free_margin / 1000

print(f"கிடைக்கும் மார்ஜின்:  ${free_margin:.2f}")
print(f"அதிகபட்ச lots:     {max_lots:.2f}")

# சிறந்த முறை: calculate_position_size() பயன்படுத்தவும்
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Margin நிலையைச் கண்காணித்தல்

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"கணக்கின் தற்போதைய மதிப்பு:       ${equity:.2f}")
print(f"பயன்படுத்திய மார்ஜின்:  ${margin:.2f}")
print(f"கிடைக்கும் மார்ஜின்:  ${free_margin:.2f}")
print(f"மார்ஜின் அளவு: {margin_level:.0f}%")

if free_margin < 500:
    print("எச்சரிக்கை: கிடைக்கும் மார்ஜின் குறைவாக உள்ளது!")
```

---

## தொடர்புடைய methods

**Margin தொடர்பான methods:**

* `get_margin()` - தற்போது பயன்படுத்தப்படும் மார்ஜின்
* `get_equity()` - Account-இன் மொத்த மதிப்பு
* `get_margin_level()` - மார்ஜின் அளவு (சதவீதம்)
* `calculate_required_margin()` - திட்டமிட்ட trade-க்கான margin-ஐக் கணக்கிடுதல்
* `can_open_position()` - trade செய்ய முடியுமா எனச் சரிபார்த்தல்

**Margin சரிபார்ப்பு முறை:**
```python
# நேரடிச் சரிபார்ப்பு
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # வர்த்தகம் செய்யலாம்
    pass

# அல்லது உதவிச் செயல்முறையைப் பயன்படுத்துங்கள்
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## பொதுவான தவறுகள்

### 1) Trading-க்கு முன் margin-ஐச் சரிபார்க்காமல் விடுதல்

```python
# தவறு - margin-ஐச் சரிபார்க்காமல் trade செய்தல்
ticket = await sugar.buy_market("EURUSD", 1.0)  # தோல்வியடையலாம்!

# சரி: கிடைக்கும் மார்ஜினை முதலில் சரிபாருங்கள்
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # தோராயமான கணிப்பு
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) பழைய margin மதிப்பைப் பயன்படுத்துதல்

```python
# தவறு - ஒருமுறை சரிபார்த்து அதே மதிப்பை மீண்டும் பயன்படுத்துதல்
free_margin = await sugar.get_free_margin()
# ... பின்னர் ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # margin மாறியிருக்கலாம்!

# சரி - ஒவ்வொரு trade-க்கும் முன் சரிபார்க்கவும்
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## பயனுள்ள குறிப்புகள்

1. **எப்போதும் சரிபார்க்கவும்** - free margin-ஐச் சரிபார்த்த பிறகே trade செய்யவும்

2. **`calculate_required_margin()` பயன்படுத்தவும்** - தோராயமான கணிப்பை விடத் துல்லியமானது

3. **Buffer வைத்திருக்கவும்** - free margin முழுவதையும் பயன்படுத்தாமல் 20–30% ஒதுக்கிவைக்கவும்

4. **Margin மாறும்** - ஒவ்வொரு price tick-லும் free margin புதுப்பிக்கப்படும்

5. **`can_open_position()` பயன்படுத்தவும்** - margin மற்றும் பிற சரிபார்ப்புகளை ஒன்றாகச் செய்கிறது

---

## 📚 மேலும் படிக்க

- [get_margin](get_margin.md) - பயன்படுத்திய மார்ஜினைப் பெறுதல்
- [get_margin_level](get_margin_level.md) - Margin level சதவீதத்தைப் பெறுதல்
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - ஒரு வர்த்தகத்துக்குத் தேவையான மார்ஜினைக் கணக்கிடுதல்
