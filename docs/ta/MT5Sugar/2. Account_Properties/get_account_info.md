# Account தகவலைப் பெறுதல் (`get_account_info`)

> கணக்குத் தகவலை `AccountInfo` தரவு வகுப்பாக வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_account_info()`
* **திருப்பும் மதிப்பு:** 10 புலங்களைக் கொண்ட `AccountInfo` தரவு வகுப்பு
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| *இல்லை* | - | அளவுருக்கள் தேவையில்லை |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | கணக்கின் முக்கிய விவரங்கள் |

**AccountInfo புலங்கள்:**

- `login` (int) - கணக்கு எண்
- `balance` (float) - கணக்கு இருப்பு
- `equity` (float) - தற்போதைய equity
- `profit` (float) - திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு
- `margin` (float) - பயன்படுத்தப்பட்ட margin
- `free_margin` (float) - கிடைக்கும் margin
- `margin_level` (float) - மார்ஜின் அளவு (சதவீதம்)
- `leverage` (int) - Account leverage மதிப்பு
- `currency` (str) - கணக்கின் நாணயம்
- `company` (str) - தரகரின் பெயர்

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** இருப்பு, equity, மார்ஜின் உள்ளிட்ட 10 கணக்குப் புலங்களை ஒரே `AccountInfo` பொருளில் வழங்குகிறது.
* **இது ஏன் தேவை:** பல கணக்குப் புலங்கள் தேவைப்பட்டால், ஒவ்வொன்றுக்கும் தனி அழைப்பு செய்யாமல் ஒரே பொருளிலிருந்து படிக்கலாம்.
* **பயன்:** பல requests-க்குப் பதிலாக ஒரே API call போதும்.

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_account_info()
    ↓ அழைக்கிறது
MT5Service.get_account_summary()
    ↓ பல calls செய்கிறது
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** service-ஐ அழைத்து, முடிவை `AccountInfo` dataclass-ஆக அமைக்கிறது
2. **Service அடுக்கு:** ஐந்து gRPC அழைப்புகளின் தரவை `AccountSummary` பொருளில் தொகுக்கிறது.
3. **Account அடுக்கு:** `account_summary()` ஒருமுறையும் `account_info_double()` நான்கு முறையும் அழைக்கப்படுகின்றன.
4. **முடிவு:** கணக்கின் 10 புலங்களும் ஒரே `AccountInfo` பொருளில் கிடைக்கும்.

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## எப்போது பயன்படுத்துவது?

**Account dashboard** - எல்லா account அளவீடுகளையும் காட்டுதல்

**Risk சரிபார்ப்பு** - பல parameters-ஐ ஒரே முறையில் சரிபார்த்தல்

**Logging** - முழு account நிலையையும் பதிவு செய்தல்

**முடிவெடுத்தல்** - trading logic-க்குத் தேவையான எல்லா தரவையும் அணுகுதல்

**செயல்திறன்** - பல தனித்த calls-ஐத் தவிர்த்தல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) எல்லா account தரவையும் ஒரே முறையில் பெறுதல்

```python
info = await sugar.get_account_info()

print(f"கணக்கு:      {info.login}")
print(f"இருப்பு:      ${info.balance:.2f}")
print(f"கணக்கின் தற்போதைய மதிப்பு:       ${info.equity:.2f}")
print(f"லாபம்:       ${info.profit:+.2f}")
print(f"கிடைக்கும் மார்ஜின்:  ${info.free_margin:.2f}")
print(f"மார்ஜின் அளவு: {info.margin_level:.2f}%")
print(f"கடன் பெருக்க விகிதம்:     1:{info.leverage}")
print(f"நாணயம்:     {info.currency}")
```

---

### 2) இரண்டு அணுகுமுறைகளின் செயல்திறன் ஒப்பீடு

```python
# ஆறு தனித்தனி செயல்முறை அழைப்புகள்
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# ஒரே அழைப்பில் தேவையான தரவு கிடைக்கும்
info = await sugar.get_account_info()
# அணுகல்: info.balance, info.equity, info.margin, போன்றவை
```

---

### 3) Account நிலையை முழுமையாகச் சரிபார்த்தல்

```python
info = await sugar.get_account_info()

