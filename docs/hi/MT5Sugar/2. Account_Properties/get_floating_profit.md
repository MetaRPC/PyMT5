# Floating profit लें (`get_floating_profit`)

> **Sugar method:** सभी open positions का कुल unrealized P/L लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_floating_profit()`
* **रिटर्न:** floating profit/loss, `float` के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Method signature

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| *None* | - | किसी parameter की ज़रूरत नहीं |

| Output | Type | विवरण |
|--------|------|-------------|
| `profit` | `float` | कुल floating profit (positive) या loss (negative) |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** सभी open positions के unrealized profit/loss का कुल योग।
* **इसकी ज़रूरत क्यों है:** positions बंद किए बिना वास्तविक समय में performance track करें।
* **सूत्र:** floating P/L = Equity - Balance

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** ACCOUNT_PROFIT constant के साथ service call करता है
2. **Service Layer:** account से profit property माँगता है
3. **Account Layer:** terminal को gRPC call करता है
4. **Result:** सभी open positions का P/L योग, जो हर tick पर update होता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## कब उपयोग करें

**Performance tracking** — positions बंद किए बिना profit monitor करें

**Risk management** — जाँचें कि losses तय सीमा से अधिक तो नहीं

**Take profit के फैसले** — लाभ वाली positions कब बंद करनी हैं, तय करें

**Stop loss monitoring** — देखें कि losses स्वीकार्य सीमा में हैं या नहीं

**Dashboard display** — वास्तविक समय का account P/L दिखाएँ

---

## 🔗 उपयोग के उदाहरण

### 1) floating P/L की बुनियादी जाँच

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"profit: +${profit:.2f}")
else:
    print(f"हानि: ${profit:.2f}")

# Output: Profit: +$125.50
```

---

### 2) Balance के मुकाबले performance track करें

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# पुष्टि करें: equity = balance + floating_pl होना चाहिए
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"शुरुआती balance: ${balance:.2f}")
print(f"floating P/L:     ${floating_pl:+.2f}")
print(f"मौजूदा equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"रिटर्न:           {profit_percent:+.2f}%")
```

---

### 3) Risk management — loss limit पार होने पर बंद करें

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"बैलेंस:      ${balance:.2f}")
print(f"floating P/L: ${floating_pl:+.2f}")
print(f"अधिकतम नुकसान:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Loss की सीमा पार हो गई — सभी positions बंद कर रहे हैं")
    await sugar.close_all_positions()
```

---

## संबंधित methods

**P/L track करने के methods:**

* `get_balance()` — शुरुआती पूँजी + बंद trades का नतीजा
* `get_equity()` - Balance + floating P/L
* `get_total_profit()` — `get_floating_profit()` का दूसरा नाम
* `get_profit_by_symbol()` - P/L for specific symbol
* `get_profit()` — दी गई अवधि का पुराना profit

**P/L का संबंध:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# ये दोनों बराबर हैं:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## आम गलतियाँ

### 1) Floating और realized profit में भ्रम

```python
# गलत — floating profit अभी realized नहीं हुआ है
floating_pl = await sugar.get_floating_profit()
print(f"मुझे ${floating_pl:.2f} का लाभ हुआ")  # अभी लाभ realized नहीं हुआ है!

# सही — profit तभी realized होता है जब positions बंद हों
balance_before = await sugar.get_balance()
# ... positions बंद करें ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realized profit: ${realized_profit:.2f}")
```

### 2) negative values को न संभालना

```python
# गलत — मान लेना कि profit हमेशा positive होगा
profit = await sugar.get_floating_profit()
print(f"profit: ${profit:.2f}")  # value negative हो तो यह भ्रमित कर सकता है!

# सही — positive या negative sign साफ़ दिखाएँ
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"profit: +${profit:.2f}")
else:
    print(f"हानि: ${profit:.2f}")
```

---

## उपयोगी सुझाव

1. **वास्तविक समय में update होता है** — हर price tick के साथ floating P/L बदलता है

2. **बंद होने तक profit realized नहीं होता** — position बंद करने से पहले floating profit गायब हो सकता है

3. **Monitoring के लिए उपयोग करें** — नज़र रखें, लेकिन फैसलों के लिए केवल इसी पर निर्भर न रहें

4. **Equity का सूत्र** — Equity = Balance + floating P/L (हमेशा)

5. **हर symbol का अलग हिसाब** — `get_profit_by_symbol()` इस्तेमाल करें

---

## 📚 यह भी देखें

- [get_equity](get_equity.md) — equity लें (balance + floating P/L)
- [get_balance](get_balance.md) — खाते का मौजूदा balance लें
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — किसी खास symbol का profit लें
