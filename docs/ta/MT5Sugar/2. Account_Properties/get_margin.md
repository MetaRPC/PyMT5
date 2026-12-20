# பயன்படுத்திய மார்ஜினைப் பெறுதல் (`get_margin`)

> தற்போது பயன்படுத்தப்படும் மார்ஜினை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_margin()`
* **திருப்பும் மதிப்பு:** பயன்படுத்தப்பட்ட margin (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_margin(self) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `margin` | `float` | தற்போது பயன்படுத்தப்படும் மார்ஜின் |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** உங்கள் திறந்த positions அனைத்திற்கும் ஒதுக்கப்பட்ட margin-இன் மொத்தம்.
* **இது ஏன் தேவை:** புதிய trades திறப்பதற்கு முன் கிடைக்கும் margin-ஐச் சரிபார்க்கவும், margin level-ஐக் கணக்கிடவும்.
* **சூத்திரம்:** தற்போதைய திறந்த positions-ஐ வைத்திருக்கத் தேவையான மொத்த margin.

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_margin()
    ↓ அழைக்கிறது
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ அழைக்கிறது
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** `ACCOUNT_MARGIN` constant உடன் service-ஐ அழைக்கிறது
2. **Service layer:** margin-க்கான `property_id` உடன் account-ஐ அழைக்கிறது
3. **Account அடுக்கு:** குறிப்பிட்ட பண்புக்குரிய enum மதிப்புடன் gRPC கோரிக்கையை அனுப்புகிறது.
4. **முடிவு:** used margin `float` வகையில்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## எப்போது பயன்படுத்துவது?

**Trading-க்கு முன்** - புதிய positions-க்குப் போதிய free margin உள்ளதா எனச் சரிபார்த்தல்

**இடர் மேலாண்மை** - account அளவுடன் margin பயன்பாட்டை ஒப்பிட்டுக் கண்காணித்தல்

**Margin level கணக்கீடு** - (Equity / Margin) * 100 கணக்கிடுதல்

**Position அளவு** - margin வரம்புகளை மீறாமல் இருப்பதை உறுதிசெய்தல்

**பல positions** - ஒதுக்கப்பட்ட மொத்த margin-ஐக் கண்காணித்தல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை பயன்பாடு

```python
margin = await sugar.get_margin()
print(f"பயன்படுத்திய மார்ஜின்: ${margin:.2f}")
# வெளியீடு: பயன்படுத்திய மார்ஜின்: $500.00
```

---

### 2) Trading-க்கு முன் கிடைக்கும் margin-ஐச் சரிபார்த்தல்

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"கணக்கின் தற்போதைய மதிப்பு:        ${equity:.2f}")
print(f"பயன்படுத்திய மார்ஜின்:   ${margin:.2f}")
print(f"கிடைக்கும் மார்ஜின்:   ${free_margin:.2f}")

if free_margin < 100:
    print("வர்த்தகம் செய்யக் கிடைக்கும் மார்ஜின் போதவில்லை")
```

---

### 3) Margin level-ஐக் கணக்கிடுதல்

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"மார்ஜின் அளவு: {margin_level:.2f}%")

    if margin_level < 200:
        print("எச்சரிக்கை: மார்ஜின் அளவு குறைவாக உள்ளது")
    elif margin_level < 100:
        print("அபாயம்: தரகர் நிலைகளைத் தானாக மூடக்கூடும்!")
else:
    print("திறந்த வர்த்தக நிலைகள் இல்லை")
```

---

## தொடர்புடைய methods

**Margin தொடர்பான methods:**

* `get_free_margin()` - வர்த்தகத்திற்குக் கிடைக்கும் margin
* `get_margin_level()` - மார்ஜின் அளவு (சதவீதம்)
* `get_equity()` - தற்போதைய account மதிப்பு
* `calculate_required_margin()` - திட்டமிட்ட trade-க்கான margin-ஐக் கணக்கிடுதல்
* `get_account_info()` - margin உட்பட எல்லா account தரவும்

**Margin கணக்கீடு:**

```python
# நேரடிக் கணக்கீடு
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# அல்லது அதற்கான methods-ஐப் பயன்படுத்தவும்
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## பொதுவான தவறுகள்

### 1) Margin மற்றும் balance-ஐக் குழப்புதல்

```python
# தவறு - margin என்பது balance அல்ல
margin = await sugar.get_margin()
print(f"என்னிடம் ${margin:.2f}")  # இது ஒதுக்கப்பட்ட நிதி; பயன்படுத்தக் கிடைக்காது!

# சரி - balance அல்லது equity பயன்படுத்தவும்
balance = await sugar.get_balance()
print(f"இருப்பு: ${balance:.2f}")
```

### 2) Trading-க்கு முன் margin-ஐச் சரிபார்க்காமல் விடுதல்

```python
# தவறு: மார்ஜினைச் சரிபார்க்காமல் வர்த்தக நிலையைத் திறத்தல்
ticket = await sugar.buy_market("EURUSD", 1.0)  # தோல்வியடையலாம்!

# சரி: கிடைக்கும் மார்ஜினை முதலில் சரிபாருங்கள்
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("மார்ஜின் போதவில்லை")
```

---

## பயனுள்ள குறிப்புகள்

1. **Zero margin = positions இல்லை** - திறந்த positions இல்லாதபோது margin 0 ஆகும்

2. **Leverage குறைந்தால் margin அதிகரிக்கும்** - குறைந்த leverage-க்கு அதிக margin தேவை

3. **Margin level-ஐக் கவனிக்கவும்** - பாதுகாப்புக்காக 200%-க்கு மேல் வைத்திருக்கவும்

4. **`get_free_margin()` பயன்படுத்தவும்** - equity-இலிருந்து margin-ஐக் கழிப்பதை விட எளிது

5. **Trading-க்கு முன் கணக்கிடவும்** - trades-ஐத் திட்டமிட `calculate_required_margin()` பயன்படுத்தவும்

---

## 📚 மேலும் படிக்க

- [get_free_margin](get_free_margin.md) - புதிய வர்த்தக நிலைகளுக்குக் கிடைக்கும் மார்ஜினைப் பெறுதல்
- [get_margin_level](get_margin_level.md) - Margin level சதவீதத்தைப் பெறுதல்
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - ஒரு வர்த்தகத்துக்குத் தேவையான மார்ஜினைக் கணக்கிடுதல்
