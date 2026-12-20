# Account की जानकारी लें (`get_account_info`)

> **Sugar method:** account की पूरी जानकारी को structured dataclass के रूप में लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_account_info()`
* **रिटर्न:** 10 fields वाला `AccountInfo` dataclass
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Account की पूरी जानकारी |

**AccountInfo fields:**

- `login` (int) - account number
- `balance` (float) — खाते का balance
- `equity` (float) - मौजूदा equity
- `profit` (float) - floating P/L
- `margin` (float) - इस्तेमाल किया गया margin
- `free_margin` (float) — उपलब्ध free margin
- `margin_level` (float) — margin level प्रतिशत
- `leverage` (int) - account leverage
- `currency` (str) - account currency
- `company` (str) - Broker का नाम

---

## 🏛️ मुख्य बातें

* **यह क्या है:** एक ही method से account का सारा data एक बार में मिलता है।
* **इसकी ज़रूरत क्यों है:** 10 से अधिक अलग methods call करने से अधिक efficient है।
* **फ़ायदा:** कई requests की जगह केवल एक API call।

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** service call करके result को AccountInfo dataclass में रखता है
2. **Service Layer:** अंदर 5 gRPC calls करता है और AccountSummary लौटाता है
3. **Account Layer:** account_summary() और account_info_double() की 4 calls को जोड़ता है
4. **Result:** एक dataclass में account की पूरी snapshot

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## कब उपयोग करें

**Account dashboard** — account के सभी metrics दिखाएँ

**Risk checks** — एक साथ कई parameters की पुष्टि करें

**Logging** — account की पूरी state दर्ज करें

**Decision making** — trading logic के लिए सारा data लें

**Efficiency** — कई अलग-अलग calls की जगह इसका उपयोग करें

---

## 🔗 उपयोग के उदाहरण

### 1) Account का सारा data एक बार में लें

```python
info = await sugar.get_account_info()

print(f"खाता:      {info.login}")
print(f"बैलेंस:      ${info.balance:.2f}")
print(f"इक्विटी:       ${info.equity:.2f}")
print(f"profit:       ${info.profit:+.2f}")
print(f"उपलब्ध margin:  ${info.free_margin:.2f}")
print(f"margin level: {info.margin_level:.2f}%")
print(f"leverage:     1:{info.leverage}")
print(f"मुद्रा:     {info.currency}")
```

---

### 2) Efficient और inefficient तरीके

```python
# अक्षम तरीका — 6 अलग-अलग calls
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFICIENT — 1 call में सब कुछ मिल जाता है
info = await sugar.get_account_info()
# यहाँ से लें: info.balance, info.equity, info.margin आदि
```

---

### 3) Account की पूरी health जाँच

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ACCOUNT की स्थिति रिपोर्ट")
print("=" * 50)
print(f"broker:        {info.company}")
print(f"खाता:       {info.login}")
print(f"मुद्रा:         {info.currency}")
print(f"leverage:      1:{info.leverage}")
print("-" * 50)
print(f"बैलेंस:       ${info.balance:>12,.2f}")
print(f"इक्विटी:        ${info.equity:>12,.2f}")
print(f"Profit/हानि:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"इस्तेमाल किया गया margin:   ${info.margin:>12,.2f}")
print(f"उपलब्ध margin:   ${info.free_margin:>12,.2f}")
print(f"margin level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Health का आकलन
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"स्थिति: {status}")
```

---

## संबंधित methods

**अलग-अलग getters (कम efficient):**

* `get_balance()` — केवल balance
* `get_equity()` — केवल equity
* `get_margin()` — केवल margin
* `get_free_margin()` — केवल free margin
* `get_margin_level()` — केवल margin level
* `get_floating_profit()` — केवल floating P/L

**बेहतर तरीका:**

```python
# अगर 1–2 values चाहिए:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# अगर 3 या अधिक values चाहिए:
info = await sugar.get_account_info()
# info.balance, info.equity, info.margin आदि इस्तेमाल करें
```

---

## आम गलतियाँ

### 1) एक call से काम होने पर कई calls करना

```python
# गलत — बेवजह कई calls
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# gRPC के 4 अलग-अलग round trip!

# सही — efficient तरीका
info = await sugar.get_account_info()
# 1 call से सभी fields मिलती हैं
```

### 2) dataclass का सही उपयोग न करना

```python
# गलत — पहले से मौजूद जानकारी फिर से बनाना
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# सीधे info का उपयोग करें!

# सही — dataclass को सीधे इस्तेमाल करें
info = await sugar.get_account_info()
print(f"बैलेंस: ${info.balance:.2f}")
print(f"इक्विटी: ${info.equity:.2f}")
```

---

## उपयोगी सुझाव

1. **Dashboard के लिए उपयोग करें** — account की पूरी state दिखाने के लिए उपयुक्त

2. **Efficiency के लिए cache करें** — कई fields चाहिए हों तो एक बार call करके result दोबारा इस्तेमाल करें

3. **Dataclass के फ़ायदे** — IDE में type hints और auto-completion

4. **Margin की स्थिति जाँचें** — risk monitoring के लिए `margin_level` और `free_margin` लें

5. **एक call का फ़ायदा** — कई अलग method calls से अधिक efficient

---

## 📚 यह भी देखें

- [get_balance](get_balance.md) — खाते का मौजूदा balance लें
- [get_equity](get_equity.md) — equity लें (balance + floating P/L)
- [get_margin](get_margin.md) - इस्तेमाल किया गया margin प्राप्त करें
