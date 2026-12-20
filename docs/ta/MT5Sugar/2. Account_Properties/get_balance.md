# Account balance-ஐப் பெறுதல் (`get_balance`)

> கணக்கின் தற்போதைய இருப்பை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_balance()`
* **திருப்பும் மதிப்பு:** கணக்கின் தற்போதைய இருப்பு (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_balance(self) -> float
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

* **இது என்ன:** திறந்த நிலைகளின் மாறிக்கொண்டிருக்கும் லாபம் அல்லது இழப்பைச் சேர்க்காத கணக்கு இருப்பை வழங்குகிறது.
* **இது ஏன் தேவை:** நிதியைச் சரிபார்க்கவும், risk தொகையைக் கணக்கிடவும், trading-க்கு முன் மதிப்பிடவும்.
* **சரிபார்ப்பு:** Balance <= Equity (equity-இல் floating P/L சேரும்).

---

## ⚡ செயல்படும் விதம்

இந்த method மூன்று அடுக்குக் கட்டமைப்பு எப்படிச் செயல்படுகிறது என்பதைக் காட்டுகிறது:

```
MT5Sugar.get_balance()
    ↓ அழைக்கிறது
MT5Service.get_account_summary()
    ↓ அழைக்கிறது
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**செயல்படும் வரிசை:**

1. **Sugar layer:** parameters இல்லாத எளிய async method
2. **Service layer:** `get_account_summary()` வழங்கும் `AccountSummary` பொருளிலிருந்து Sugar, `balance` புலத்தைப் படிக்கிறது.
3. **Account அடுக்கு:** MT5 terminal-க்கு gRPC கோரிக்கையை அனுப்பி, protobuf `Data` பொருளை வழங்குகிறது.
4. **முடிவு:** நேரடியாகப் பயன்படுத்தக்கூடிய float மதிப்பு

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## எப்போது பயன்படுத்துவது?

**Trading-க்கு முன்** - போதுமான நிதி உள்ளதா எனச் சரிபார்த்தல்

**Risk கணக்கீடு** - balance அடிப்படையில் position அளவைக் கணக்கிடுதல்

**கண்காணிப்பு** - account மதிப்பைக் கண்காணித்தல்

**அறிக்கைகள்** - account அறிக்கைகளை உருவாக்குதல்

**சரிபார்ப்பு** - trading-க்குப் போதிய நிதி இருப்பதை உறுதிசெய்தல்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை பயன்பாடு

```python
balance = await sugar.get_balance()
print(f"இருப்பு: ${balance:.2f}")
# வெளியீடு: இருப்பு: $10000.00
```

---

### 2) Trading-க்கு முன் சரிபார்த்தல்

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("வர்த்தகம் செய்யப் போதிய இருப்பு இல்லை")
    return

print("இருப்பு போதுமானது. வர்த்தகம் தொடர்கிறது.")
```

---

### 3) Risk தொகையைக் கணக்கிடுதல்

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"இருப்பு:     ${balance:.2f}")
print(f"இழப்பு வரம்பு (2%):   ${risk_amount:.2f}")

# சிறந்த முறை: calculate_position_size() பயன்படுத்தவும்
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot அளவு:    {lot_size:.2f}")
```

---

## தொடர்புடைய methods

**பிற balance methods:**

* `get_equity()` - Balance + floating P/L
* `get_margin()` - பயன்படுத்தப்பட்ட margin
* `get_free_margin()` - வர்த்தகத்திற்குக் கிடைக்கும் margin
* `get_floating_profit()` - தற்போதைய floating profit/loss
* `get_account_info()` - எல்லா account தரவையும் ஒரே முறையில் பெறுதல்

**பரிந்துரைக்கப்படும் முறை:**

```python
# get_balance, get_equity போன்றவற்றைத் தனித்தனியாக அழைப்பதற்குப் பதிலாக:
account_info = await sugar.get_account_info()
# இப்போது balance, equity, margin, free_margin, profit போன்றவை கிடைக்கும்.
```

---

## பொதுவான தவறுகள்

### 1) Balance மற்றும் equity-ஐக் குழப்புதல்

```python
# தவறு - equity தேவைப்படும்போது balance பயன்படுத்துதல்
balance = await sugar.get_balance()  # திறந்த நிலைகளின் லாபம் அல்லது இழப்பு இதில் சேராது.

# சரி: கணக்கின் நிகர மதிப்பை அறிய equity-ஐப் பயன்படுத்துங்கள்.
equity = await sugar.get_equity()  # திறந்த நிலைகளின் லாபம் அல்லது இழப்பு இதில் சேரும்.
```

### 2) `await` பயன்படுத்தாமல் விடுதல்

```python
# தவறு - await விடுபட்டுள்ளது
balance = sugar.get_balance()  # float-க்குப் பதிலாக coroutine திரும்பும்!

# சரி: async செயல்முறையை await மூலம் அழையுங்கள்.
balance = await sugar.get_balance()
```

---

## பயனுள்ள குறிப்புகள்

1. **`get_account_info()` பயன்படுத்தவும்** - பல methods-ஐ அழைப்பதை விடச் செயல்திறன் அதிகம்

2. **Risk கணக்கீட்டுக்கு balance** - position அளவைக் கணக்கிட equity-க்குப் பதிலாக balance பயன்படுத்தவும்

3. **Trading-க்கு முன் சரிபார்க்கவும்** - போதிய balance உள்ளதா என உறுதிசெய்யவும்

4. **மாற்றங்களைக் கண்காணிக்கவும்** - செயல்திறனை மதிப்பிட balance-ஐக் கண்காணிக்கவும்

5. **தற்போதைய மதிப்பு equity** - இருப்பு, கணக்கில் ஏற்கெனவே பதிவான தொகையைக் காட்டும். Equity, திறந்த நிலைகளின் தற்போதைய மதிப்பையும் கணக்கில் கொள்கிறது.

---

## 📚 மேலும் படிக்க

- [get_equity](get_equity.md) - கணக்கின் தற்போதைய நிகர மதிப்பைப் பெறுதல்
- [get_account_info](get_account_info.md) - எல்லா account தரவையும் ஒரே முறையில் பெறுதல்
