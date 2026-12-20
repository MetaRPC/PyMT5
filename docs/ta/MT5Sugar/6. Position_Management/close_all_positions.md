# எல்லா positions-ஐயும் மூடுதல் (`close_all_positions`)

> திறந்த நிலைகள் ஒவ்வொன்றையும் மூட முயன்று, வெற்றிகரமாக மூடியவற்றை எண்ணுகிறது. வர்த்தகக் குறியீட்டைக் கொடுத்தால் அதன் நிலைகளை மட்டும் பரிசீலிக்கும்.

**API தகவல்:**

* **முறை:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **திருப்பும் மதிப்பு:** வெற்றிகரமாக மூடப்பட்ட நிலைகளின் எண்ணிக்கை (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | வர்த்தகக் குறியீட்டைக் கொடுத்தால் அதன் திறந்த நிலைகளை மட்டும் மூட முயலும். |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `int` | வெற்றிகரமாக வெற்றிகரமாக மூடப்பட்ட நிலைகளின் எண்ணிக்கை |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Terminal-இலிருந்து திறந்த positions அனைத்தையும் பெறுகிறது
- ஒவ்வொரு position-ஐயும் தனித்தனியாக மூடுகிறது
- தேவைப்பட்டால் symbol மூலம் வடிகட்டுகிறது
- சில மூடல்கள் தோல்வியடைந்தாலும் தொடர்கிறது

**முக்கிய அம்சங்கள்:**

- வெற்றிகரமாக வெற்றிகரமாக மூடப்பட்ட நிலைகளின் எண்ணிக்கையைத் திருப்புகிறது
- Symbol கொடுக்கப்பட்டால் அதன்படி வடிகட்டுகிறது
- தனிப்பட்ட தோல்விகளைப் பதிவு செய்து தொடர்ந்து செயல்படுகிறது (error)
- Position பட்டியல் காலியாக இருந்தால் 0 திருப்புகிறது

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ அழைக்கிறது
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, எல்லா positions-ஐயும் பெற `Service.get_opened_orders()` அழைக்கிறது
2. Sugar, position_infos பட்டியலை ஒவ்வொன்றாகப் பார்க்கிறது
3. Symbol filter கொடுக்கப்பட்டால் பொருந்தாத positions-ஐத் தவிர்க்கிறது
4. ஒவ்வொரு position-க்கும் உள்ளே `close_position()` அழைக்கிறது
5. வெற்றிகரமான மூடல்களை எண்ணுகிறது (`close_position` True திருப்பியவை)
6. சில மூடல்கள் தோல்வியடைந்தாலும் தொடர்கிறது (error பதிவு செய்யப்படும்)
7. வெற்றிகரமான மூடல்களின் மொத்த எண்ணிக்கையைத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## எப்போது பயன்படுத்துவது?

**`close_all_positions()` எப்போது பயன்படுத்துவது:**

- Trading நாள் அல்லது session முடிவில் positions-ஐ மூடும்போது
- அவசரமாக எல்லா positions-இலிருந்தும் வெளியேறும்போது
- Strategy-ஐ reset அல்லது restart செய்யும்போது
- முழு account-இன் risk management-க்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- குறிப்பிட்ட position-ஐ மூட `close_position()` பயன்படுத்தவும்
- ஒரு பகுதியை மட்டும் மூட `close_position_partial()` பயன்படுத்தவும்
- சில positions-ஐத் திறந்தே வைத்திருக்க விரும்பும்போது

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: எல்லா positions-ஐயும் மூடுதல் (filter இல்லாமல்)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # பல positions திறக்கவும்
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"வர்த்தக நிலைகள் திறக்கப்பட்டன: #{ticket1}, #{ticket2}, #{ticket3}")

    # எல்லா positions-ஐயும் மூடவும்
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} வர்த்தக நிலைகள் மூடப்பட்டன")

# வெளியீடு:
# திறந்த வர்த்தக நிலைகள்: #123456, #123457, #123458
# 3 வர்த்தக நிலைகள் மூடப்பட்டன
```

### எடுத்துக்காட்டு 2: குறிப்பிட்ட symbol-இன் positions-ஐ மூடுதல்

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # வெவ்வேறு symbols-இல் positions திறக்கவும்
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # EURUSD positions-ஐ மட்டும் மூடவும்
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} EURUSD வர்த்தக நிலைகள் மூடப்பட்டன")
    print("GBPUSD வர்த்தக நிலை இன்னும் திறந்துள்ளது")

# வெளியீடு:
# 2 EURUSD வர்த்தக நிலைகள் மூடப்பட்டன
# GBPUSD வர்த்தக நிலை இன்னும் திறந்துள்ளது
```

### எடுத்துக்காட்டு 3: நாள் முடிவில் positions-ஐ மூடுதல்

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # பகலில் வர்த்தக விதிகளைச் செயல்படுத்துங்கள்.
    # (வர்த்தக நிலைகளைத் திறத்தல், கண்காணித்தல் போன்றவை)

    # மாலை 5 மணிக்கு எல்லா positions-ஐயும் மூடவும்
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("நாள் முடிந்தது. திறந்த நிலைகளை மூட முயல்கிறது.")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} வர்த்தக நிலைகள் மூடப்பட்டன")

            # இறுதிக் கணக்கு இருப்பைக் காட்டுங்கள்.
            balance = await sugar.get_balance()
            print(f"இறுதிக் கணக்கு இருப்பு: ${balance}")

            break

        await asyncio.sleep(60)  # ஒவ்வொரு நிமிடமும் சரிபார்க்கவும்
