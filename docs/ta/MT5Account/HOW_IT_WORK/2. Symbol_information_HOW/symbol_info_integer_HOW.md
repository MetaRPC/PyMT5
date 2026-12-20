## symbol_info_integer — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_integer()`-ஐப் பயன்படுத்தி, **trading symbol-இன் integer properties-ஐப் பெறுவது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

தசம இலக்கங்களின் எண்ணிக்கை, விலை இடைவெளி, வர்த்தக முறை போன்ற முழு எண் பண்புகளை MetaTrader-லிருந்து இந்தச் செயல்முறை பெறுகிறது.

ஒவ்வொரு method call-உம் ஒரு symbol-இன் **ஒரு குறிப்பிட்ட integer property-ஐ** கோருகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்க வேண்டும்
* `symbol` — trading symbol-இன் பெயர் (எ.கா., `"EURUSD"`)
* `property` — symbol-இல் எந்த integer property-ஐப் பெற வேண்டும் என்பதைக் குறிப்பிடுகிறது
* `deadline` மற்றும் `cancellation_event` செயல்படும் நேரத்தைக் கட்டுப்படுத்தும்
* integer property-யின் மதிப்பைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Digits மற்றும் Spread-ஐப் பெறுதல்

```python
# Decimal இடங்களின் எண்ணிக்கையைப் பெறுதல்
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Decimal இடங்கள்: {result.value}")

# Points-இல் spread-ஐப் பெறுதல்
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"விலை இடைவெளி: {spread_result.value} புள்ளிகள்")
```

இந்த எடுத்துக்காட்டில், விலை கணக்கீடுகளையும் symbol-இன் trading நிபந்தனைகளையும் நேரடியாகப் பாதிக்கும் parameters-ஐப் பெற `symbol_info_integer()` பயன்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Decimal இடங்களின் எண்ணிக்கையைக் கோருதல்

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

இந்த நிலையில் asynchronous request அனுப்பப்படுகிறது.

* symbol பெயர் method-க்கு வழங்கப்படுகிறது
* இரண்டாவது argument integer property வகையைக் குறிப்பிடுகிறது (`SYMBOL_DIGITS`)
* முடிவைக் கொண்ட response object-ஐ terminal திருப்பித் தருகிறது

எண் மதிப்பு `result.value` field-இல் இருக்கும்.

---

### 2️⃣ பெற்ற மதிப்பைப் பயன்படுத்துதல்

```python
print(f"Decimal இடங்கள்: {result.value}")
```

* `result.value` — decimal இடங்களின் எண்ணிக்கை
* மதிப்பின் வகை — `int`
* இந்த மதிப்பை விலைக் கணக்கீடுகளில் நேரடியாகப் பயன்படுத்தலாம்

இந்த நிலையில் கூடுதல் API calls எதுவும் செய்யப்படாது.

---

### 3️⃣ Spread-ஐக் கோருதல்

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

அதே symbol-க்கு வேறு property-யுடன் method மீண்டும் அழைக்கப்படுகிறது.

கவனிக்க:

* ஒவ்வொரு call-உம் **ஒரு property-ஐ மட்டுமே** பெறுகிறது
* மதிப்புகள் தானாக cache செய்யப்படுவதில்லை
* ஒவ்வொரு property-யும் தனித்தனி call மூலம் கோரப்படுகிறது

---

### 4️⃣ Spread மதிப்பைப் பயன்படுத்துதல்

```python
print(f"விலை இடைவெளி: {spread_result.value} புள்ளிகள்")
```

* `spread_result.value` — points-இல் உள்ள spread
* இந்த மதிப்பு integer
* மாற்றம் செய்யாமல் நேரடியாகப் பயன்படுத்தப்படுகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், trading symbol-இன் integer parameters-ஐப் பெற `symbol_info_integer()` பயன்படுகிறது.

தேவையான ஒவ்வொரு property-க்கும் method தனித்தனியாக அழைக்கப்படுகிறது; பெற்ற மதிப்புகளைப் பயன்படுத்தும் logic முழுவதும் அழைக்கும் code-இன் பக்கத்திலேயே இருக்கும்.
