# Balance பெறும் property (`balance`)

> கணக்கு இருப்பை `await sugar.balance` மூலமாகவும் பெறலாம். இது `get_balance()` வழங்கும் அதே மதிப்பைத் தரும்.

**API தகவல்:**

* **Property:** `await sugar.balance`
* **திருப்பும் மதிப்பு:** கணக்கின் தற்போதைய இருப்பு (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## Property சிக்னேச்சர்

```python
@property
async def balance(self) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `balance` | `float` | கணக்கின் தற்போதைய இருப்பு |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** கணக்கு இருப்பை Python பண்பாக அணுகலாம். `await sugar.balance` என்று எழுதுங்கள்.
* **ஏன் பயன்படுத்துவது:** `get_balance()`-ஐ விட எளிமையான, Python பாணிக்கு ஏற்ற syntax.
* **வேறுபாடு:** `await sugar.balance`, `await sugar.get_balance()` இரண்டின் முடிவும் ஒன்றே.

---

## ⚡ செயல்படும் விதம்

```
await sugar.balance
    ↓ உள்ளமைவில் அழைக்கிறது
sugar.get_balance()
    ↓ அழைக்கிறது
MT5Service.get_account_summary()
    ↓ அழைக்கிறது
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Property:** `get_balance()` method-க்கு அழைப்பை அனுப்புகிறது
2. **அதே வரிசை:** `get_balance()`-ஐ நேரடியாக அழைப்பதற்குச் சமம்

**தொடர்புடைய கோப்புகள்:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## எப்போது பயன்படுத்துவது?

**எளிய syntax** - property பாணியை விரும்பும்போது

**விரைவான அணுகல்** - balance சரிபார்ப்புக்குக் குறைந்த code போதும்

**Python பாணி** - இயல்பான Python syntax

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Property மற்றும் method syntax

```python
# பண்பாக அணுகுவது
balance = await sugar.balance
print(f"இருப்பு: ${balance:.2f}")

# செயல்முறையை அழைப்பது
balance = await sugar.get_balance()
print(f"இருப்பு: ${balance:.2f}")

# இரண்டின் முடிவும் ஒன்றே
```

---

### 2) Expressions-இல் பயன்படுத்துதல்

```python
# பண்பாக அணுகினால் குறைவாக எழுதலாம்
if await sugar.balance < 1000:
    print("கணக்கு இருப்பு குறைவாக உள்ளது")

# செயல்முறை அழைப்புடன் ஒப்பிடுங்கள்
if await sugar.get_balance() < 1000:
    print("கணக்கு இருப்பு குறைவாக உள்ளது")
```

---

### 3) பல properties-ஐ ஒன்றாகப் பயன்படுத்துதல்

```python
# பண்புகள் வழியாக மதிப்புகளைப் பெறுதல்
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"இருப்பு: ${balance:.2f}")
print(f"கணக்கின் தற்போதைய மதிப்பு:  ${equity:.2f}")
print(f"லாபம்:  ${profit:+.2f}")
```

---

## தொடர்புடைய properties

**பிற async properties:**

* `equity` - தற்போதைய equity
* `margin` - பயன்படுத்தப்பட்ட margin
* `free_margin` - கிடைக்கும் margin
* `margin_level` - மார்ஜின் அளவு (சதவீதம்)
* `profit` - Floating லாபம்/இழப்பு

**இணையான methods:**

* `get_balance()` - syntax வேறு; முடிவு ஒன்றே
* `get_account_info()` - எல்லா account தரவையும் ஒரே முறையில் பெறுதல்

---

## பொதுவான தவறுகள்

### 1) `await` பயன்படுத்த மறத்தல்

```python
# தவறு - await விடுபட்டுள்ளது
balance = sugar.balance  # coroutine-ஐத் திருப்புகிறது!

# சரி: பண்பைப் படிக்கவும் await தேவை
balance = await sugar.balance
```

### 2) Property-க்கு மதிப்பை அமைக்க முயற்சித்தல்

```python
# தவறு: இந்தப் பண்புகள் படிக்க மட்டுமே பயன்படும்
sugar.balance = 10000  # அனுமதி இல்லை!

# இந்தப் பண்புகளின் மதிப்பைப் படிக்க மட்டுமே முடியும்
balance = await sugar.balance  # சரியானது
```

---

## பயனுள்ள குறிப்புகள்

1. **பாணியைத் தேர்ந்தெடுக்கவும்** - properties, methods இரண்டும் ஒரே விதமாகச் செயல்படும்

2. **`await` தேவை** — கணக்குத் தரவுக்கான இந்தப் பண்புகள் async முறையில் இயங்குகின்றன.

3. **படிக்க மட்டும்** - properties மூலம் மதிப்புகளை அமைக்க முடியாது

4. **IDE ஆதரவு** - auto-completion-இல் properties தெரியும்

5. **`get_account_info()` பயன்படுத்தவும்** - பல மதிப்புகள் தேவைப்பட்டால் இது சிறந்தது

---

## 📚 மேலும் படிக்க

- [get_balance](get_balance.md) - செயல்முறை அழைப்பு மூலம் கணக்கு இருப்பைப் பெறுதல்
- [get_equity](get_equity.md) - கணக்கின் தற்போதைய நிகர மதிப்பைப் பெறுதல்
