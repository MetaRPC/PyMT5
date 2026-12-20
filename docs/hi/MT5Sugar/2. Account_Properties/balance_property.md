# Balance property (`balance`)

> **Async property:** `get_balance()` लिखने का एक वैकल्पिक तरीका।

**API जानकारी:**

* **प्रॉपर्टी:** `await sugar.balance`
* **रिटर्न:** मौजूदा balance, `float` के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Property signature

```python
@property
async def balance(self) -> float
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

* **यह क्या है:** balance पाने के लिए Python property syntax।
* **इसका उपयोग क्यों करें:** `get_balance()` की तुलना में अधिक साफ़ और Pythonic syntax।
* **अंतर:** `await sugar.balance` और `await sugar.get_balance()` — दोनों का नतीजा एक जैसा है।

---

## ⚡ अंदरूनी कार्यप्रणाली

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**क्या होता है:**

1. **Property:** `get_balance()` method को call करता है
2. **वही प्रक्रिया:** सीधे `get_balance()` call करने जैसा ही है

**संबंधित फ़ाइलें:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## कब उपयोग करें

**साफ़ syntax** — जब आप property वाला तरीका पसंद करते हैं

**जल्दी access** — balance जाँचने के लिए छोटा code

**Pythonic code** — Python का ज़्यादा सहज syntax

---

## 🔗 उपयोग के उदाहरण

### 1) Property और method syntax की तुलना

```python
# property का उपयोग (ज़्यादा साफ़ syntax)
balance = await sugar.balance
print(f"बैलेंस: ${balance:.2f}")

# method का उपयोग (पारंपरिक तरीका)
balance = await sugar.get_balance()
print(f"बैलेंस: ${balance:.2f}")

# दोनों बिल्कुल एक जैसे हैं
```

---

### 2) Expressions में उपयोग

```python
# property syntax ज़्यादा साफ़ दिखता है
if await sugar.balance < 1000:
    print("Balance कम है")

# method syntax से तुलना
if await sugar.get_balance() < 1000:
    print("Balance कम है")
```

---

### 3) कई properties एक साथ

```python
# properties के साथ syntax बहुत साफ़ रहता है
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"बैलेंस: ${balance:.2f}")
print(f"इक्विटी:  ${equity:.2f}")
print(f"profit:  ${profit:+.2f}")
```

---

## संबंधित properties

**अन्य async properties:**

* `equity` - मौजूदा equity
* `margin` - इस्तेमाल किया गया margin
* `free_margin` - free margin
* `margin_level` - margin level %
* `profit` — floating profit/loss

**इसके बराबर methods:**

* `get_balance()` — नतीजा वही, syntax अलग
* `get_account_info()` — account का सारा data एक बार में लें

---

## आम गलतियाँ

### 1) await भूल जाना

```python
# गलत — await नहीं लगाया
balance = sugar.balance  # Returns coroutine!

# सही — properties को हमेशा await करें
balance = await sugar.balance
```

### 2) property की value set करने की कोशिश

```python
# गलत — properties केवल पढ़ने के लिए हैं
sugar.balance = 10000  # Not allowed!

# properties केवल पढ़ने के लिए हैं
balance = await sugar.balance  # Correct
```

---

## उपयोगी सुझाव

1. **अपनी पसंद का तरीका चुनें** — properties और methods दोनों एक जैसा काम करते हैं

2. **यह अब भी async है** — methods की तरह properties को भी await करना होगा

3. **Read-only** — properties के ज़रिए value set नहीं कर सकते

4. **IDE support** — auto-completion में properties दिखाई देती हैं

5. **get_account_info() का उपयोग करें** — कई values के लिए यह अधिक efficient है

---

## 📚 यह भी देखें

- [get_balance](get_balance.md) — balance पाने का method वाला तरीका
- [get_equity](get_equity.md) — equity लें (balance + floating P/L)
