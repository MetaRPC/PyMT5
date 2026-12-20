# free margin लें (`get_free_margin`)

> **Sugar method:** एक ही call में नई positions के लिए उपलब्ध margin लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_free_margin()`
* **रिटर्न:** free margin, `float` के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `free_margin` | `float` | Trading के लिए उपलब्ध margin |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** Equity में से used margin घटाने पर बची राशि — नई positions खोलने के लिए उपलब्ध funds।
* **इसकी ज़रूरत क्यों है:** trade खोलने से पहले पर्याप्त margin होने की पुष्टि करें।
* **सूत्र:** Free Margin = Equity - Used Margin

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** ACCOUNT_MARGIN_FREE constant के साथ service call करता है
2. **Service Layer:** account से यह property माँगता है
3. **Account Layer:** property enum के साथ gRPC call करता है
4. **Result:** MT5 द्वारा गणना किया गया उपलब्ध margin

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## कब उपयोग करें

**Trading से पहले** — नई positions खोलने से पहले हमेशा जाँचें

**Position sizing** — अधिकतम सुरक्षित volume निकालें

**Risk management** — पर्याप्त margin buffer बनाए रखें

**कई orders** — नियोजित trades के लिए margin की पुष्टि करें

**विफलता से बचाव** — "not enough money" errors से बचें

---

## 🔗 उपयोग के उदाहरण

### 1) Position खोलने से पहले जाँचें

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Trade करने के लिए margin पर्याप्त नहीं है")
    return

# आगे बढ़ना सुरक्षित है
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) अधिकतम position size की गणना

```python
free_margin = await sugar.get_free_margin()
# मान लें कि 1 lot के लिए लगभग 1000 margin चाहिए
max_lots = free_margin / 1000

print(f"उपलब्ध margin:  ${free_margin:.2f}")
print(f"अधिकतम lots:     {max_lots:.2f}")

# बेहतर: calculate_position_size() का उपयोग करें
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Margin की स्थिति monitor करें

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"इक्विटी:       ${equity:.2f}")
print(f"इस्तेमाल किया गया margin:  ${margin:.2f}")
print(f"उपलब्ध margin:  ${free_margin:.2f}")
print(f"margin level: {margin_level:.0f}%")

if free_margin < 500:
    print("चेतावनी: free margin कम है!")
```

---

## संबंधित methods

**Margin से जुड़े methods:**

* `get_margin()` - अभी इस्तेमाल हो रहा margin
* `get_equity()` - Account की कुल value
* `get_margin_level()` - Margin level प्रतिशत
* `calculate_required_margin()` — नियोजित trade के लिए margin निकालें
* `can_open_position()` — जाँचें कि trade किया जा सकता है या नहीं

**Margin जाँचने का तरीका:**
```python
# हाथ से जाँच
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # trade करना सुरक्षित है
    pass

# या helper का उपयोग करें
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## आम गलतियाँ

### 1) Trading से पहले margin न जाँचना

```python
# गलत — margin जाँचे बिना trading करना
ticket = await sugar.buy_market("EURUSD", 1.0)  # विफल हो सकता है!

# सही — पहले free margin की पुष्टि करें
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Rough estimate
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) पुरानी margin value का उपयोग

```python
# गलत — एक बार जाँचकर वही value दोबारा इस्तेमाल करना
free_margin = await sugar.get_free_margin()
# ... बाद में ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin might have changed!

# सही — हर trade से पहले जाँचें
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## उपयोगी सुझाव

1. **हमेशा जाँचें** — free margin की पुष्टि किए बिना trade न करें

2. **calculate_required_margin() का उपयोग करें** — मोटे अनुमान से अधिक सटीक

3. **कुछ margin सुरक्षित रखें** — free margin का 100% इस्तेमाल न करें (20–30% बचाकर रखें)

4. **Margin बदलता रहता है** — free margin हर price tick के साथ update होता है

5. **can_open_position() का उपयोग करें** — यह margin check के साथ दूसरी validations भी करता है

---

## 📚 यह भी देखें

- [get_margin](get_margin.md) - इस्तेमाल किया गया margin प्राप्त करें
- [get_margin_level](get_margin_level.md) — margin level प्रतिशत लें
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — trade के लिए ज़रूरी margin निकालें
