## on_trade — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

Account-இன் **அனைத்து trading events-க்கும்** நிகழ்நேரத்தில் subscribe செய்வதற்கான குறைந்தநிலை streaming method தான் `on_trade()`.

இது பின்வருவன தொடர்பான மாற்றங்களை ஒரே stream-ஆக வழங்குகிறது:

* positions
* orders
* deals

இந்த method events-ஐத் தனித்தனி stream-களாகப் பிரிப்பதில்லை; business logic-ஐயும் செயல்படுத்துவதில்லை. இது **trading நிலை மாறியதை மட்டும் பதிவு செய்கிறது**; விளக்கமும் எதிர்வினையும் user code-இன் பொறுப்பு.

இந்த எடுத்துக்காட்டில், எல்லா வகையான trading events-ஐக் கண்காணித்து காட்டும் **பொதுவான trading logger**-ஆக `on_trade()` பயன்படுத்தப்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

முக்கிய அம்சங்கள்:

* ஒத்திசைவற்ற streaming முறை (`async for`)
* account-இன் trading events-ஐ stream-ஆக வழங்குகிறது
* positions, orders மற்றும் deals-ஐ ஒன்றிணைக்கிறது
* உள்ளமைக்கப்பட்ட timeout இல்லை
* `cancellation_event` அல்லது வெளிப்புற interruption மூலம் நிறுத்தலாம்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Trade Event-களைப் பதிவு செய்தல்

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- இதுவரை பதிவு செய்த events: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nLogger நிறுத்தப்படுகிறது. மொத்த events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ வர்த்தக நிகழ்வுகள்-இல் Subscribe செய்தல்

```python
async for trade_data in account.on_trade():
```

Trading மாற்றங்களுக்கான stream subscription உருவாக்கப்படுகிறது:

* எந்த trading event ஏற்பட்டாலும் server update அனுப்புகிறது
* stream தொடர்ந்து இயங்குகிறது
* ஒவ்வொரு சுற்றும் தனி event அல்ல; **மாற்றங்களின் தொகுப்பு**

---

### 2️⃣ `event_data` Container

```python
event = trade_data.event_data
```

`event_data`-இல் வகைப்படி தொகுக்கப்பட்ட மாற்றங்களின் பட்டியல்கள் உள்ளன:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

ஒவ்வொரு பட்டியலும் காலியாக இருக்கலாம் அல்லது பல உருப்படிகளைக் கொண்டிருக்கலாம்.

---

### 3️⃣ Events-ஐ பட்டியல்களாகச் செயலாக்குதல்

```python
for pos in event.new_positions:
```

ஒரே trading update-இல் **ஒரே வகையைச் சேர்ந்த பல events** இருக்கலாம்.

எனவே:

* எப்போதும் loop மூலம் செயலாக்க வேண்டும்
* ஒவ்வொரு update-லும் ஒரே object மட்டுமே இருக்கும் எனக் கருத முடியாது
* அதிக trading செயல்பாட்டின்போதும் code சரியாகச் செயல்படும்

---

### 4️⃣ Event நடந்ததைப் பதிவு செய்தல்

கண்டறியப்படும் ஒவ்வொரு event-க்கும்:

* உள்ளூர் நேரம் பதிவு செய்யப்படுகிறது
* event எண்ணிக்கை அதிகரிக்கப்படுகிறது
* event வகையும் அதன் index-உம் காட்டப்படுகின்றன

Log எடுத்துக்காட்டு:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ நிகழ்வு எண்ணிக்கை

```python
event_count += 1
```

இந்த counter பின்வருவனவற்றுக்குப் பயன்படுகிறது:

* stream செயல்பாட்டைக் கண்காணிக்க
* பிழைத்திருத்தப் புள்ளிவிவரங்களைப் பெற
* logger நிலையை அவ்வப்போது காட்ட

```python
if event_count % 10 == 0:
```

ஒவ்வொரு 10 events-க்கும் இடைக்காலச் சுருக்கம் காட்டப்படும்.

---

### 6️⃣ Stream-ஐ நிறுத்துதல்

இந்த எடுத்துக்காட்டில் stream முடிவில்லாமல் இயங்கும் எனக் கருதப்படுகிறது:

* கைமுறையாக நிறுத்தப்படுகிறது (`Ctrl+C`)
* `KeyboardInterrupt` வெளிப்படையாகக் கையாளப்படுகிறது
* connection சரியாக மூடப்படுகிறது

---

## பொறுப்புகளின் சுருக்கம்

**`on_trade()`**:

* trading events-ஐ வழங்குகிறது
* positions, orders மற்றும் deals-ஐ ஒன்றிணைக்கிறது
* மாற்றங்களுக்கு விளக்கம் அளிப்பதில்லை
* trading முடிவுகளை எடுக்காது

**பயனர் code**:

* எந்த events-ஐச் செயலாக்குவது எனத் தேர்ந்தெடுக்கிறது
* எதிர்வினை அல்லது logging logic-ஐச் செயல்படுத்துகிறது
* stream செயல்படும் காலத்தை நிர்வகிக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, ஒருங்கிணைந்த trading event stream-உடன் பணிபுரியும் முறையைக் காட்டுகிறது:

**subscribe செய்தல் → trade events பெறுதல் → வகைப்படி பிரித்தல் → ஒவ்வொரு வகையையும் செயலாக்குதல்**

முக்கிய அம்சங்கள்:

* `on_trade()` அனைத்து trading செயல்பாடுகளையும் (positions, orders, deals) ஒரே stream-ஆக வழங்குகிறது
* ஒவ்வொரு update-லும் ஒரே நேரத்தில் பல வகை events இருக்கலாம்
* பின்வருவன user code-இன் பொறுப்பு:
  * event பட்டியல்களில் சுழலுதல் (`new_positions`, `disappeared_positions` போன்றவை)
  * event வகைகளைப் பிரித்தறிதல்
  * ஒவ்வொரு event வகைக்கும் business logic-ஐச் செயல்படுத்துதல்
  * மாற்றங்களைப் பதிவு செய்தல் அல்லது அவற்றுக்கு எதிர்வினையாற்றுதல்

வர்த்தக நிலைகள், ஆர்டர்கள், நிறைவேறிய பரிவர்த்தனைகள் ஆகியவற்றின் நிகழ்வுகளை API ஒரே தரவோடையில் வழங்குகிறது. அவற்றை எப்படிக் கையாள்வது என்பதை உங்கள் நிரல் தீர்மானிக்கும்.
