## tick_value_with_size — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `tick_value_with_size()` மூலம் instrument-இன் **tick value மற்றும் tick size-ஐப் பெற்று**, குறிப்பிட்ட அதிகபட்ச இழப்புக்குப் பொருந்தும் Stop Loss தூரத்தைக் கணக்கிடுவது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

இந்தச் செயல்முறை வர்த்தகக் குறியீட்டின் சந்தை அளவுருக்களை வழங்குகிறது. இழப்பு வரம்புக்கான கணக்கீடுகளை உங்கள் நிரல் செய்கிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* ஒரு symbol மட்டும் தேவைப்பட்டாலும் symbols பட்டியலை ஏற்கிறது
* tick value மற்றும் tick size parameters-ஐத் திருப்பித் தருகிறது
* risk அல்லது SL கணக்கீடுகளைச் செய்வதில்லை

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Stop Loss தூரத்தைக் கணக்கிடுதல்

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """குறிப்பிட்ட அதிகபட்ச இழப்புக்கான SL தூரத்தைக் கணக்கிடுகிறது"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} கிடைக்கவில்லை")

    info = data.symbol_tick_size_infos[0]

    # அனுமதிக்கப்பட்ட pips எண்ணிக்கையைக் கணக்கிடுதல்
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol}-க்கான Stop Loss கணக்கீடு:")
    print(f"  வர்த்தக அளவு: {lots} lots")
    print(f"  அதிகபட்ச இழப்பு: ${max_loss:.2f}")
    print(f"  ஒவ்வொரு pip-க்கான profit: ${profit_per_pip:.2f}")
    print(f"  அதிகபட்ச SL தூரம்: {max_pips:.1f} pips")

    return max_pips
```

Market data-ஐ அடிப்படையாகக் கொண்டு user code-இல் Stop Loss parameter-ஐ முழுமையாகக் கணக்கிடும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Instrument-இன் Tick parameters-ஐப் பெறுதல்

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* server instrument parameters-ஐத் திருப்பித் தருகிறது
* தரவு `symbol_tick_size_infos` பட்டியலாகக் கிடைக்கிறது

இந்த மதிப்புகள் எப்படிப் பயன்படுத்தப்படும் என்பதை method அறியாது.

---

### 2️⃣ Symbol தரவு கிடைக்கிறதா எனச் சரிபார்த்தல்

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} கிடைக்கவில்லை")
```

இது user code-இல் உள்ள பாதுகாப்பு:

* server தரவைத் திருப்பியுள்ளதா எனச் சரிபார்க்கிறது
* தரவு இல்லாவிட்டால் கணக்கீட்டை நிறுத்துகிறது

---

### 3️⃣ Symbol தரவைப் பெறுதல்

```python
info = data.symbol_tick_size_infos[0]
```

ஒவ்வொரு உருப்படியிலும் பின்வருவன இருக்கும்:

* `TradeTickValue` — ஒரு tick-இன் மதிப்பு
* tick size மற்றும் contract parameters

எந்த fields-ஐப் பயன்படுத்துவது என்பதை user தேர்ந்தெடுக்கிறார்.

---

### 4️⃣ Pip மதிப்பைக் கணக்கிடுதல்

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

இங்கிருந்து business logic தொடங்குகிறது:

* tick value-க்கு scale பயன்படுத்தப்படுகிறது
* lots-இல் உள்ள position அளவு கணக்கில் எடுத்துக்கொள்ளப்படுகிறது
* pip அளவைப் பற்றிய ஒரு முன்கணிப்பு பயன்படுத்தப்படுகிறது

இந்தக் கணக்கீட்டை API செய்வதில்லை.

---

### 5️⃣ ஏற்றுக்கொள்ளக்கூடிய Stop Loss தூரத்தைக் கணக்கிடுதல்

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

இந்த நிலையில்:

* அனுமதிக்கக்கூடிய அதிகபட்ச இழப்பு pips-ஆக மாற்றப்படுகிறது
* பூஜ்ஜியத்தால் வகுப்பதைத் தடுக்கும் பாதுகாப்பு சேர்க்கப்பட்டுள்ளது

இது முழுவதும் user code எடுக்கும் முடிவு.

---

### 6️⃣ முடிவைக் காட்டி திருப்புதல்

```python
return max_pips
```

Trading முடிவுகளில் பயன்படுத்தத் தயாரான, ஏற்கெனவே விளக்கம் அளிக்கப்பட்ட மதிப்பை function திருப்புகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`tick_value_with_size()`**:

* tick value மற்றும் size parameters-ஐத் திருப்பித் தருகிறது
* position அளவை அறியாது
* ஏற்றுக்கொள்ளக்கூடிய risk-ஐ அறியாது
* Stop Loss-ஐக் கணக்கிடுவதில்லை

**பயனர் code**:

* volume மற்றும் risk-ஐ அமைக்கிறது
* கணக்கீடுகள் அனைத்தையும் செய்கிறது
* trading முடிவுகளை எடுக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, risk கணக்கிடும் அடிப்படை முறையைக் காட்டுகிறது:

> **market parameters-ஐப் பெறுதல் → risk-ஐக் கணக்கிடுதல் → trading நிலைகளை நிர்ணயித்தல்**

`tick_value_with_size()` ஆதாரத் தரவை வழங்குகிறது; risk management logic அனைத்தும் user code-இல் செயல்படுத்தப்படுகிறது.
