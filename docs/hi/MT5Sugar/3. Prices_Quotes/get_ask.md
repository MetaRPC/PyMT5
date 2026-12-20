# ASK price लें (`get_ask`)

> **Sugar method:** किसी symbol का मौजूदा ASK price लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_ask(symbol)`
* **रिटर्न:** ASK price `float` के रूप में
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| `symbol` | `Optional[str]` | trading symbol (जैसे "EURUSD"); None होने पर default_symbol इस्तेमाल होता है |

| Output | Type | विवरण |
|--------|------|-------------|
| `ask` | `float` | Current ASK price |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** ASK वह कीमत है जिस पर आप BUY कर सकते हैं (long खोलना / short बंद करना)।
* **इसकी ज़रूरत क्यों है:** long positions खोलने, short बंद करने और execution price जाँचने के लिए।
* **याद रखें:** ASK हमेशा BID से ज़्यादा होता है (आप spread चुकाते हैं)।

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## कब उपयोग करें

**Long positions खोलें** — ASK price पर खरीदें

**Short positions बंद करें** — short से निकलने की कीमत

**Entry cost निकालें** — ASK + spread

**Spread पर नज़र** — ASK - BID

**Order की पुष्टि** — अनुकूल कीमत की पुष्टि करें

---

## 🔗 उपयोग के उदाहरण

### 1) मौजूदा ASK पर long position खोलें

```python
ask = await sugar.get_ask("EURUSD")
print(f"ASK पर long खोल रहे हैं: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Position ASK price पर खुलेगी
```

---

### 2) Spread समेत कुल entry cost निकालें

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Cost:   ASK + spread = {ask:.5f}")
```

---

### 3) अनुकूल ASK price की प्रतीक्षा करें

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"अच्छी कीमत! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## संबंधित methods

**Price से जुड़े methods:**

* `get_bid()` — BID price (बेचने की कीमत)
* `get_spread()` - Spread in points
* `get_price_info()` — कीमतों की पूरी जानकारी
* `wait_for_price()` — कीमत update होने का इंतज़ार करें

**कीमतों का संबंध:**
```python
# ASK वह कीमत है जिस पर आप खरीदते हैं
ask = await sugar.get_ask("EURUSD")

# BID वह कीमत है जिस पर आप बेचते हैं
bid = await sugar.get_bid("EURUSD")

# यह हमेशा सही है:
assert ask > bid
```

---

## आम गलतियाँ

### 1) BID चाहिए, लेकिन ASK का उपयोग करना

```python
# गलत — long बंद करने के लिए ASK का उपयोग
ask = await sugar.get_ask("EURUSD")
# Long positions BID पर बंद होती हैं, ASK पर नहीं!

# सही — long को BID पर बंद करें
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) spread की लागत भूल जाना

```python
# गलत — spread को ध्यान में नहीं रखा गया
ask = await sugar.get_ask("EURUSD")
# break-even के लिए कीमत को spread जितना बढ़ना होगा!

# सही — spread को हिसाब में शामिल करें
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"ज़रूरत {spread_pips:.1f} pips सिर्फ़ break-even के लिए")
```

---

## उपयोगी सुझाव

1. **Long खोलने के लिए ASK** — ASK price पर खरीदें

2. **Short बंद करने के लिए ASK** — short से ASK पर निकलें

3. **BID से हमेशा ज़्यादा** — ASK = BID + spread

4. **Spread आपकी लागत है** — profit के लिए spread की भरपाई ज़रूरी है

5. **get_price_info() का उपयोग करें** — BID और ASK एक साथ पाएँ

---

## 📚 यह भी देखें

- [get_bid](get_bid.md) - BID price प्राप्त करें
- [get_spread](get_spread.md) - bid-ask spread प्राप्त करें
- [get_price_info](get_price_info.md) - BID, ASK और spread की जानकारी एक साथ प्राप्त करें
