# BID விலையைப் பெறுதல் (`get_bid`)

> ஒரு வர்த்தகக் குறியீட்டின் தற்போதைய விற்கும் விலையை (BID) வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_bid(symbol)`
* **திருப்பும் மதிப்பு:** BID விலை (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| `symbol` | `Optional[str]` | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`). `None` கொடுத்தால் `default_symbol` பயன்படுத்தப்படும். |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `bid` | `float` | தற்போதைய BID விலை |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** தரகர் வாங்கக் குறிப்பிடும் விலை BID. வாங்கும் நிலையை மூடவும் விற்கும் நிலையைத் திறக்கவும் இந்த விலை பொருந்தும்.
* **இது ஏன் தேவை:** தற்போதைய விற்பனை விலையை அறியவும், வர்த்தகத்தைத் திறக்கும் அல்லது மூடும் விலையை மதிப்பிடவும் உதவும்.
* **நினைவில் கொள்ளவும்:** BID பொதுவாக ASK-ஐ விடக் குறைவு (spread = ASK - BID)

---

## ⚡ செயல்படும் விதம்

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

**செயல்படும் வரிசை:**

1. **Sugar அடுக்கு:** வர்த்தகக் குறியீட்டைச் சரிபார்த்து, tick தரவிலிருந்து `bid` புலத்தின் மதிப்பைப் பெறுகிறது.
2. **Service layer:** `SymbolTick` dataclass-ஐத் திருப்புகிறது
3. **Account layer:** கடைசி tick-ஐப் பெற gRPC call செய்கிறது
4. **முடிவு:** தற்போதைய BID விலை

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## எப்போது பயன்படுத்துவது?

**Long positions மூடுதல்** - BID விலையில் விற்பனை

**Short positions திறத்தல்** - short-இன் entry விலை

**விலை கண்காணிப்பு** - தற்போதைய சந்தை விலையைக் கண்காணிக்கவும்

**Spread கணக்கீடு** - BID, ASK விலைகளை ஒப்பிடவும்

**Order சரிபார்ப்பு** - விலை சாதகமாக உள்ளதா எனப் பார்க்கவும்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) தற்போதைய BID விலையைப் பெறுதல்

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD விற்பனை விலை (BID): {bid:.5f}")
# வெளியீடு: EURUSD விற்பனை விலை (BID): 1.08530
```

---

### 2) Long மூடும் முன் விலை சாதகமாக உள்ளதா எனச் சரிபார்த்தல்

```python
# 1.08000 விலையில் வாங்கிய நிலை திறந்திருப்பதாகக் கொள்வோம்.
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"இலக்கை எட்டிவிட்டது. லாபம்: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"காத்திருக்கிறது... தற்போதைய லாபம்: {profit_pips:.1f} pips")
```

---

### 3) Spread-ஐக் கணக்கிடுதல்

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # pips-ஆக மாற்றுதல்

print(f"விற்பனை விலை (BID):    {bid:.5f}")
print(f"வாங்கும் விலை (ASK):    {ask:.5f}")
print(f"விலை இடைவெளி: {spread:.1f} pips")
```

---

## தொடர்புடைய செயல்முறைகள்

**விலைக்கான methods:**

* `get_ask()` - ASK விலை (வாங்கும் விலை)
* `get_spread()` - Points-இல் spread
* `get_price_info()` - BID, ASK, spread, time உட்பட முழு விலைத் தரவு
* `wait_for_price()` - விலை புதுப்பிப்புக்காகக் காத்திருத்தல்

**BID மற்றும் ASK:**

```python
# BID = SELL செய்யும் விலை (long மூட / short திறக்க)
bid = await sugar.get_bid("EURUSD")

# ASK = BUY செய்யும் விலை (long திறக்க / short மூட)
ask = await sugar.get_ask("EURUSD")

# ASK விலைக்கும் BID விலைக்கும் இடையிலான வேறுபாடே spread.
spread = ask - bid
```

---

## பொதுவான தவறுகள்

### 1) ASK தேவைப்படும்போது BID பயன்படுத்துதல்

```python
# தவறு: வாங்கும் நிலையைத் திறக்க BID விலையைப் பயன்படுத்துதல்
bid = await sugar.get_bid("EURUSD")
# வாங்கும் நிலை ASK விலையில் திறக்கப்படும்.

# சரி: வாங்கும் நிலையைத் திறக்க ASK விலையைப் பயன்படுத்துங்கள்.
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Symbol-ஐக் குறிப்பிடாமல் விடுதல்

```python
# தவறு - default symbol அமைக்கப்படவில்லை
sugar = MT5Sugar(service)  # default_symbol இல்லை
bid = await sugar.get_bid()  # ValueError!

# சரி - symbol-ஐக் குறிப்பிடவும் அல்லது default அமைக்கவும்
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # செயல்படும்
# அல்லது
bid = await sugar.get_bid("EURUSD")  # எப்போதும் செயல்படும்
```

---

## பயனுள்ள குறிப்புகள்

1. **Long மூட BID** - BID விலையில் விற்கிறீர்கள்

2. **Short திறக்க BID** - BID விலையில் short தொடங்குகிறது

3. **ASK-ஐ விடக் குறைவு** - BID + spread = ASK

4. **`get_price_info()` பயன்படுத்தவும்** - BID, ASK, spread ஆகியவற்றை ஒரே முறையில் பெறலாம்

5. **நிகழ்நேர புதுப்பிப்பு** - ஒவ்வொரு tick-லும் விலை மாறும்

---

## 📚 மேலும் படிக்க

- [get_ask](get_ask.md) - ASK விலையைப் பெறுதல்
- [get_spread](get_spread.md) - Bid-ask spread-ஐப் பெறுதல்
- [get_price_info](get_price_info.md) - BID, ASK, spread ஆகியவற்றை ஒன்றாகப் பெறுதல்