```

---

## பொதுவான தவறுகள்

**தவறு 1: எல்லா positions-உம் மூடப்படும் என எதிர்பார்த்தல்**
```python
# சில positions மூடப்படாமல் போகலாம்
closed = await sugar.close_all_positions()

# 5 positions இருந்தால் 4 அல்லது 3 மட்டுமே மூடப்படலாம்
# (சந்தை நிலை போன்ற காரணங்களால் சில மூடப்படாமல் போகலாம்)
```

**தீர்வு:** திரும்பும் மதிப்பைச் சரிபார்க்கவும்
```python
# மூடும் முன் எண்ணிக்கையைப் பெறவும்
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# அனைத்தையும் மூடவும்
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"எச்சரிக்கை: {closed_count}/{initial_count} மட்டுமே மூடப்பட்டன")
    # மீண்டும் முயலவும் அல்லது காரணத்தை ஆராயவும்
```

**தவறு 2: நிலுவையில் உள்ள orders இருக்கும்போது positions-ஐ மூடுதல்**
```python
# `close_all_positions()` POSITIONS-ஐ மட்டுமே மூடும்; PENDING ORDERS-ஐ அல்ல
await sugar.buy_limit(price=1.0840)  # நிலுவை ஆர்டர்
await sugar.buy_market()              # Position திறக்கவும்

closed = await sugar.close_all_positions()  # Position-ஐ மட்டும் மூடும்
# நிலுவை ஆர்டர் இன்னும் ரத்து செய்யப்படவில்லை.
```

**தீர்வு:** நிலுவையில் உள்ள orders-ஐத் தனியாக ரத்து செய்யவும்
```python
# திறந்த வர்த்தக நிலைகளை மூடுங்கள்.
await sugar.close_all_positions()

# குறிப்பு: `close_all_positions()` திறந்த positions-ஐ மட்டுமே மூடும்; pending orders
# மாறாது; அவற்றை service/account layer வழியாக ரத்து செய்ய வேண்டும்.
```

**தவறு 3: சில மூடல்கள் தோல்வியடைவதைக் கையாளாமல் விடுதல்**
```python
# 5-இல் ஒன்று தோல்வியடைந்தால் அது கவனத்துக்கு வராமல் போகலாம்
closed = await sugar.close_all_positions()
# அறிவிக்காமல் தொடர்ந்து, 5-க்குப் பதிலாக 4 திருப்பும்
```

**தீர்வு:** பதிவு செய்து சரிபார்க்கவும்
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed} வர்த்தக நிலைகளை மூட முடியவில்லை")

    # எந்த நிலைகள் இன்னும் திறந்துள்ளன என்று சரிபாருங்கள்.
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"வர்த்தக நிலை #{pos.ticket} இன்னும் திறந்துள்ளது")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: மூடும் முன் மொத்த profit-ஐப் பெறவும்**
```python
# அனைத்தையும் மூடும் முன் மொத்த profit/loss-ஐச் சரிபார்க்கவும்
total_profit = await sugar.get_floating_profit()

print(f"மொத்த லாபம் அல்லது இழப்பு: ${total_profit:.2f}")

# எல்லா positions-ஐயும் மூடவும்
closed = await sugar.close_all_positions()

print(f"{closed} நிலைகள் மூடப்பட்டன. மூடுவதற்கு முந்தைய நிகர முடிவு: ${total_profit:.2f}")
```

**குறிப்பு 2: Symbol வாரியாக வரிசையாக மூடவும்**
```python
# மேலும் கட்டுப்பாட்டிற்கு symbol வாரியாக positions-ஐ மூடவும்
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} வர்த்தக நிலைகள் மூடப்பட்டன")
    total_closed += count

print(f"மூடப்பட்டவை மொத்தம்: {total_closed}")
```

**குறிப்பு 3: சில மூடல்கள் தோல்வியடைந்தால் மீண்டும் முயலவும்**
```python
# மீதமுள்ள positions-ஐ மீண்டும் மூட முயலவும்
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("அனைத்து வர்த்தக நிலைகளும் மூடப்பட்டன")
        break

    print(f"முயற்சி {attempt + 1}: மீதமுள்ள {remaining} நிலைகளை மூட முயல்கிறது")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("அனைத்து வர்த்தக நிலைகளும் மூடப்பட்டன")
        break

    await asyncio.sleep(2)  # மீண்டும் முயலும் முன் காத்திருக்கவும்
```

---

## 📚 மேலும் படிக்க

- [close_position](close_position.md) - Ticket மூலம் குறிப்பிட்ட position-ஐ மூடவும்
- [close_position_partial](close_position_partial.md) - Position-இன் ஒரு பகுதியை மூடவும்
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - இன்னும் உறுதியாகாத மொத்த profit-ஐப் பெறவும்
