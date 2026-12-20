# Spread-ஐப் பெறுதல் (`get_spread`)

> ASK, BID ஆகியவற்றுக்கு இடையிலான தற்போதைய விலை இடைவெளியை விலைக்கான அலகிலேயே வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_spread(symbol)`
* **திருப்பும் மதிப்பு:** விலை இடைவெளி `float` வகையில், அதே விலை அலகில்
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| `symbol` | `Optional[str]` | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`). `None` கொடுத்தால் `default_symbol` பயன்படுத்தப்படும். |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `spread` | `float` | தற்போதைய விலை இடைவெளி (`ASK - BID`), விலை அலகில் |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** விலை இடைவெளி = ASK − BID. வர்த்தகச் செலவைக் கணக்கிடும்போது இந்த வேறுபாட்டையும் சேர்த்துக் கொள்ளலாம்.
* **இது ஏன் தேவை:** வர்த்தகச் செலவை மதிப்பிடவும், விலை இடைவெளி குறைவாக இருக்கும் நேரத்தைக் கண்டறியவும் உதவும்.
* **சூத்திரம்:** EURUSD-இல் விலை இடைவெளியை pip அலகில் பெற `(ASK − BID) × 10,000` என்று கணக்கிடலாம்.

---

## ⚡ செயல்படும் விதம்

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

**கணக்கீடு:** Sugar layer, `tick.ask - tick.bid` மூலம் கணக்கிடுகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## எப்போது பயன்படுத்துவது?

**செலவு பகுப்பாய்வு** - trading செலவுகளைப் புரிந்துகொள்ளவும்

**Trade நேரம்** - spread குறைவான நேரத்தைத் தேர்ந்தெடுக்கவும்

**Broker ஒப்பீடு** - execution செலவுகளை ஒப்பிடவும்

**Scalping** - குறுகிய கால strategies-க்கு முக்கியமானது

**Risk கணக்கீடு** - P/L-இல் spread-ஐயும் சேர்க்கவும்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) தற்போதைய spread-ஐச் சரிபார்த்தல்

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # pips-ஆக மாற்றுதல்

print(f"EURUSD விலை இடைவெளி: {spread:.5f}")
print(f"விலை இடைவெளி (pip): {spread_pips:.1f}")
# வெளியீடு: விலை இடைவெளி (pip): 1.2
```

---

### 2) Trading-க்கு முன் spread குறையக் காத்திருத்தல்

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"குறைந்த விலை இடைவெளி: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"விலை இடைவெளி மிக அதிகம்: {spread_pips:.1f} pips - காத்திருக்கிறது")
```

---

### 3) Break-even விலையைக் கணக்கிடுதல்

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# விலை இடைவெளி மாறாவிட்டால், நட்டமின்றி மூட ASK விலை அந்த இடைவெளி அளவு உயர வேண்டும். பிற கட்டணங்கள் இதில் சேர்க்கப்படவில்லை.
breakeven = ask + spread

print(f"திறந்த விலை (ASK):  {ask:.5f}")
print(f"விலை இடைவெளி:       {spread:.5f}")
print(f"நட்டமின்றி மூடத் தேவையான ASK விலை:   {breakeven:.5f}")
print(f"நட்டமின்றி மூடத் தேவையான விலை உயர்வு: {spread * 10000:.1f} pip")
```

---

## தொடர்புடைய செயல்முறைகள்

**விலைக்கான methods:**

* `get_bid()` - BID விலை
* `get_ask()` - ASK விலை
* `get_price_info()` - Spread உட்பட முழு விலைத் தரவு
* `get_symbol_info()` - வழக்கமான spread உட்பட symbol parameters

**கையால் கணக்கிடுதல்:**

```python
# Method இதைத் தானாகத் திருப்புகிறது:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# அல்லது get_spread()-ஐ நேரடியாகப் பயன்படுத்தவும்:
spread = await sugar.get_spread("EURUSD")
```

---

## பொதுவான தவறுகள்

### 1) விலை அலகுகளையும் pips-ஐயும் குழப்புதல்

```python
# தவறு - spread விலை அலகுகளில் உள்ளது; pips-இல் அல்ல
spread = await sugar.get_spread("EURUSD")
print(f"விலை இடைவெளி: {spread} pips")  # தவறு! 1.2 என்பதற்குப் பதிலாக 0.00012 காட்டும்

# சரி - pips-ஆக மாற்றவும்
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"விலை இடைவெளி: {spread_pips:.1f} pips")
```

### 2) Profit கணக்கீட்டில் spread-ஐச் சேர்க்காமல் விடுதல்

```python
# தவறு - spread-ஐப் புறக்கணித்தல்
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Spread கணக்கில் சேர்க்கப்படவில்லை!

# சரி - spread ஏற்கெனவே கணக்கில் சேர்க்கப்பட்டுள்ளது
# ASK-இல் வாங்கி BID-இல் விற்கும்போது spread இயல்பாகவே செலவாகிறது
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Spread செலவு இதில் அடங்கும்
```

---

## பயனுள்ள குறிப்புகள்

1. **நேரத்துக்கு ஏற்ப மாறும்** - Liquidity குறையும்போது (செய்திகள், சந்தை திறப்பு/மூடல்) spread அதிகரிக்கும்

2. **குறைவாக இருப்பது நல்லது** - EURUSD spread பொதுவாக 0.5–2 pips

3. **மறைமுகச் செலவு** - ஒவ்வொரு trade-இலும் entry, exit விலைகளில் spread தாக்கம் இருக்கும்

4. **Scalping-இல் தாக்கம்** - அதிக spread குறுகிய கால trading-இன் லாபத்தைக் குறைக்கும்

5. **`get_price_info()` பயன்படுத்தவும்** - BID, ASK, spread ஆகியவற்றை ஒரே call-இல் பெறலாம்

---

## 📚 மேலும் படிக்க

- [get_bid](get_bid.md) - BID விலையைப் பெறுதல்
- [get_ask](get_ask.md) - ASK விலையைப் பெறுதல்
- [get_price_info](get_price_info.md) - BID, ASK, spread ஆகியவற்றை ஒன்றாகப் பெறுதல்