print("=" * 50)
print("கணக்கு நிலை அறிக்கை")
print("=" * 50)
print(f"தரகர்:        {info.company}")
print(f"கணக்கு:       {info.login}")
print(f"நாணயம்:      {info.currency}")
print(f"கடன் பெருக்க விகிதம்:      1:{info.leverage}")
print("-" * 50)
print(f"இருப்பு:       ${info.balance:>12,.2f}")
print(f"கணக்கின் தற்போதைய மதிப்பு:        ${info.equity:>12,.2f}")
print(f"லாபம் அல்லது இழப்பு:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"பயன்படுத்திய மார்ஜின்:   ${info.margin:>12,.2f}")
print(f"கிடைக்கும் மார்ஜின்:   ${info.free_margin:>12,.2f}")
print(f"மார்ஜின் அளவு:  {info.margin_level:>11.2f}%")
print("=" * 50)

# கணக்கு நிலையை மதிப்பிடுதல்
if info.margin_level < 100:
    status = "அவசரம்"
elif info.margin_level < 200:
    status = "எச்சரிக்கை"
elif info.free_margin < 100:
    status = "மார்ஜின் குறைவு"
else:
    status = "இயல்பான நிலை"

print(f"நிலை: {status}")
```

---

## தொடர்புடைய methods

**தனித்தனி getters (செயல்திறன் குறைவு):**

* `get_balance()` - balance மட்டும்
* `get_equity()` - equity மட்டும்
* `get_margin()` - margin மட்டும்
* `get_free_margin()` - free margin மட்டும்
* `get_margin_level()` - margin level மட்டும்
* `get_floating_profit()` - floating P/L மட்டும்

**பரிந்துரைக்கப்படும் முறை:**

```python
# 1–2 மதிப்புகள் மட்டும் தேவைப்பட்டால்:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# 3 அல்லது அதற்கு மேற்பட்ட மதிப்புகள் தேவைப்பட்டால்:
info = await sugar.get_account_info()
# info.balance, info.equity, info.margin போன்றவற்றைப் பயன்படுத்தவும்
```

---

## பொதுவான தவறுகள்

### 1) ஒரு call போதும்போது பல calls செய்வது

```python
# தவறு: தேவையற்ற அழைப்புகள்
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# நான்கு தனித்தனி செயல்முறை அழைப்புகள்

# சரி - செயல்திறன் அதிகம்
info = await sugar.get_account_info()
# ஒரே அழைப்பில் தேவையான புலங்களைப் பெறலாம்
```

### 2) Dataclass-ஐச் சரியாகப் பயன்படுத்தாமல் விடுதல்

```python
# தவறு - ஏற்கெனவே உள்ளதை மீண்டும் உருவாக்குதல்
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# info-ஐ நேரடியாகப் பயன்படுத்தவும்!

# சரி - dataclass-ஐ அப்படியே பயன்படுத்தவும்
info = await sugar.get_account_info()
print(f"இருப்பு: ${info.balance:.2f}")
print(f"கணக்கின் தற்போதைய மதிப்பு: ${info.equity:.2f}")
```

---

## பயனுள்ள குறிப்புகள்

1. **Dashboards-இல் பயன்படுத்தவும்** - முழு account நிலையையும் காட்ட ஏற்றது

2. **மதிப்புகளைச் சேமிக்கவும்** - பல fields தேவைப்பட்டால் ஒருமுறை அழைத்து முடிவை மீண்டும் பயன்படுத்தவும்

3. **Dataclass பயன்கள்** — வகைக் குறிப்புகள் இருப்பதால் IDE பொருத்தமான புலப் பெயர்களைப் பரிந்துரைக்கும்.

4. **Margin நிலையைச் சரிபார்க்கவும்** - risk கண்காணிப்புக்கு `margin_level`, `free_margin` பயன்படுத்தவும்

5. **ஒரே call-இன் பயன்** - தனித்தனி method calls-ஐ விடச் செயல்திறன் அதிகம்

---

## 📚 மேலும் படிக்க

- [get_balance](get_balance.md) - கணக்கின் தற்போதைய இருப்பு-ஐப் பெறுதல்
- [get_equity](get_equity.md) - கணக்கின் தற்போதைய நிகர மதிப்பைப் பெறுதல்
- [get_margin](get_margin.md) - பயன்படுத்திய மார்ஜினைப் பெறுதல்
