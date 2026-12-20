## on_symbol_tick — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

ஒன்று அல்லது பல வர்த்தகக் குறியீடுகளின் விலை tick-களை `on_symbol_tick()` மூலம் உடனுக்குடன் பெறலாம்.

ஒவ்வொரு market tick-ஐயும் (bid / ask) இந்த method அணுக உதவுகிறது; ஆனால் **கணக்கீடுகளோ state நிர்வாகமோ செய்வதில்லை**. பெறப்பட்ட அளவீடுகள், பகுப்பாய்வு மற்றும் trading logic அனைத்தும் user code-இல் செயல்படுத்தப்படுகின்றன.

இந்த எடுத்துக்காட்டில், குறிப்பிட்ட நேரத்தில் bid-ask spread புள்ளிவிவரங்களைச் **சேகரிக்க** tick stream பயன்படுத்தப்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

முக்கிய அம்சங்கள்:

* ஒத்திசைவற்ற streaming முறை (`async for`)
* tick updates-இன் stream-ஐத் திருப்புகிறது
* உள்ளமைக்கப்பட்ட நிறுத்தும் வழிமுறை இல்லை
* எவ்வளவு நேரம் செயல்படுவது என்பதை user முழுமையாகக் கட்டுப்படுத்துகிறார்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Bid-ask Spread புள்ளிவிவரங்களைக் கண்காணித்தல்

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread புள்ளிவிவரங்கள் ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  பெறப்பட்ட Ticks: {len(values)}")
            print(f"  சராசரி Spread: {avg_spread * 10000:.1f} pips")
            print(f"  குறைந்தபட்ச Spread: {min(values) * 10000:.1f} pips")
            print(f"  அதிகபட்ச Spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ தரவைச் சேமிக்கத் தயாராகுதல்

```python
spreads = defaultdict(list)
```

User தரவைத் திரட்ட ஒரு structure உருவாக்கப்படுகிறது:

* key — trading symbol பெயர்
* value — பதிவு செய்யப்பட்ட spread மதிப்புகளின் பட்டியல்

`on_symbol_tick()` method **வரலாற்றைத் தொகுக்கவோ சேமிக்கவோாது**; எனவே புள்ளிவிவரங்களை கைமுறையாகச் சேகரிக்க வேண்டும்.

---

### 2️⃣ Stream செயல்படும் காலத்தை நிர்வகித்தல்

```python
cancel_event = asyncio.Event()
```

Stream-ஐ நிறுத்துவதற்கான உள்ளமைக்கப்பட்ட வழிமுறை இல்லை.

`cancellation_event` மூலம் stream எவ்வளவு நேரம் இயங்க வேண்டும் என்பதை user முழுமையாகக் கட்டுப்படுத்துகிறார்.

---

### 3️⃣ Timer மூலம் Asynchronous-ஆக நிறுத்துதல்

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

இந்த helper coroutine:

* tick செயலாக்கத்துடன் இணையாக இயங்குகிறது
* குறிப்பிட்ட நேரம் காத்திருக்கிறது
* exception இல்லாமல் stream-ஐச் சரியாக நிறுத்துகிறது

---

### 4️⃣ Tick Stream-இல் Subscribe செய்தல்

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

இந்தக் கட்டத்தில்:

* குறிப்பிட்ட symbols-க்கான subscription உருவாக்கப்படுகிறது
* server tick updates-ஐ அனுப்பத் தொடங்குகிறது
* loop-இன் ஒவ்வொரு சுற்றும் ஒரு market tick-ஐக் குறிக்கும்

இந்த method market state-ஐ அல்ல, **event stream-ஐ** திருப்புகிறது.

---

### 5️⃣ Tick-ஐ User பக்கத்தில் செயலாக்குதல்

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

இங்குதான் business logic அனைத்தும் செயல்படுகிறது:

* பெறப்பட்ட மதிப்புகளைக் கணக்கிடுதல்
* தரவைத் தொகுத்தல்
* பகுப்பாய்வுக்குத் தயாரித்தல்

இந்தச் செயல்முறையில் API தரவு மூலமாக மட்டுமே செயல்படுகிறது.

---

### 6️⃣ Stream-ஐ நிறுத்தி அடுத்த செயலாக்கத்தைச் செய்தல்

`cancel_event` அமைக்கப்பட்ட பிறகு:

* data stream சரியாக முடிவடைகிறது
* user code பகுப்பாய்வுக்குச் செல்கிறது
* தேவையான கணக்கீடுகள் செய்யப்படுகின்றன

---

### 7️⃣ தரவைச் செயலாக்கி புள்ளிவிவரங்களைக் காட்டுதல்

```python
print("\n=== Spread புள்ளிவிவரங்கள் ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  பெறப்பட்ட Ticks: {len(values)}")
    print(f"  சராசரி Spread: {avg_spread * 10000:.1f} pips")
    print(f"  குறைந்தபட்ச Spread: {min(values) * 10000:.1f} pips")
    print(f"  அதிகபட்ச Spread: {max(values) * 10000:.1f} pips")
```

இந்தக் கட்டத்தில் stream ஏற்கெனவே முடிந்துவிட்டது; code **சேகரித்த தரவுடன் மட்டும்** பணிபுரிகிறது.

இங்கு பின்வருவன செய்யப்படுகின்றன:

* tick கிடைத்த எல்லா symbols-இலும் சுழலுதல்
* சேகரித்த spread மதிப்புகளைப் பகுப்பாய்வு செய்தல்
* ஒருங்கிணைந்த அளவீடுகளைக் கணக்கிடுதல்

---

#### பெறப்பட்ட Tick-களின் எண்ணிக்கை

```python
len(values)
```

இது பின்வருவனவற்றைக் காட்டுகிறது:

* எத்தனை market events கிடைத்தன
* stream-இன் உண்மையான அடர்த்தி
* தேர்ந்தெடுத்த காலப்பகுதியில் symbol liquidity-ஐ மறைமுகமாக மதிப்பிடுதல்

---

#### சராசரி Spread

```python
avg_spread = sum(values) / len(values)
```

சராசரி மதிப்பு **stream முடிந்த பிறகு** கணக்கிடப்படுகிறது:

* API தயாரான aggregate மதிப்புகளை வழங்குவதில்லை
* கணக்கீடுகள் user பக்கத்தில் செய்யப்படுகின்றன
* தேவைக்கேற்ப formula-வை மாற்றலாம்

Pips-ஆக மாற்றுதல்:

```python
avg_spread * 10000
```

— இது user-இன் வழக்கம்; API-யின் பகுதி அல்ல.

---

#### குறைந்தபட்ச மற்றும் அதிகபட்ச Spread

```python
min(values)
max(values)
```

இவை பின்வருவனவற்றுக்கு உதவுகின்றன:

* spread ஏற்ற இறக்க வரம்பை மதிப்பிடுதல்
* மிகைப்படுத்தப்பட்ட மதிப்புகளைக் கண்டறிதல்
* வெவ்வேறு symbols-இன் நடத்தையை ஒப்பிடுதல்

---

## பொறுப்புகளின் சுருக்கம்

**`on_symbol_tick()`**:

* raw market events-ஐ வழங்குகிறது
* தரவுக்கு விளக்கம் அளிப்பதில்லை
* stream செயல்படும் காலத்தை நிர்வகிப்பதில்லை
* வரலாற்றைச் சேமிப்பதில்லை

**பயனர் code**:

* subscription-ஐ நிர்வகிக்கிறது
* எவ்வளவு நேரம் செயலாக்க வேண்டும் எனத் தீர்மானிக்கிறது
* அளவீடுகளைக் கணக்கிடுகிறது
* பகுப்பாய்வு அல்லது strategy-ஐ உருவாக்குகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, raw தரவை stream செய்வதற்கான முறையைக் காட்டுகிறது:

**subscribe செய்தல் → raw ticks பெறுதல் → தரவைச் சேகரித்தல் → புள்ளிவிவரங்களைக் கணக்கிடுதல்**

முக்கிய அம்சங்கள்:

* `on_symbol_tick()` பெறப்பட்ட அளவீடுகளை அல்ல, raw market ticks-ஐ (bid/ask) வழங்குகிறது
* ஒவ்வொரு tick-உம் தனித்த market event
* பின்வருவன user code-இன் பொறுப்பு:
  * tick வரலாற்றைச் சேமித்தல்
  * பெறப்பட்ட மதிப்புகளைக் கணக்கிடுதல் (spread, சராசரி, குறைந்தபட்சம்/அதிகபட்சம்)
  * stream எவ்வளவு நேரம் இயங்க வேண்டும் எனத் தீர்மானித்தல்
  * சேகரித்த தரவை அடுத்த கட்டத்தில் செயலாக்குதல்

API தரவு மூலமாக மட்டுமே செயல்படுகிறது; பகுப்பாய்வு, aggregation மற்றும் விளக்கம் அனைத்தும் user code-இல் செய்யப்படுகின்றன.
