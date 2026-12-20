# इस्तेमाल किया गया margin लें (`get_margin`)

> **Sugar method:** एक ही call में अभी इस्तेमाल हो रहा margin (locked funds) लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_margin()`
* **रिटर्न:** इस्तेमाल किया गया margin as `float`
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_margin(self) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `margin` | `float` | अभी इस्तेमाल हो रहा margin |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** आपकी सभी open positions में locked margin का कुल योग।
* **इसकी ज़रूरत क्यों है:** नई trades खोलने से पहले उपलब्ध margin जाँचें और margin level निकालें।
* **सूत्र:** मौजूदा open positions बनाए रखने के लिए आवश्यक कुल margin।

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** ACCOUNT_MARGIN constant के साथ service call करता है
2. **Service Layer:** margin के property_id के साथ account call करता है
3. **Account Layer:** चुने हुए property enum के साथ gRPC call करता है
4. **Result:** इस्तेमाल किया गया margin as float

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## कब उपयोग करें

**Trading से पहले** — जाँचें कि नई positions के लिए free margin है या नहीं

**Risk management** — account size के मुकाबले margin के उपयोग पर नज़र रखें

**Margin level की गणना** — (Equity / Margin) * 100 निकालें

**Position sizing** — margin limits से अधिक जाने से बचें

**कई positions** — कुल margin commitment track करें

---

## 🔗 उपयोग के उदाहरण

### 1) बुनियादी उपयोग

```python
margin = await sugar.get_margin()
print(f"इस्तेमाल किया गया margin: ${margin:.2f}")
# Output: Used Margin: $500.00
```

---

### 2) Trading से पहले उपलब्ध margin जाँचें

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"इक्विटी:        ${equity:.2f}")
print(f"इस्तेमाल किया गया margin:   ${margin:.2f}")
print(f"उपलब्ध margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("Trade करने के लिए free margin पर्याप्त नहीं है")
```

---

### 3) Margin level की गणना

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"margin level: {margin_level:.2f}%")

    if margin_level < 200:
        print("चेतावनी: Margin level कम है")
    elif margin_level < 100:
        print("खतरा: Stop-out का जोखिम!")
else:
    print("कोई open position नहीं है")
```

---

## संबंधित methods

**Margin से जुड़े methods:**

* `get_free_margin()` - Trading के लिए उपलब्ध margin
* `get_margin_level()` - Margin level प्रतिशत
* `get_equity()` — account की मौजूदा value
* `calculate_required_margin()` — नियोजित trade के लिए margin निकालें
* `get_account_info()` — margin समेत account का सारा data

**Margin की गणना:**

```python
# हाथ से गणना
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# या इसके लिए बने methods का उपयोग करें
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## आम गलतियाँ

### 1) margin और balance में भ्रमित होना

```python
# गलत — margin, balance नहीं है
margin = await sugar.get_margin()
print(f"मेरे खाते में ${margin:.2f} margin है")  # यह locked है, इस्तेमाल के लिए उपलब्ध नहीं!

# सही — balance या equity लें
balance = await sugar.get_balance()
print(f"बैलेंस: ${balance:.2f}")
```

### 2) trade से पहले margin न जाँचना

```python
# गलत — margin जाँचे बिना trade खोलना
ticket = await sugar.buy_market("EURUSD", 1.0)  # विफल हो सकता है!

# सही — पहले free margin की पुष्टि करें
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margin पर्याप्त नहीं है")
```

---

## उपयोगी सुझाव

1. **Zero margin = कोई position नहीं** — कोई open position न होने पर margin 0 होता है

2. **Leverage के साथ margin बदलता है** — leverage कम हो तो ज़्यादा margin चाहिए

3. **Margin level पर नज़र रखें** — सुरक्षा के लिए इसे 200% से ऊपर रखें

4. **get_free_margin() का उपयोग करें** — equity - margin की गणना से सरल

5. **Trading से पहले गणना करें** — trades की योजना के लिए `calculate_required_margin()` लें

---

## 📚 यह भी देखें

- [get_free_margin](get_free_margin.md) — trading के लिए उपलब्ध margin लें
- [get_margin_level](get_margin_level.md) — margin level प्रतिशत लें
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — trade के लिए ज़रूरी margin निकालें
