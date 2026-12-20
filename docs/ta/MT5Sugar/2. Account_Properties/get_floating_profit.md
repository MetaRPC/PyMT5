# Floating profit-ஐப் பெறுதல் (`get_floating_profit`)

> திறந்த வர்த்தக நிலைகள் அனைத்தின் தற்போதைய நிகர லாபம் அல்லது இழப்பை வழங்குகிறது. நிலைகள் மூடப்படும் வரை இந்த மதிப்பு மாறலாம்.

**API தகவல்:**

* **முறை:** `sugar.get_floating_profit()`
* **திருப்பும் மதிப்பு:** floating profit/loss (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `profit` | `float` | திறந்த நிலைகளின் நிகர முடிவு. நேர்மறை மதிப்பு லாபத்தையும் எதிர்மறை மதிப்பு இழப்பையும் குறிக்கும். |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** எல்லா திறந்த positions-இன் unrealized profit/loss-இன் மொத்தம்.
* **இது ஏன் தேவை:** positions-ஐ மூடாமலே நிகழ்நேர செயல்திறனைக் கண்காணிக்க.
* **சூத்திரம்:** திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு = Equity - Balance

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_floating_profit()
    ↓ அழைக்கிறது
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ அழைக்கிறது
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** `ACCOUNT_PROFIT` constant உடன் service-ஐ அழைக்கிறது
2. **Service layer:** account-இலிருந்து profit property-ஐக் கோருகிறது
3. **Account அடுக்கு:** MT5 terminal-க்கு gRPC கோரிக்கையை அனுப்புகிறது.
4. **முடிவு:** எல்லா திறந்த positions-இன் P/L மொத்தம்; ஒவ்வொரு tick-லும் புதுப்பிக்கப்படும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## எப்போது பயன்படுத்துவது?

**செயல்திறன் கண்காணிப்பு** - positions-ஐ மூடாமல் profit-ஐக் கண்காணித்தல்

**இடர் மேலாண்மை** - loss வரம்பை மீறுகிறதா எனச் சரிபார்த்தல்

**Take profit முடிவுகள்** - லாபமுள்ள positions-ஐ எப்போது மூடுவது எனத் தீர்மானித்தல்

**Stop loss கண்காணிப்பு** - loss ஏற்றுக்கொள்ளக்கூடிய வரம்பில் உள்ளதா எனக் கண்காணித்தல்

**Dashboard** - நிகழ்நேர account P/L-ஐக் காட்டுதல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை floating P/L சரிபார்ப்பு

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"லாபம்: +${profit:.2f}")
else:
    print(f"இழப்பு: ${profit:.2f}")

# வெளியீடு: லாபம்: +$125.50
```

---

### 2) Balance உடன் செயல்திறனை ஒப்பிட்டுக் கண்காணித்தல்

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# சரிபார்ப்பு: equity என்பது balance + floating_pl ஆக இருக்க வேண்டும்
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"தொடக்க இருப்பு: ${balance:.2f}")
print(f"திறந்த நிலைகளின் நிகர முடிவு:     ${floating_pl:+.2f}")
print(f"கணக்கின் தற்போதைய நிகர மதிப்பு:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"வருமானம்:           {profit_percent:+.2f}%")
```

---

### 3) இடர் மேலாண்மை - loss வரம்பை மீறினால் மூடுதல்

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"இருப்பு:      ${balance:.2f}")
print(f"திறந்த நிலைகளின் நிகர முடிவு: ${floating_pl:+.2f}")
print(f"அதிகபட்ச இழப்பு:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("இழப்பு வரம்பு மீறப்பட்டது. அனைத்து வர்த்தக நிலைகளும் மூடப்படுகின்றன.")
    await sugar.close_all_positions()
```

---

## தொடர்புடைய methods

**P/L கண்காணிப்பு methods:**

* `get_balance()` - தொடக்க மூலதனம் மற்றும் முடிக்கப்பட்ட trades-இன் முடிவு
* `get_equity()` - Balance + floating P/L
* `get_total_profit()` - `get_floating_profit()`-க்கான மாற்றுப் பெயர்
* `get_profit_by_symbol()` - குறிப்பிட்ட symbol-இன் P/L
* `get_profit()` - குறிப்பிட்ட காலத்திற்கான வரலாற்று profit

**P/L தொடர்புகள்:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# இவை இரண்டும் சமமானவை:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## பொதுவான தவறுகள்

### 1) Floating மற்றும் realized profit-ஐக் குழப்புதல்

```python
# தவறு: திறந்த நிலையின் லாபம் இன்னும் உறுதியாகவில்லை.
floating_pl = await sugar.get_floating_profit()
print(f"எனக்கு ${floating_pl:.2f}")  # இன்னும் இல்லை!

# நிலைகளை மூடிய பிறகு உறுதியான லாபத்தைப் பெறலாம்.
balance_before = await sugar.get_balance()
# ... வர்த்தக நிலைகளை மூடுங்கள் ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"உறுதியான லாபம்: ${realized_profit:.2f}")
```

### 2) எதிர்மறை மதிப்புகளைக் கையாளாமல் விடுதல்

```python
# தவறு - profit எப்போதும் நேர்மறை எனக் கருதுதல்
profit = await sugar.get_floating_profit()
print(f"லாபம்: ${profit:.2f}")  # எதிர்மறையாக இருந்தால் குழப்பம் ஏற்படும்!

# சரி - குறியீட்டைத் தெளிவாகக் காட்டவும்
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"லாபம்: +${profit:.2f}")
else:
    print(f"இழப்பு: ${profit:.2f}")
```

---

## பயனுள்ள குறிப்புகள்

1. **நிகழ்நேர updates** - ஒவ்வொரு price tick-லும் floating P/L மாறும்

2. **மூடிய பிறகே realized** - position மூடப்படும் முன் floating profit மறையலாம்

3. **கண்காணிப்புக்குப் பயன்படுத்தவும்** - இதைக் கண்காணிக்கவும்; முடிவுகளுக்கு இதை மட்டுமே நம்ப வேண்டாம்

4. **Equity சூத்திரம்** - Equity = Balance + திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு (எப்போதும்)

5. **Symbol வாரியான கண்காணிப்பு** - தனித்தனி symbols-க்கு `get_profit_by_symbol()` பயன்படுத்தவும்

---

## 📚 மேலும் படிக்க

- [get_equity](get_equity.md) - கணக்கின் தற்போதைய நிகர மதிப்பைப் பெறுதல்
- [get_balance](get_balance.md) - கணக்கின் தற்போதைய இருப்பு-ஐப் பெறுதல்
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - குறிப்பிட்ட symbol-இன் profit-ஐப் பெறுதல்
