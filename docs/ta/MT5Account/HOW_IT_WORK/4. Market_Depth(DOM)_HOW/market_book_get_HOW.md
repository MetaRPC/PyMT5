## market_book_get — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `market_book_get()` மூலம் **தற்போதைய Depth of Market (DOM) snapshot-ஐப் பெற்று**, BUY மற்றும் SELL பக்கங்களின் liquidity-ஐத் தனிப்பயனாகக் கணக்கிடுவது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

இந்தச் சூழலில், DOM உடனடி market நிலையின் ஆதாரமாகப் பயன்படுகிறது; பகுப்பாய்வும் விளக்கமும் client பக்கத்தில் செய்யப்படுகின்றன.

---

## செயல்முறையின் கையொப்பம்

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* update stream-ஐ அல்ல, **தற்போதைய DOM snapshot-ஐ** திருப்பித் தருகிறது
* தரவைத் தொகுக்கவோ பகுப்பாய்வு செய்யவோாது
* DOM subscription ஏற்கெனவே திறக்கப்பட்டிருக்கும் எனக் கருதுகிறது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — மொத்த Liquidity-ஐக் கணக்கிடுதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. DOM-ஐத் திறத்தல்
        await account.market_book_add(symbol)

        # 2. தற்போதைய DOM snapshot-ஐப் பெறுதல்
        dom_data = await account.market_book_get(symbol)

        # 3. ஒவ்வொரு பக்கத்திற்குமான மொத்த volume-ஐக் கணக்கிடுதல்
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  மொத்த DOM நிலைகள்: {len(dom_data.mql_book_infos)}")
        print(f"  BUY பக்க volume: {buy_volume:.2f} lots")
        print(f"  SELL பக்க volume: {sell_volume:.2f} lots")
        print(f"  மொத்த volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY பக்க liquidity வலுவாக உள்ளது")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL பக்க liquidity வலுவாக உள்ளது")
            else:
                print("  [SIGNAL] Liquidity சமநிலையில் உள்ளது")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

DOM தரவை அடிப்படையாகக் கொண்டு user code-இல் முழுமையாக liquidity கணக்கிடும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ DOM-ஐத் திறத்தல்

```python
await account.market_book_add(symbol)
```

இந்த நிலையில்:

* terminal அந்த symbol-க்கான order book-ஐப் பராமரிக்கத் தொடங்குகிறது
* இந்த call இல்லாமல் `market_book_get` காலியான தரவைத் திருப்பக்கூடும்

---

### 2️⃣ DOM Snapshot-ஐப் பெறுதல்

```python
dom_data = await account.market_book_get(symbol)
```

இந்த method பின்வருவனவற்றைத் திருப்புகிறது:

* order நிலைகளின் பட்டியல் `mql_book_infos`
* ஒவ்வொரு உருப்படியும் ஒரு order book நிலையைக் குறிக்கும்

இது **அந்தக் கணத்தின் snapshot**; stream அல்ல.

---

### 3️⃣ Orders-ஐப் பக்கங்களாகப் பிரித்தல்

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Order type market பக்கத்தைக் குறிப்பிடுகிறது:

* SELL — விற்பனைக்கான liquidity
* BUY — வாங்குவதற்கான liquidity

Type-ஐ எப்படிப் புரிந்துகொள்வது என்பதை user தீர்மானிக்கிறார்.

---

### 4️⃣ Volume-ஐத் தொகுத்தல்

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

இந்த நிலையில்:

* ஒவ்வொரு பக்கத்திற்கும் volume கூட்டப்படுகிறது
* API இந்தத் தொகுப்பைக் கணக்கிடுவதில்லை

---

### 5️⃣ User பக்கப் பகுப்பாய்வு

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Threshold மதிப்புகள்:

* user-ஆல் தேர்ந்தெடுக்கப்படுகின்றன
* API-யில் நிலையான மதிப்புகளாக வரையறுக்கப்படவில்லை

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`market_book_get()`**:

* தற்போதைய order book நிலையைத் திருப்புகிறது
* வரலாற்றைச் சேமிப்பதில்லை
* liquidity-ஐக் கணக்கிடுவதில்லை
* signals உருவாக்குவதில்லை

**பயனர் code**:

* volume-களைத் தொகுக்கிறது
* சதவீதங்களைக் கணக்கிடுகிறது
* supply மற்றும் demand-இன் சமநிலைக்கு விளக்கம் அளிக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, DOM-ஐப் பகுப்பாய்வு செய்யும் முறையைக் காட்டுகிறது:

> **order book snapshot-ஐப் பெறுதல் → நிலைகளைத் தொகுத்தல் → liquidity-ஐ மதிப்பிடுதல் → முடிவெடுத்தல்**

`market_book_get()` சந்தை ஆழத் தரவை நேரடியாக வழங்குகிறது. அதைப் பகுப்பாய்வு செய்வதையும் வர்த்தகச் சமிக்ஞைகளை உருவாக்குவதையும் உங்கள் நிரல் கையாளும்.
