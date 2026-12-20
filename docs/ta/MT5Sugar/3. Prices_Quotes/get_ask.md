# ASK விலையைப் பெறுதல் (`get_ask`)

> ஒரு வர்த்தகக் குறியீட்டின் தற்போதைய வாங்கும் விலையை (ASK) வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_ask(symbol)`
* **திருப்பும் மதிப்பு:** ASK விலை (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ உள்ளீடு / வெளியீடு

| உள்ளீடு | வகை | விளக்கம் |
|-------|------|-------------|
| `symbol` | `Optional[str]` | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`). `None` கொடுத்தால் `default_symbol` பயன்படுத்தப்படும். |

| வெளியீடு | வகை | விளக்கம் |
|--------|------|-------------|
| `ask` | `float` | தற்போதைய ASK விலை |

---

## 🏛️ அடிப்படை செயல்பாடு

* **இது என்ன:** தரகர் விற்கக் குறிப்பிடும் விலை ASK. வாங்கும் நிலையைத் திறக்கவும் விற்கும் நிலையை மூடவும் இந்த விலை பொருந்தும்.
* **இது ஏன் தேவை:** வாங்கும் நிலையைத் திறக்கவும், விற்கும் நிலையை மூடவும், ஆர்டர் எந்த விலையில் நிறைவேறலாம் என்று பார்க்கவும் ASK விலை உதவும்.
* **நினைவில் கொள்ளவும்:** ASK பொதுவாக BID-ஐ விட அதிகம். இரண்டுக்கும் இடையிலான வித்தியாசமே spread.

---

## ⚡ செயல்படும் விதம்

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

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## எப்போது பயன்படுத்துவது?

**Long positions திறத்தல்** - ASK விலையில் வாங்குதல்

**Short positions மூடுதல்** - short-இலிருந்து வெளியேறும் விலை

**Entry செலவைக் கணக்கிடுதல்** - ASK + spread

**Spread கண்காணிப்பு** - ASK - BID

**Order சரிபார்ப்பு** - விலை சாதகமாக உள்ளதா எனப் பார்க்கவும்

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) தற்போதைய ASK விலையில் long திறத்தல்

```python
ask = await sugar.get_ask("EURUSD")
print(f"வாங்கும் நிலை திறக்கப்படும் ASK விலை: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# வாங்கும் நிலை ASK விலையில் திறக்கப்படும்.
```

---

### 2) Spread உடன் மொத்த entry செலவைக் கணக்கிடுதல்

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"விற்பனை விலை (BID):    {bid:.5f}")
print(f"வாங்கும் விலை (ASK):    {ask:.5f}")
print(f"விலை இடைவெளி: {spread:.5f}")
print(f"வாங்கும் விலை (ASK): {ask:.5f}")
```

---

### 3) சாதகமான ASK விலைக்காகக் காத்திருத்தல்

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"சாதகமான விலை! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## தொடர்புடைய செயல்முறைகள்

**விலைக்கான methods:**

* `get_bid()` - BID விலை (விற்பனை விலை)
* `get_spread()` - Points-இல் spread
* `get_price_info()` - முழு விலைத் தரவு
* `wait_for_price()` - விலை புதுப்பிப்புக்காகக் காத்திருத்தல்

**விலைகளின் தொடர்பு:**
```python
# ASK = BUY செய்யும் விலை
ask = await sugar.get_ask("EURUSD")

# BID = SELL செய்யும் விலை
bid = await sugar.get_bid("EURUSD")

# எப்போதும் பொருந்துவது:
assert ask > bid
```

---

## பொதுவான தவறுகள்

### 1) BID தேவைப்படும்போது ASK பயன்படுத்துதல்

```python
# தவறு: வாங்கிய நிலையை மூட ASK விலையைப் பயன்படுத்துதல்
ask = await sugar.get_ask("EURUSD")
# வாங்கிய நிலை BID விலையில் மூடப்படும்.

# சரி: வாங்கிய நிலையை BID விலையில் மூடுங்கள்.
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Spread செலவை மறத்தல்

```python
# தவறு - spread-ஐக் கணக்கில் கொள்ளாதது
ask = await sugar.get_ask("EURUSD")
# நட்டமின்றி வெளியேற விலை குறைந்தது spread அளவு நகர வேண்டும்!

# சரி - spread-ஐக் கணக்கில் கொள்ளவும்
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"நட்டமின்றி வெளியேறவே {spread_pips:.1f} pips தேவை")
```

---

## பயனுள்ள குறிப்புகள்

1. **Long திறக்க ASK** - ASK விலையில் வாங்குகிறீர்கள்

2. **Short மூட ASK** - ASK விலையில் short-இலிருந்து வெளியேறுகிறீர்கள்

3. **BID-ஐ விட அதிகம்** - ASK = BID + spread

4. **Spread ஒரு செலவு** - லாபம் பெற விலை spread அளவைத் தாண்டி நகர வேண்டும்

5. **`get_price_info()` பயன்படுத்தவும்** - BID, ASK இரண்டையும் ஒன்றாகப் பெறலாம்

---

## 📚 மேலும் படிக்க

- [get_bid](get_bid.md) - BID விலையைப் பெறுதல்
- [get_spread](get_spread.md) - Bid-ask spread-ஐப் பெறுதல்
- [get_price_info](get_price_info.md) - BID, ASK, spread ஆகியவற்றை ஒன்றாகப் பெறுதல்
