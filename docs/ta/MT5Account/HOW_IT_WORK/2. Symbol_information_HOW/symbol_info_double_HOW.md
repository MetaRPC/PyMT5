## symbol_info_double — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_double()` மூலம் trading symbol-இன் **எண் சார்ந்த property-ஐப் பெறுவது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

Swap, விலை இடைவெளி, விலைப் படிநிலை, குறைந்தபட்சத் தொலைவு போன்ற மிதப்புப் புள்ளி எண் மதிப்புகளை MetaTrader-லிருந்து இந்தச் செயல்முறை பெறுகிறது.

ஒவ்வொரு method call-உம் ஒரு symbol-இன் **ஒரு குறிப்பிட்ட எண் சார்ந்த property-ஐ** கோருகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்க வேண்டும்
* `symbol` — trading symbol-இன் பெயர் (எ.கா., `"GBPUSD"`)
* `property` — symbol-இல் எந்த numeric property-ஐப் பெற வேண்டும் என்பதைக் குறிப்பிடுகிறது
* `deadline` மற்றும் `cancellation_event` செயல்படும் நேரத்தைக் கட்டுப்படுத்தும்
* numeric property மதிப்பைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Symbol-இன் Swap விகிதங்களைப் பெறுதல்

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Long position-க்கான swap-ஐப் பெறுதல்
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short position-க்கான swap-ஐப் பெறுதல்
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol}-க்கான Swap:")
    print(f"  Long position: {long_swap_data.value:.2f}")
    print(f"  Short position: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

இந்த எடுத்துக்காட்டில், ஒரு symbol-இன் long மற்றும் short positions-க்கான swap மதிப்புகளைப் பெற `symbol_info_double()` பயன்படுத்தப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Symbol-இன் numeric property-ஐக் கோருதல்

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

இந்த நிலையில் asynchronous request அனுப்பப்படுகிறது.

* symbol பெயர் method-க்கு வழங்கப்படுகிறது
* இரண்டாவது argument numeric property வகையைக் குறிப்பிடுகிறது
* terminal-க்கு request அனுப்பப்படுகிறது

Property மதிப்பைக் கொண்ட response object முடிவாகக் கிடைக்கும்.

---

### 2️⃣ வேறொரு property-க்காக மீண்டும் அழைத்தல்

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

வேறொரு `property` மதிப்புடன் method மீண்டும் அழைக்கப்படுகிறது.

கவனிக்க:

* ஒவ்வொரு call-உம் **ஒரே ஒரு property-ஐ மட்டுமே** கோருகிறது
* மதிப்புகள் cache செய்யப்படுவதில்லை
* ஒவ்வொரு parameter-உம் தனி request மூலம் பெறப்படுகிறது

---

### 3️⃣ Numeric மதிப்பைப் பெறுதல்

```python
long_swap_data.value
short_swap_data.value
```

திரும்பிய object-இல் `value` field இருக்கும்.

* இந்த field-இல் numeric property மதிப்பு இருக்கும்
* மதிப்பின் வகை `float`

`.value`-ஐப் பெற்ற பிறகு, அந்த எண்ணை வழக்கமான Python value போலப் பயன்படுத்தலாம்.

---

### 4️⃣ பெற்ற தரவைப் பயன்படுத்துதல்

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

பெற்ற மதிப்புகள் dictionary-யில் ஒன்றாகச் சேர்க்கப்படுகின்றன.

இது அழைக்கும் code-இன் வசதிக்காக மட்டுமே செய்யப்படுகிறது. `symbol_info_double()` method:

* properties-ஐ ஒன்றாகச் சேர்ப்பதில்லை
* மதிப்புகளுக்கு விளக்கம் அளிப்பதில்லை
* அவை எப்படிப் பயன்படுத்தப்படும் என்பதை அறியாது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், trading symbol-இன் numeric parameters-ஐப் பெற `symbol_info_double()` பயன்படுகிறது.

பெற வேண்டிய properties எத்தனை உள்ளனவோ அதற்கேற்ப method அழைக்கப்படுகிறது; தரவைச் செயலாக்கி ஒன்றிணைக்கும் logic அனைத்தும் user code-இல் செய்யப்படுகிறது.
