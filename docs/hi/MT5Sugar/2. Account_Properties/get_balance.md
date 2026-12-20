# account balance लें (`get_balance`)

> **Sugar method:** एक ही call में account का मौजूदा balance लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_balance()`
* **रिटर्न:** मौजूदा balance, `float` के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_balance(self) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `balance` | `float` | मौजूदा account balance |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** Open positions को ध्यान में रखे बिना account balance देता है — यानी खाते में मौजूद रकम।
* **इसकी ज़रूरत क्यों है:** उपलब्ध funds जाँचने, risk amount निकालने और trade से पहले पुष्टि करने के लिए।
* **जाँच:** Balance <= Equity (equity में floating P/L शामिल होता है)।

---

## ⚡ अंदरूनी कार्यप्रणाली

यह method three-tier architecture को काम करते हुए दिखाता है:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** बिना parameters वाला सरल async method
2. **Service Layer:** `account_summary()` call करता है और AccountSummary dataclass से `balance` field निकालता है
3. **Account Layer:** MT5 terminal को gRPC call करता है और protobuf Data object लौटाता है
4. **Result:** इस्तेमाल के लिए तैयार float value

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## कब उपयोग करें

**Trading से पहले** — जाँचें कि funds पर्याप्त हैं या नहीं

**Risk की गणना** — balance के आधार पर position size निकालें

**Monitoring** — account value पर नज़र रखें

**Reporting** — account reports बनाएँ

**Validation** — trading के लिए पर्याप्त funds सुनिश्चित करें

---

## 🔗 उपयोग के उदाहरण

### 1) बुनियादी उपयोग

```python
balance = await sugar.get_balance()
print(f"बैलेंस: ${balance:.2f}")
# Output: Balance: $10000.00
```

---

### 2) Trading से पहले जाँचें

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Trading के लिए balance पर्याप्त नहीं है")
    return

print("Balance पर्याप्त है — trade आगे बढ़ा रहे हैं")
```

---

### 3) Risk amount की गणना

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"बैलेंस:     ${balance:.2f}")
print(f"जोखिम (2%):   ${risk_amount:.2f}")

# बेहतर: calculate_position_size() का उपयोग करें
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot size:    {lot_size:.2f}")
```

---

## संबंधित methods

**Balance से जुड़े अन्य methods:**

* `get_equity()` - Balance + floating P/L
* `get_margin()` - इस्तेमाल किया गया margin
* `get_free_margin()` - Trading के लिए उपलब्ध margin
* `get_floating_profit()` - मौजूदा floating profit/loss
* `get_account_info()` — account का सारा data एक बार में लें

**अनुशंसित तरीका:**

```python
# get_balance, get_equity आदि को अलग-अलग call करने के बजाय:
account_info = await sugar.get_account_info()
# अब आपके पास balance, equity, margin, free_margin, profit आदि हैं
```

---

## आम गलतियाँ

### 1) Balance और equity में भ्रम

```python
# गलत — Equity चाहिए, लेकिन Balance का उपयोग हो रहा है
balance = await sugar.get_balance()  # Doesn't include open positions!

# सही — account की कुल value के लिए Equity लें
equity = await sugar.get_equity()  # Includes floating P/L
```

### 2) await का उपयोग न करना

```python
# गलत — await लगाना भूल गए
balance = sugar.get_balance()  # Returns coroutine, not float!

# सही — async methods को हमेशा await करें
balance = await sugar.get_balance()
```

---

## उपयोगी सुझाव

1. **get_account_info() का उपयोग करें** — कई methods call करने से अधिक efficient है

2. **Risk की गणना में balance लें** — position sizing के लिए equity नहीं, balance लें

3. **Trading से पहले जाँचें** — balance पर्याप्त है या नहीं, हमेशा पुष्टि करें

4. **बदलाव track करें** — performance मापने के लिए balance monitor करें

5. **मौजूदा स्थिति equity दिखाती है** — balance पिछला हिसाब है, equity मौजूदा स्थिति

---

## 📚 यह भी देखें

- [get_equity](get_equity.md) — equity लें (balance + floating P/L)
- [get_account_info](get_account_info.md) - account का सारा data एक बार में लें
