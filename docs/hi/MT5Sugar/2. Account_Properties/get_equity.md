# Account equity लें (`get_equity`)

> **Sugar method:** एक ही call में मौजूदा equity (balance + floating P/L) लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_equity()`
* **रिटर्न:** मौजूदा equity as `float`
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_equity(self) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `equity` | `float` | मौजूदा equity (balance + floating profit) |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** open positions के floating profit/loss समेत account की मौजूदा value।
* **इसकी ज़रूरत क्यों है:** real-time account value जानने, margin level निकालने और risk management के लिए।
* **सूत्र:** Equity = Balance + Floating Profit - Floating Loss

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** सरल async method equity field निकालता है
2. **Service Layer:** AccountSummary dataclass लौटाता है
3. **Account Layer:** terminal को gRPC call करता है
4. **Result:** Balance + सभी open positions का P/L

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## कब उपयोग करें

**Risk management** — margin level और उपलब्ध funds निकालें

**Position monitoring** — वास्तविक समय में account value track करें

**Stop-out से बचाव** — margin call से बचने के लिए equity monitor करें

**Performance tracking** — open trades समेत account की कुल value देखें

**Trading से पहले** — नई positions के लिए पर्याप्त equity की पुष्टि करें

---

## 🔗 उपयोग के उदाहरण

### 1) बुनियादी उपयोग

```python
equity = await sugar.get_equity()
print(f"इक्विटी: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Balance और equity की तुलना करें

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"बैलेंस:      ${balance:.2f}")
print(f"इक्विटी:       ${equity:.2f}")
print(f"floating P/L: ${floating_pl:+.2f}")

# Output:
# Balance:      $10000.00
# Equity:       $10250.50
# floating P/L: +$250.50
```

---

### 3) Margin level monitor करें

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"इक्विटी:        ${equity:.2f}")
    print(f"margin:        ${margin:.2f}")
    print(f"margin level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("चेतावनी: Margin level कम है!")
```

---

## संबंधित methods

**Account value से जुड़े methods:**

* `get_balance()` — खुली positions के profit/loss को छोड़कर balance
* `get_floating_profit()` — केवल खुली positions का P/L
* `get_margin()` - इस्तेमाल किया गया margin
* `get_margin_level()` - Margin level प्रतिशत
* `get_account_info()` — account का सारा data एक बार में

**मुख्य अंतर:**
```python
# Balance: शुरुआती राशि + बंद हो चुके trades का नतीजा
balance = await sugar.get_balance()

# Equity: Balance + floating P/L (खाते की मौजूदा स्थिति)
equity = await sugar.get_equity()

# दोनों का अंतर खुली positions का P/L है
floating = equity - balance
```

---

## आम गलतियाँ

### 1) Margin जाँचने के लिए equity की जगह balance का उपयोग

```python
# गलत — balance में open positions का असर शामिल नहीं होता
balance = await sugar.get_balance()
if balance < 1000:
    print("Funds कम हैं")  # यह गलत हो सकता है!

# सही — equity account की वास्तविक value दिखाती है
equity = await sugar.get_equity()
if equity < 1000:
    print("Funds कम हैं")  # सही जाँच
```

### 2) Floating losses को ध्यान में न रखना

```python
# गलत — केवल balance जाँचना
balance = await sugar.get_balance()
print(f"मेरे खाते में ${balance:.2f} हैं")  # positions में नुकसान हो तो भ्रामक होगा

# सही — मौजूदा स्थिति जानने के लिए equity जाँचें
equity = await sugar.get_equity()
print(f"Real value: ${equity:.2f}")  # वास्तविक स्थिति दिखाता है
```

---

## उपयोगी सुझाव

1. **मौजूदा स्थिति equity दिखाती है** — account की मौजूदा value जानने के लिए equity लें

2. **Margin level का formula** — (Equity / Margin) × 100

3. **Stop-out पर नज़र रखें** — margin level तय सीमा से नीचे जाने पर broker positions बंद कर सकते हैं (आमतौर पर 20–50%)

4. **Use get_account_info()** - equity, balance और margin एक साथ पाएँ

5. **Equity में बदलाव track करें** — performance मापने के लिए समय के साथ equity monitor करें

---

## 📚 यह भी देखें

- [get_balance](get_balance.md) — खाते का मौजूदा balance लें
- [get_floating_profit](get_floating_profit.md) — मौजूदा floating profit/loss लें
- [get_margin_level](get_margin_level.md) — margin level प्रतिशत लें
