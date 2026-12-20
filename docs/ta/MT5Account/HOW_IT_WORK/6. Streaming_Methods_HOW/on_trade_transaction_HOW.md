## on_trade_transaction — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

**தனித்த trading transaction-களை** நிகழ்நேரத்தில் பெறுவதற்கான குறைந்தநிலை streaming method தான் `on_trade_transaction()`.

ஒவ்வொரு transaction-உம் ஒரு குறிப்பிட்ட trading செயல்பாடு அல்லது நிலைமாற்றத்தைக் குறிக்கும். எடுத்துக்காட்டாக:

* order தோன்றுதல்
* order நிலை மாறுதல்
* execution
* மூடுதல்

இந்தத் தரவோடை ஒவ்வொரு வர்த்தகப் பரிவர்த்தனையையும் தனித்தனியாக வழங்குகிறது. தணிக்கை, பிழை கண்டறிதல், நிகழ்வுகளின் வரிசையை மீட்டமைத்தல் போன்ற பணிகளுக்கு இது உதவுகிறது.

இந்த எடுத்துக்காட்டில், `order_ticket` அடிப்படையில் எல்லா நிலைகளையும் பதிவு செய்து, order lifecycle-ஐக் **கண்காணிக்க** `on_trade_transaction()` பயன்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

முக்கிய அம்சங்கள்:

* ஒத்திசைவற்ற stream (`async for`)
* தனித்த trading transaction-களைத் திருப்புகிறது
* events-ஐத் தொகுப்பதில்லை
* வரலாற்றைச் சேமிப்பதில்லை
* trading செயல்முறைகளை விரிவாகப் பகுப்பாய்வு செய்ய வடிவமைக்கப்பட்டுள்ளது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Order Lifecycle-ஐக் கண்காணித்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> நிலைகளின் பட்டியல்

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. நிலை: {state['state']}, "
                          f"வகை: {state['type']}, "
                          f"விலை: {state['price']}")

    except KeyboardInterrupt:
        print("\nLifecycle tracker நிறுத்தப்படுகிறது...")
        print(f"\n{len(order_states)} orders கண்காணிக்கப்பட்டன")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Trade Transaction Stream-இல் Subscribe செய்தல்

```python
async for tx_data in account.on_trade_transaction():
```

குறைந்தநிலை trading stream-க்கான subscription உருவாக்கப்படுகிறது:

* ஒவ்வொரு trading transaction-ஐயும் server அனுப்புகிறது
* நிகழும் நேரத்திலேயே events கிடைக்கின்றன
* stream தரவைத் தொகுக்கவோ filter செய்யவோாது

Loop-இன் ஒவ்வொரு சுற்றும் **ஒரு தனித்த event** ஆகும்.

---

### 2️⃣ Transaction-ஐப் பிரித்தெடுத்தல்

```python
tx = tx_data.trade_transaction
```

`trade_transaction` ஒரு trading செயல்பாட்டை விவரித்து, பின்வருவனவற்றைக் கொண்டுள்ளது:

* order அடையாள எண் (`order_ticket`)
* தற்போதைய order நிலை (`order_state`)
* செயல்பாட்டு வகை
* விலை மற்றும் volume

இது trading வரலாற்றின் மிகச்சிறிய அலகு.

---

### 3️⃣ Order Transaction-களைத் தேர்ந்தெடுத்தல்

```python
if tx.order_ticket > 0:
```

எல்லா trading transaction-களும் orders-உடன் தொடர்புடையவை அல்ல.

Filter செய்வதால்:

* service மற்றும் தொடர்பில்லாத events நீக்கப்படுகின்றன
* order lifecycle மீது கவனம் செலுத்தலாம்
* வெவ்வேறு trading entity வகைகள் கலப்பது தவிர்க்கப்படுகிறது

---

### 4️⃣ Order வரலாற்றைத் தொடங்குதல்

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` முதன்முறையாகத் தோன்றும்போது:

* புதிய பதிவு உருவாக்கப்படுகிறது
* நிலை வரலாற்றைச் சேகரிக்கத் தொடங்குகிறது
* அடுத்த events வரிசையாகச் சேர்க்கப்படுகின்றன

---

### 5️⃣ Order நிலையைப் பதிவு செய்தல்

```python
order_states[tx.order_ticket].append({...})
```

ஒவ்வொரு transaction-உம் lifecycle-இன் ஒரு படியாகச் சேமிக்கப்படுகிறது:

* order நிலை
* செயல்பாட்டு வகை
* deal parameters

`on_trade_transaction()` method வரலாற்றைச் சேமிப்பதில்லை — அது user-இன் பொறுப்பு.

---

### 6️⃣ Lifecycle-ஐ மீண்டும் உருவாக்குதல்

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

ஒவ்வொரு புதிய event-இலும் order வரலாறு முழுமையாகக் காட்டப்படுகிறது:

* நிலைமாற்ற வரிசையைப் பார்க்கலாம்
* order நடத்தைப் பகுப்பாய்வு செய்வது எளிது
* diagnostics மற்றும் audit-க்கு உதவுகிறது

இது diagnostics நுட்பம்; கட்டாயமாகப் பின்பற்ற வேண்டிய முறை அல்ல.

---

### 7️⃣ Stream-ஐ நிறுத்துதல்

இந்த எடுத்துக்காட்டில் stream முடிவில்லாமல் இயங்குகிறது:

* கைமுறையாக நிறுத்தப்படுகிறது (`Ctrl+C`)
* `KeyboardInterrupt` கையாளப்படுகிறது
* connection சரியாக மூடப்படுகிறது

---

## பொறுப்புகளின் சுருக்கம்

**`on_trade_transaction()`**:

* தனித்த trading transaction-களை வழங்குகிறது
* trading செயல்முறையின் ஒவ்வொரு படியையும் பிரதிபலிக்கிறது
* events-ஐத் தொகுக்கவோ விளக்கவோாது
* வரலாற்றைச் சேமிப்பதில்லை

**பயனர் code**:

* transaction-களைத் தொகுக்கிறது
* lifecycle-களை மீண்டும் உருவாக்குகிறது
* audit மற்றும் பகுப்பாய்வு செய்கிறது
* diagnostics கருவிகளை உருவாக்குகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, transaction நிலை event sourcing முறையைக் காட்டுகிறது:

**subscribe செய்தல் → தனித்த events பெறுதல் → entity அடிப்படையில் தொகுத்தல் → lifecycle-ஐ மீண்டும் உருவாக்குதல்**

முக்கிய அம்சங்கள்:

* `on_trade_transaction()` ஒருங்கிணைந்த state-ஐ அல்ல, தனித்த trade events-ஐ வழங்குகிறது
* ஒவ்வொரு event-உம் trading செயல்முறையின் ஒரு படியைக் குறிக்கிறது
* பின்வருவன user code-இன் பொறுப்பு:
  * events-ஐ தொகுத்தல் (`order_ticket` அடிப்படையில்)
  * அவற்றின் வரிசையைப் பாதுகாத்தல்
  * உயர்நிலைப் பொருளை மீண்டும் உருவாக்குதல் (order lifecycle)

API நடந்தவற்றின் ஆதாரமாக மட்டுமே செயல்படுகிறது; விளக்கம், வரலாறு உருவாக்குதல் மற்றும் பகுப்பாய்வு அனைத்தும் user code-இல் இருக்கும்.
