## symbol_info_margin_rate — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_margin_rate()`-ஐப் பயன்படுத்தி, trading திசையைப் பொறுத்து **ஒரு trading symbol-க்கான margin தேவைகளைப் பெறுவது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

தேவையான மார்ஜின், ஆர்டரின் திசையைப் பொறுத்தது. **BUY, SELL ஆகியவற்றுக்கு வெவ்வேறு விகிதங்கள் இருக்கலாம்.**

பின்வருவனவற்றை அறிய இந்த method பயன்படும்:

* ஒரு position-ஐத் திறக்க எவ்வளவு margin தேவை
* வாங்குவதற்கும் விற்பதற்கும் நிபந்தனைகள் ஒன்றா
* account வகையோ instrument-ஓ margin கணக்கீட்டை எவ்வாறு பாதிக்கிறது

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்க வேண்டும்
* `symbol` — trading symbol-இன் பெயர் (எ.கா., `"XAUUSD"`)
* `order_type` — trading திசையைக் குறிப்பிடுகிறது (`BUY`, `SELL` போன்றவை)
* `deadline` மற்றும் `cancellation_event` செயல்படும் நேரத்தைக் கட்டுப்படுத்தும்
* margin coefficients கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — BUY மற்றும் SELL-க்கான Margin-ஐ ஒப்பிடுதல்

```python
# BUY-க்கான margin rates-ஐப் பெறுதல்
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-க்கான margin rates-ஐப் பெறுதல்
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD-க்கான Margin விகிதங்கள்:")
print(f"  BUY - ஆரம்பம்: {buy_rates.initial_margin_rate}, பராமரிப்பு: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - ஆரம்பம்: {sell_rates.initial_margin_rate}, பராமரிப்பு: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  இரு திசைகளுக்கும் ஒரே margin rates (hedge account)")
else:
    print("  Margin rates வேறுபடுகின்றன (account வகையைச் சரிபார்க்கவும்)")
```

இந்த எடுத்துக்காட்டில், ஒரே symbol-க்கு வெவ்வேறு trading திசைகளுடன் method இருமுறை அழைக்கப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ BUY-க்கான Margin parameters-ஐக் கோருதல்

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

இந்த நிலையில்:

* ஒரு asynchronous call செயல்படுத்தப்படுகிறது
* symbol பெயரும் BUY order வகையும் terminal-க்கு அனுப்பப்படுகின்றன
* வாங்குவதற்கான margin parameters கொண்ட object திரும்புகிறது

திரும்பிய object-இல் BUY position-க்கான margin-ஐக் கணக்கிட terminal பயன்படுத்தும் coefficients இருக்கும்.

---

### 2️⃣ SELL-க்கான Margin parameters-ஐக் கோருதல்

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Method மீண்டும் அழைக்கப்படுகிறது:

* அதே symbol
* அதே method
* வேறுபட்ட trading திசை

இப்போது SELL position-க்கான margin parameters கொண்ட இரண்டாவது object கிடைக்கும்.

ஒவ்வொரு call-உம்:

* தனித்துச் செயல்படும்
* தனி request-ஆக அனுப்பப்படும்
* குறிப்பிடப்பட்ட திசைக்கான தரவை மட்டுமே திருப்பித் தரும்

---

### 3️⃣ பெற்ற தரவைப் பயன்படுத்துதல்

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

இரு object-களிலும் (`buy_rates`, `sell_rates`) ஒரே fields இருக்கும்:

* `initial_margin_rate` — ஆரம்ப margin coefficient
* `maintenance_margin_rate` — பராமரிப்பு margin coefficient

இவை numeric values; இவற்றை:

* ஒப்பிடலாம்
* log செய்யலாம்
* உங்கள் கணக்கீடுகளில் பயன்படுத்தலாம்

---

### 4️⃣ Margin தேவைகளை ஒப்பிடுதல்

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

இங்கு application logic தொடங்குகிறது.

எடுத்துக்காட்டில், BUY மற்றும் SELL-க்கான **initial margin** ஒப்பிடப்படுகிறது:

* மதிப்புகள் சமமாக இருந்தால் — margin நிபந்தனைகள் இரு திசைகளிலும் ஒரே மாதிரி
* வேறுபட்டால் — தேவை trading திசையைப் பொறுத்தது

இந்த ஒப்பீடு API-யின் பகுதி அல்ல; user code எடுக்கும் முடிவு.

---

### 5️⃣ முடிவுகளைப் புரிந்துகொள்ளுதல்

```python
print("இரு திசைகளுக்கும் ஒரே margin விகிதங்கள் (hedge account)")
```

மதிப்புகள் பொருந்தினால், பொதுவாகப் பின்வருவனவற்றை முடிவுசெய்யலாம்:

* account hedge mode-இல் இயங்குகிறது
* BUY மற்றும் SELL-க்கு margin தேவை ஒரே மாதிரி

---

```python
print("Margin விகிதங்கள் வேறுபடுகின்றன (account வகையைச் சரிபார்க்கவும்)")
```

மதிப்புகள் வேறுபட்டால்:

* margin position-இன் திசையைப் பொறுத்தது
* இது account வகை அல்லது instrument-உடன் தொடர்புடையதாக இருக்கலாம்

இந்த code எந்த முன்கணிப்பும் செய்யாது; வேறுபாடு இருப்பதை மட்டும் பதிவு செய்கிறது.

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், ஒரு symbol-க்கு வெவ்வேறு trading திசைகளில் உள்ள margin தேவைகளைப் பெற்று ஒப்பிட `symbol_info_margin_rate()` பயன்படுகிறது.

குறிப்பிட்ட symbol மற்றும் order வகைக்கான margin coefficients-ஐ method திருப்பித் தருகிறது; அவற்றை ஆய்வு செய்து விளக்கும் logic முழுவதும் அழைக்கும் code-இல் இருக்கும்.
