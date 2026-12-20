# Margin level-ஐப் பெறுதல் (`get_margin_level`)

> மார்ஜின் அளவைச் சதவீதமாக வழங்குகிறது (equity ÷ பயன்படுத்திய மார்ஜின் × 100).

**API தகவல்:**

* **முறை:** `sugar.get_margin_level()`
* **திருப்பும் மதிப்பு:** margin level சதவீதம் (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `margin_level` | `float` | மார்ஜின் அளவு (சதவீதம்) |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** equity மற்றும் used margin விகிதத்தைச் சதவீதமாகக் காட்டும் மதிப்பு.
* **இது ஏன் தேவை:** account நிலையைப் பார்க்கவும் margin calls-ஐத் தவிர்க்கவும்.
* **சூத்திரம்:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_margin_level()
    ↓ அழைக்கிறது
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ அழைக்கிறது
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** `ACCOUNT_MARGIN_LEVEL` constant உடன் service-ஐ அழைக்கிறது
2. **Service layer:** margin level property-ஐக் கோருகிறது
3. **Account அடுக்கு:** MT5 terminal-க்கு gRPC கோரிக்கையை அனுப்புகிறது.
4. **முடிவு:** MT5 ஏற்கெனவே கணக்கிட்ட margin level

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## எப்போது பயன்படுத்துவது?

**Risk கண்காணிப்பு** - account நிலையைத் தொடர்ந்து சரிபார்த்தல்

**Stop-out தடுப்பு** - positions கட்டாயமாக மூடப்படுவதைத் தவிர்த்தல்

**Position நிர்வாகம்** - positions-ஐ எப்போது மூடுவது அல்லது குறைப்பது என முடிவெடுத்தல்

**Trading வரம்புகள்** - குறைந்தபட்ச margin level வரம்புகளை அமைத்தல்

**தானியங்கி அமைப்புகள்** - level அடிப்படையில் alerts அல்லது செயல்பாடுகளைத் தொடங்குதல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை margin level சரிபார்ப்பு

```python
margin_level = await sugar.get_margin_level()
print(f"மார்ஜின் அளவு: {margin_level:.2f}%")

if margin_level < 200:
    print("எச்சரிக்கை: மார்ஜின் அளவு குறைவாக உள்ளது")
# வெளியீடு: மார்ஜின் அளவு: 450.00%
```

---

### 2) Risk அடிப்படையில் position நிர்வாகம்

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("அவசரம்: நிலைகளைத் தானாக மூடும் வரம்பு நெருங்குகிறது!")
    # இழப்பிலுள்ள positions-ஐ மூடுதல்
    await sugar.close_all_positions()
elif margin_level < 200:
    print("எச்சரிக்கை: திறந்த வர்த்தக அளவைக் குறைக்கவும்")
    # positions-இல் 50%-ஐ மூடுதல்
elif margin_level > 500:
    print("வர்த்தகம் செய்யலாம்")
```

---

### 3) முழுமையான margin dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("மார்ஜின் நிலவரம்")
print("=" * 40)
print(f"கணக்கின் தற்போதைய மதிப்பு:        ${equity:>10,.2f}")
print(f"பயன்படுத்திய மார்ஜின்:   ${margin:>10,.2f}")
print(f"கிடைக்கும் மார்ஜின்:   ${free_margin:>10,.2f}")
print(f"மார்ஜின் அளவு:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "அபாயம்"
elif margin_level < 200:
    status = "எச்சரிக்கை"
else:
    status = "இயல்பான நிலை"

print(f"நிலை: {status}")
```

---

## தொடர்புடைய methods

**Margin பகுப்பாய்வுக்கான methods:**

* `get_equity()` - Account-இன் மொத்த மதிப்பு
* `get_margin()` - பயன்படுத்தப்பட்ட margin
* `get_free_margin()` - கிடைக்கும் margin
* `get_balance()` - கணக்கு இருப்பு
* `get_account_info()` - எல்லா account தரவும் ஒரே முறையில்

**Margin levels-ஐப் புரிந்துகொள்ளுதல்:**
```python
# நேரடிக் கணக்கீடு
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# அல்லது MT5-இலிருந்து நேரடியாகப் பெறுதல்
margin_level = await sugar.get_margin_level()

# இரண்டும் பொருந்த வேண்டும்
```

---

## பொதுவான தவறுகள்

### 1) Margin level வரம்புகளைப் புரிந்துகொள்ளாமல் இருப்பது

```python
# தவறு - broker வரம்புகளை அறியாமல் இருப்பது
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("வர்த்தக நிலைகளை மூட வேண்டும்")  # மிகவும் தாமதம்!

# சரி - முன்கூட்டியே செயல்படவும்
if margin_level < 200:
    print("திறந்த வர்த்தக அளவை இப்போதே குறைக்கவும்")
elif margin_level < 100:
    print("அவசரம்: வர்த்தக நிலைகளை உடனே மூடவும்")
```

### 2) Margin பூஜ்ஜியமாக உள்ள நிலையைப் புறக்கணித்தல்

```python
# தவறு: மார்ஜின் பூஜ்யமாக இருந்தால் பூஜ்யத்தால் வகுக்க நேரிடும்
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # margin = 0 என்றால் பிழை ஏற்படும்!

# சரி - get_margin_level() பயன்படுத்தவும் அல்லது முதலில் சரிபார்க்கவும்
margin_level = await sugar.get_margin_level()
# அல்லது சரிபார்ப்புடன் நேரடியாகக் கணக்கிடவும்:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## பயனுள்ள குறிப்புகள்

1. **Broker வரம்புகள்** - பொதுவாக stop-out: 20–50%, margin call: 80–100%

2. **தொடர்ந்து கண்காணிக்கவும்** - live trading-இல் சில நிமிடங்களுக்கு ஒருமுறை சரிபார்க்கவும்

3. **Alerts அமைக்கவும்** - 200%, 150%, 100%-இல் எச்சரிக்கைகளைத் தொடங்கவும்

4. **முன்கூட்டியே செயல்படவும்** - margin call வரை காத்திருக்காமல் 200%-இல் positions-ஐக் குறைக்கவும்

5. **பயன்படுத்திய மார்ஜின் பூஜ்யமாக இருந்தால்:** `equity ÷ margin` கணக்கை நிரலில் செய்ய வேண்டாம். MT5 வழங்கும் `margin_level` மதிப்பைப் பயன்படுத்துங்கள்.

---

## 📚 மேலும் படிக்க

- [get_margin](get_margin.md) - பயன்படுத்திய மார்ஜினைப் பெறுதல்
- [get_free_margin](get_free_margin.md) - புதிய வர்த்தக நிலைகளுக்குக் கிடைக்கும் மார்ஜினைப் பெறுதல்
- [get_equity](get_equity.md) - கணக்கின் தற்போதைய நிகர மதிப்பைப் பெறுதல்
