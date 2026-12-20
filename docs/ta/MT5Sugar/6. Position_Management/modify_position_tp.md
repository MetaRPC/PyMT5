# Position-இன் Take Profit மட்டும் மாற்றுதல் (`modify_position_tp`)

> திறந்த வர்த்தக நிலையின் Take Profit-ஐ மட்டும் மாற்றுகிறது.

**API தகவல்:**

* **முறை:** `sugar.modify_position_tp(ticket, tp)`
* **திருப்பும் மதிப்பு:** மாற்றம் வெற்றியடைந்தால் `True`, இல்லையெனில் `False`
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ஆம் | - | வர்த்தக நிலையின் ticket எண் |
| `tp` | `float` | ஆம் | - | புதிய Take Profit விலை |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | `True` மாற்றம் வெற்றியடைந்தால் (return_code == 10009); இல்லையெனில் `False` |

**எழுப்பக்கூடிய exceptions:**
- `ValueError` கொடுக்கப்பட்ட ticket-க்கான position கிடைக்காவிட்டால்

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Take Profit விலையை மட்டும் மாற்றுகிறது
- Stop Loss-ஐ மாற்றாமல் வைத்திருக்கிறது
- `modify_position_sltp()`-ஐ எளிதாகப் பயன்படுத்த உதவும் wrapper
- TP மட்டும் மாற்ற எளிய syntax

**முக்கிய அம்சங்கள்:**

- Stop Loss மாறாது
- Broker-இன் குறைந்தபட்ச stop level-ஐப் பின்பற்ற வேண்டும்
- Position திசைக்கு ஏற்ப TP சரியாக இருக்க வேண்டும்
- உள்ளே அழைப்பது: `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.modify_position_tp()
    ↓ அழைக்கிறது
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ position-ஐப் பெறுகிறது
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest உருவாக்குகிறது
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `tp` மதிப்பையும் `sl=None` என்பதையும் கொடுத்து `modify_position_sltp()` செயல்முறையை அழைக்கிறது.
2. முழு வரிசைக்கு [modify_position_sltp](modify_position_sltp.md) பார்க்கவும்
3. தற்போதைய position-இன் Stop Loss மதிப்பு மாறாமல் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- உள் அழைப்பு: `src/pymt5/mt5_sugar.py:1196`

---

## எப்போது பயன்படுத்துவது?

**`modify_position_tp()` எப்போது பயன்படுத்துவது:**

- Take Profit மட்டும் மாற்ற வேண்டும்போது
- Profit இலக்கை நீட்டிக்கும்போது
- TP இல்லாத position-க்கு TP சேர்க்கும்போது
- Stop Loss மாறாமல் இருக்க வேண்டும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SL, TP இரண்டையும் மாற்ற `modify_position_sltp()` பயன்படுத்தவும்
- SL மட்டும் மாற்ற `modify_position_sl()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Position-க்கு TP சேர்த்தல்

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # TP இல்லாமல் position திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # தொடக்கத்தில் TP இல்லை
    )

    print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket} Stop Loss மட்டும் அமைக்கப்பட்டுள்ளது")

    # பின்னர் Take Profit சேர்க்கவும்
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP சேர்க்கப்பட்ட விலை: {tp_price}")

```

### எடுத்துக்காட்டு 2: Profit இலக்கை நீட்டித்தல்

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # குறைந்த இலக்குள்ள TP உடன் திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"ஆரம்ப TP: {initial_tp} (50 pips)")

    # விலைப் போக்கு தொடர்ந்தால் Take Profit-ஐத் தொலைவில் அமைக்கவும்.
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP-ஐ 100 pips வரை நீட்டிக்கவும்
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP நீட்டிக்கப்பட்ட மதிப்பு: {new_tp} (100 pips)")

```

### எடுத்துக்காட்டு 3: Volatility அடிப்படையில் TP அமைத்தல்

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # சமீபத்திய விலை நகர்வின் அடிப்படையில் TP கணக்கிடவும் (எளிய முறை)
    # நடைமுறையில் ATR அல்லது வேறு volatility அளவைப் பயன்படுத்தவும்
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP-ஐ தற்போதைய spread-இன் மூன்று மடங்காக அமைக்கவும்
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"தற்போதைய விலைக்கு ஏற்ப அமைத்த Take Profit: {tp_price}")
        print(f"TP தூரம்: {tp_distance:.5f}")

```

---

## பொதுவான தவறுகள்

**தவறு 1: SL மாறாது என்பதை மறத்தல்**
```python
# Position-இன் SL 1.0800 என்றால் அதே இடத்தில் இருக்கும்
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL 1.0800-இலேயே உள்ளது; நீக்கப்படவில்லை
```

**தீர்வு:** SL-யும் மாற்ற `modify_position_sltp()` பயன்படுத்தவும்
```python
# இரண்டையும் மாற்றவும்
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**தவறு 2: TP திசை தவறாக உள்ளது**
```python
# 1.0850-இல் BUY position
ticket = await sugar.buy_market()

# தவறு: TP entry விலைக்குக் கீழே உள்ளது
await sugar.modify_position_tp(ticket, tp=1.0800)  # இந்த எடுத்துக்காட்டின் விலைக்குப் பொருந்தாத திசை.
```

**தீர்வு:** BUY-க்கு TP-ஐ entry விலைக்கு மேலே அமைக்கவும்
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # சரியானது
```

**தவறு 3: TP-ஐ மிக அருகில் அமைத்தல்**
```python
# தரகர் குறைந்தபட்ச விலை இடைவெளியைக் கோருகிறார்.
bid = await sugar.get_bid()  # 1.0850

# தவறு: TP 2 pips தூரத்தில் மட்டுமே உள்ளது (broker குறைந்தபட்சம் 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# முடிவு: False.
```

**தீர்வு:** Broker-இன் குறைந்தபட்ச stop level-ஐப் பின்பற்றவும்
```python
bid = await sugar.get_bid()

# குறைந்தபட்சம் broker வரம்பைப் பயன்படுத்தவும் (எ.கா. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: 0 என அமைத்து TP-ஐ நீக்கவும்**
```python
# Take Profit-ஐ நீக்கவும் (SL மாறாது)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**குறிப்பு 2: Position அளவுக்கு ஏற்ப TP அமைக்கவும்**
```python
# பெரிய positions = அருகிலுள்ள TP (குறைந்த risk)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # பெரிய position: குறைந்த இலக்குள்ள TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # சிறிய position: அதிக இலக்குள்ள TP (100 pips)
        tp = pos.price_open + 0.0100

    # BUY positions-க்கு
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**குறிப்பு 3: TP-ஐப் படிப்படியாக மாற்றவும்**
```python
# Position profit-இல் செல்லும்போது TP-ஐ நீட்டிக்கவும்
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # படிப்படியாக உயர்த்தும் லாப இலக்குகள்.

for new_tp in tps:
    # விலை தற்போதைய TP-க்கு அருகில் வரும் வரை காத்திருக்கவும்
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP நீட்டிக்கப்பட்ட மதிப்பு: {new_tp}")
```

---

## 📚 மேலும் படிக்க

- [modify_position_sl](modify_position_sl.md) - Stop Loss மட்டும் மாற்றவும்
- [modify_position_sltp](modify_position_sltp.md) - SL, TP இரண்டையும் மாற்றவும்
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP உடன் திறக்கவும்
- [close_position](close_position.md) - Position மூடவும்
