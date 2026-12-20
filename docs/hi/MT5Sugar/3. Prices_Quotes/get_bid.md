# BID price लें (`get_bid`)

> **Sugar method:** किसी symbol का मौजूदा BID price लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_bid(symbol)`
* **रिटर्न:** BID price `float` के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| `symbol` | `Optional[str]` | trading symbol (जैसे "EURUSD"); None होने पर default_symbol इस्तेमाल होता है |

| Output | Type | विवरण |
|--------|------|-------------|
| `bid` | `float` | Current BID price |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** BID वह कीमत है जिस पर आप SELL कर सकते हैं (long बंद करना / short खोलना)।
* **इसकी ज़रूरत क्यों है:** मौजूदा market price जाँचने और entry/exit point निकालने के लिए।
* **याद रखें:** BID हमेशा ASK से कम होता है (spread = ASK - BID)।

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**क्या होता है:**

1. **Sugar Layer:** symbol की पुष्टि करता है और tick से bid field निकालता है
2. **Service Layer:** SymbolTick dataclass लौटाता है
3. **Account Layer:** आख़िरी tick पाने के लिए gRPC call करता है
4. **Result:** मौजूदा BID price

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## कब उपयोग करें

**Long positions बंद करें** — BID price पर बेचें

**Short positions खोलें** — short के लिए entry price

**कीमत पर नज़र** — मौजूदा market price track करें

**Spread की गणना** — BID और ASK की तुलना करें

**Order की पुष्टि** — जाँचें कि कीमत अनुकूल है या नहीं

---

## 🔗 उपयोग के उदाहरण

### 1) मौजूदा BID price लें

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Long बंद करने से पहले कीमत अनुकूल है या नहीं, जाँचें

```python
# आपके पास 1.08000 पर long position है
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"लक्ष्य पूरा हुआ! लाभ: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"प्रतीक्षा जारी... मौजूदा लाभ: {profit_pips:.1f} pips")
```

---

### 3) Spread निकालें

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## संबंधित methods

**Price से जुड़े methods:**

* `get_ask()` - ASK price (खरीद price)
* `get_spread()` - Spread in points
* `get_price_info()` — कीमतों की पूरी जानकारी (BID, ASK, spread, time)
* `wait_for_price()` — कीमत update होने का इंतज़ार करें

**BID और ASK का अंतर:**

```python
# BID वह कीमत है जिस पर आप बेचते हैं (close long, open short)
bid = await sugar.get_bid("EURUSD")

# ASK वह कीमत है जिस पर आप खरीदते हैं (open long, close short)
ask = await sugar.get_ask("EURUSD")

# Spread = broker की commission
spread = ask - bid
```

---

## आम गलतियाँ

### 1) ASK चाहिए, लेकिन BID का उपयोग करना

```python
# गलत — long position खोलने के लिए BID का उपयोग
bid = await sugar.get_bid("EURUSD")
# Long positions ASK पर खुलती हैं, BID पर नहीं!

# सही — long खोलने के लिए ASK लें
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Not specifying symbol

```python
# गलत — default symbol सेट नहीं है
sugar = MT5Sugar(service)  # No default_symbol
bid = await sugar.get_bid()  # ValueError!

# सही — symbol दें या default सेट करें
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Works
# या
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## उपयोगी सुझाव

1. **Long बंद करने के लिए BID** — आप BID price पर बेचते हैं

2. **Short खोलने के लिए BID** — short entry BID पर होती है

3. **ASK से हमेशा कम** — BID + spread = ASK

4. **get_price_info() का उपयोग करें** — BID, ASK और spread एक साथ लें

5. **real-time में update होता है** — हर tick पर कीमत बदलती है

---

## 📚 यह भी देखें

- [get_ask](get_ask.md) - ASK price प्राप्त करें
- [get_spread](get_spread.md) - bid-ask spread प्राप्त करें
- [get_price_info](get_price_info.md) - BID, ASK और spread की जानकारी एक साथ प्राप्त करें
