# Spread लें (`get_spread`)

> **Sugar method:** मौजूदा spread (ASK - BID) को price units में लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_spread(symbol)`
* **रिटर्न:** spread, `float` में (price units में, pips में नहीं)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ इनपुट / आउटपुट

| इनपुट | प्रकार | विवरण |
|-------|------|-------------|
| `symbol` | `Optional[str]` | trading symbol (जैसे "EURUSD"); None होने पर default_symbol इस्तेमाल होता है |

| Output | Type | विवरण |
|--------|------|-------------|
| `spread` | `float` | मौजूदा spread (ASK - BID), price units में |

---

## 🏛️ मुख्य बातें

* **यह क्या है:** Spread = ASK - BID; हर trade पर broker को चुकाई जाने वाली लागत।
* **इसकी ज़रूरत क्यों है:** trading costs समझने और कम spread वाला समय चुनने के लिए।
* **सूत्र:** Spread (pips) = (ASK - BID) × 10000 (EURUSD के लिए)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**गणना:** Sugar layer calculates `tick.ask - tick.bid`

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## कब उपयोग करें

**लागत का आकलन** — trading fees समझें

**trade का समय** — कम spread वाले समय चुनें

**Broker की तुलना** — execution costs की तुलना करें

**Scalping** — short-term strategies के लिए यह अहम है

**Risk की गणना** — P/L में spread को शामिल करें

---

## 🔗 उपयोग के उदाहरण

### 1) मौजूदा spread जाँचें

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD का spread: {spread:.5f}")
print(f"Spread (pips में): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Trading से पहले कम spread की प्रतीक्षा करें

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"अच्छा spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread बहुत ज़्यादा है: {spread_pips:.1f} pips — प्रतीक्षा")
```

---

### 3) Break-even price निकालें

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK पर खरीदने के बाद break-even के लिए कीमत को spread जितना बढ़ना होगा
breakeven = ask + spread

print(f"Entry (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"breakeven:   {breakeven:.5f}")
print(f"लाभ के लिए इतनी price movement चाहिए: {spread * 10000:.1f} pips")
```

---

## संबंधित methods

**Price से जुड़े methods:**

* `get_bid()` - BID price
* `get_ask()` - ASK price
* `get_price_info()` — spread सहित कीमतों की पूरी जानकारी
* `get_symbol_info()` — आम spread सहित symbol parameters

**हाथ से गणना:**

```python
# method यह गणना अपने-आप करता है:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# या सीधे get_spread() का उपयोग करें:
spread = await sugar.get_spread("EURUSD")
```

---

## आम गलतियाँ

### 1) price units और pips में भ्रमित होना

```python
# गलत — spread price units में है, pips में नहीं
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # गलत! इसमें दिखता है 0.00012, not 1.2

# सही — pips में बदलें
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) profit की गणना में spread शामिल न करना

```python
# गलत — spread को नज़रअंदाज़ करना
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Doesn't account for spread!

# सही — spread पहले से शामिल है
# ASK पर खरीदने और BID पर बेचने पर spread अपने-आप लागत में शामिल होता है
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Includes spread cost
```

---

## उपयोगी सुझाव

1. **समय के साथ बदलता है** — कम liquidity के समय spread बढ़ता है (news या market खुलने/बंद होने पर)

2. **कम होना बेहतर है** — EURUSD का आम spread: 0.5–2 pips

3. **छिपी हुई लागत** — हर trade में entry और exit, दोनों पर spread चुकाना पड़ता है

4. **scalping के लिए नुकसानदेह** — अधिक spread से short-term trading लाभहीन हो सकती है

5. **`get_price_info()` इस्तेमाल करें** — एक call में BID, ASK और spread पाएँ

---

## 📚 यह भी देखें

- [get_bid](get_bid.md) - BID price प्राप्त करें
- [get_ask](get_ask.md) - ASK price प्राप्त करें
- [get_price_info](get_price_info.md) - BID, ASK और spread की जानकारी एक साथ प्राप्त करें
