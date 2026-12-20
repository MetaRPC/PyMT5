# Account equity-ஐப் பெறுதல் (`get_equity`)

> MT5 வழங்கும் கணக்கின் தற்போதைய நிகர மதிப்பை (`equity`) பெறுகிறது. திறந்த வர்த்தக நிலைகளின் லாபம் அல்லது இழப்பும் அதில் கணக்கிடப்படும்.

**API தகவல்:**

* **முறை:** `sugar.get_equity()`
* **திருப்பும் மதிப்பு:** தற்போதைய equity (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_equity(self) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `equity` | `float` | MT5 வழங்கும் தற்போதைய நிகரக் கணக்கு மதிப்பு (`equity`) |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** திறந்த positions-இன் floating profit/loss உட்பட தற்போதைய account மதிப்பு.
* **இது ஏன் தேவை:** நிகழ்நேர account மதிப்பு, margin level கணக்கீடு, risk management ஆகியவற்றுக்கு.
* **எளிய கணக்கு:** நிகரக் கணக்கு மதிப்பு = இருப்பு + திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு. முறையான மதிப்புக்கு MT5 வழங்கும் `equity` புலத்தைப் பயன்படுத்துங்கள்.

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_equity()
    ↓ அழைக்கிறது
MT5Service.get_account_summary()
    ↓ அழைக்கிறது
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** எளிய async method equity field-ஐ எடுக்கிறது
2. **Service layer:** `AccountSummary` dataclass-ஐத் திருப்புகிறது
3. **Account அடுக்கு:** MT5 terminal-க்கு gRPC கோரிக்கையை அனுப்புகிறது.
4. **முடிவு:** MT5 கணக்கிட்ட `equity` மதிப்பு.

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## எப்போது பயன்படுத்துவது?

**இடர் மேலாண்மை** - margin level மற்றும் கிடைக்கும் நிதியைக் கணக்கிடுதல்

**Position கண்காணிப்பு** - நிகழ்நேர account மதிப்பைக் கண்காணித்தல்

**Stop-out தடுப்பு** - margin calls-ஐத் தவிர்க்க equity-ஐக் கண்காணித்தல்

**செயல்திறன் கண்காணிப்பு** - திறந்த trades உட்பட மொத்த account மதிப்பைப் பார்த்தல்

**Trading-க்கு முன்** - புதிய positions-க்குப் போதிய equity உள்ளதா எனச் சரிபார்த்தல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை பயன்பாடு

```python
equity = await sugar.get_equity()
print(f"கணக்கின் தற்போதைய மதிப்பு: ${equity:.2f}")
# வெளியீடு: கணக்கின் நிகர மதிப்பு: $10250.50
```

---

### 2) Balance மற்றும் equity-ஐ ஒப்பிடுதல்

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"இருப்பு:      ${balance:.2f}")
print(f"கணக்கின் தற்போதைய மதிப்பு:       ${equity:.2f}")
print(f"திறந்த நிலைகளின் நிகர முடிவு: ${floating_pl:+.2f}")

# வெளியீடு:
# இருப்பு:      $10000.00
# கணக்கின் தற்போதைய மதிப்பு:       $10250.50
# திறந்த நிலைகளின் நிகர முடிவு: +$250.50
```

---

### 3) Margin level-ஐக் கண்காணித்தல்

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"கணக்கின் தற்போதைய மதிப்பு:        ${equity:.2f}")
    print(f"பயன்படுத்திய மார்ஜின்:        ${margin:.2f}")
    print(f"மார்ஜின் அளவு:  {margin_level:.2f}%")

    if margin_level < 100:
        print("எச்சரிக்கை: மார்ஜின் அளவு குறைவாக உள்ளது!")
```

---

## தொடர்புடைய methods

**Account மதிப்புக்கான methods:**

* `get_balance()` - திறந்த positions-இன் P/L சேர்க்காத balance
* `get_floating_profit()` - திறந்த positions-இன் P/L மட்டும்
* `get_margin()` - பயன்படுத்தப்பட்ட margin
* `get_margin_level()` - மார்ஜின் அளவு (சதவீதம்)
* `get_account_info()` - எல்லா account தரவும் ஒரே முறையில்

**முக்கிய வேறுபாடு:**
```python
# இருப்பு: கணக்கில் ஏற்கெனவே பதிவான தொகை.
balance = await sugar.get_balance()

# நிகரக் கணக்கு மதிப்பில் திறந்த நிலைகளின் முடிவும் சேரும்.
equity = await sugar.get_equity()

# இந்த எடுத்துக்காட்டில் வேறுபாடு திறந்த நிலைகளின் நிகர முடிவு.
floating = equity - balance
```

---

## பொதுவான தவறுகள்

### 1) Margin சரிபார்ப்புக்கு equity-க்குப் பதிலாக balance பயன்படுத்துதல்

```python
# தவறு - balance திறந்த positions-ஐக் காட்டாது
balance = await sugar.get_balance()
if balance < 1000:
    print("நிதி குறைவாக உள்ளது")  # இந்த முடிவு தவறாக இருக்கலாம்!

# சரி - equity தற்போதைய account மதிப்பைக் காட்டும்
equity = await sugar.get_equity()
if equity < 1000:
    print("நிதி குறைவாக உள்ளது")  # துல்லியமான சரிபார்ப்பு
```

### 2) Floating losses-ஐக் கணக்கில் எடுக்காமல் விடுதல்

```python
# தவறு - balance-ஐ மட்டும் சரிபார்த்தல்
balance = await sugar.get_balance()
print(f"என்னிடம் ${balance:.2f}")  # positions இழப்பில் இருந்தால் இது தவறான எண்ணத்தைத் தரும்

# சரி - தற்போதைய மதிப்புக்கு equity-ஐச் சரிபார்க்கவும்
equity = await sugar.get_equity()
print(f"தற்போதைய மதிப்பு: ${equity:.2f}")  # தற்போதைய நிலையைத் தெளிவாகக் காட்டும்
```

---

## பயனுள்ள குறிப்புகள்

1. **தற்போதைய account மதிப்பு** - தற்போதைய மதிப்புக்கு equity-ஐப் பயன்படுத்தவும்

2. **Margin level சூத்திரம்** - (Equity / Margin) * 100

3. **Stop-out கவனிப்பு** - margin level வரம்புக்குக் கீழே சென்றால் broker positions-ஐ மூடலாம் (பொதுவாக 20–50%)

4. **`get_account_info()` பயன்படுத்தவும்** - equity, balance, margin அனைத்தையும் ஒரே முறையில் பெறலாம்

5. **Equity மாற்றங்களைக் கண்காணிக்கவும்** - காலப்போக்கில் செயல்திறனை மதிப்பிட உதவும்

---

## 📚 மேலும் படிக்க

- [get_balance](get_balance.md) - கணக்கின் தற்போதைய இருப்பு-ஐப் பெறுதல்
- [get_floating_profit](get_floating_profit.md) - திறந்த நிலைகளின் தற்போதைய லாபம் அல்லது இழப்பைப் பெறுதல்
- [get_margin_level](get_margin_level.md) - Margin level சதவீதத்தைப் பெறுதல்
