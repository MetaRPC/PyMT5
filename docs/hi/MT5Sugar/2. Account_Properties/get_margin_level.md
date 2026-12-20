# Margin level लें (`get_margin_level`)

> **Sugar method:** एक ही call में margin level प्रतिशत (Equity/Margin × 100) लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_margin_level()`
* **रिटर्न:** margin level, `float` (प्रतिशत) के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `margin_level` | `float` | Margin level प्रतिशत |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** इस्तेमाल किए गए margin के मुकाबले equity का अनुपात, प्रतिशत में।
* **इसकी ज़रूरत क्यों है:** account की स्थिति monitor करें और margin call से बचें।
* **सूत्र:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** ACCOUNT_MARGIN_LEVEL constant के साथ service call करता है
2. **Service Layer:** margin level property माँगता है
3. **Account Layer:** terminal को gRPC call करता है
4. **Result:** MT5 से मिला पहले से calculate किया गया margin level

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## कब उपयोग करें

**Risk monitoring** — account की सुरक्षा लगातार जाँचें

**Stop-out से बचाव** — positions जबरन बंद होने से बचें

**Position management** — तय करें कि positions कब बंद या कम करनी हैं

**Trading limits** — margin level की न्यूनतम सीमा तय करें

**Automated systems** — level के आधार पर alerts या actions चलाएँ

---

## 🔗 उपयोग के उदाहरण

### 1) Margin level की बुनियादी जाँच

```python
margin_level = await sugar.get_margin_level()
print(f"margin level: {margin_level:.2f}%")

if margin_level < 200:
    print("चेतावनी: Margin level कम है")
# Output: Margin Level: 450.00%
```

---

### 2) Risk के आधार पर position management

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("गंभीर: Stop-out आसन्न है!")
    # नुकसान वाली positions बंद करें
    await sugar.close_all_positions()
elif margin_level < 200:
    print("चेतावनी: exposure घटाएँ")
    # 50% positions बंद करें
elif margin_level > 500:
    print("Trade करना सुरक्षित है")
```

---

### 3) Margin का पूरा dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("MARGIN स्थिति dashboard")
print("=" * 40)
print(f"इक्विटी:        ${equity:>10,.2f}")
print(f"इस्तेमाल किया गया margin:   ${margin:>10,.2f}")
print(f"उपलब्ध margin:   ${free_margin:>10,.2f}")
print(f"margin level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"स्थिति: {status}")
```

---

## संबंधित methods

**Margin analysis के methods:**

* `get_equity()` - Account की कुल value
* `get_margin()` - इस्तेमाल किया गया margin
* `get_free_margin()` - Available margin
* `get_balance()` — account balance
* `get_account_info()` — account का सारा data एक बार में

**Margin level को समझें:**
```python
# हाथ से गणना
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# या सीधे MT5 से लें
margin_level = await sugar.get_margin_level()

# दोनों का नतीजा एक जैसा होना चाहिए
```

---

## आम गलतियाँ

### 1) Margin level की सीमाएँ न समझना

```python
# गलत — broker की सीमाएँ मालूम न होना
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Positions बंद करनी होंगी")  # तब तक देर हो चुकी होगी!

# सही — समय रहते कार्रवाई करें
if margin_level < 200:
    print("अभी exposure कम करें")
elif margin_level < 100:
    print("गंभीर: तुरंत positions बंद करें")
```

### 2) Zero margin वाली स्थिति को नज़रअंदाज़ करना

```python
# गलत — कोई position न होने पर zero से division होगा
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error if margin = 0!

# सही — get_margin_level() लें या पहले जाँचें
margin_level = await sugar.get_margin_level()
# या जाँच के साथ हाथ से गणना करें:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## उपयोगी सुझाव

1. **Broker की सीमाएँ** — stop-out आमतौर पर 20–50% और margin call 80–100% पर होता है

2. **लगातार monitor करें** — live trading में हर कुछ मिनट में जाँचें

3. **Alerts सेट करें** — 200%, 150% और 100% पर चेतावनी दें

4. **समय रहते कार्रवाई करें** — margin call का इंतज़ार न करें; 200% पर positions घटाएँ

5. **Zero = कोई position नहीं** — कोई open position न होने पर margin level 0 होता है

---

## 📚 यह भी देखें

- [get_margin](get_margin.md) - इस्तेमाल किया गया margin प्राप्त करें
- [get_free_margin](get_free_margin.md) — trading के लिए उपलब्ध margin लें
- [get_equity](get_equity.md) — equity लें (balance + floating P/L)
