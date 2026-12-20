# Position-இன் Stop Loss மட்டும் மாற்றுதல் (`modify_position_sl`)

> திறந்த வர்த்தக நிலையின் Stop Loss-ஐ மட்டும் மாற்றுகிறது.

**API தகவல்:**

* **முறை:** `sugar.modify_position_sl(ticket, sl)`
* **திருப்பும் மதிப்பு:** மாற்றம் வெற்றியடைந்தால் `True`, இல்லையெனில் `False`
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ஆம் | - | வர்த்தக நிலையின் ticket எண் |
| `sl` | `float` | ஆம் | - | புதிய Stop Loss விலை |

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

- Stop Loss விலையை மட்டும் மாற்றுகிறது
- Take Profit-ஐ மாற்றாமல் வைத்திருக்கிறது
- `modify_position_sltp()`-ஐ எளிதாகப் பயன்படுத்த உதவும் wrapper
- SL மட்டும் மாற்ற எளிய syntax

**முக்கிய அம்சங்கள்:**

- Take Profit மாறாது
- Broker-இன் குறைந்தபட்ச stop level-ஐப் பின்பற்ற வேண்டும்
- Position திசைக்கு ஏற்ப SL சரியாக இருக்க வேண்டும்
- உள்ளே அழைப்பது: `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.modify_position_sl()
    ↓ அழைக்கிறது
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ position-ஐப் பெறுகிறது
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest உருவாக்குகிறது
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `sl` மதிப்பையும் `tp=None` என்பதையும் கொடுத்து `modify_position_sltp()` செயல்முறையை அழைக்கிறது.
2. முழு வரிசைக்கு [modify_position_sltp](modify_position_sltp.md) பார்க்கவும்
3. தற்போதைய position-இன் Take Profit மதிப்பு மாறாமல் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- உள் அழைப்பு: `src/pymt5/mt5_sugar.py:1196`

---

## எப்போது பயன்படுத்துவது?

**`modify_position_sl()` எப்போது பயன்படுத்துவது:**

- Stop Loss மட்டும் மாற்ற வேண்டும்போது
- Trailing stops பயன்படுத்தும்போது
- SL-ஐ breakeven-க்கு நகர்த்தும்போது
- Take Profit மாறாமல் இருக்க வேண்டும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SL, TP இரண்டையும் மாற்ற `modify_position_sltp()` பயன்படுத்தவும்
- TP மட்டும் மாற்ற `modify_position_tp()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: SL-ஐ breakeven-க்கு நகர்த்துதல்

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850-இல் position திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pips profit கிடைக்கக் காத்திருக்கவும்
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL-ஐ breakeven-க்கு நகர்த்தவும் (TP அசல் இலக்கிலேயே இருக்கும்)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"Stop Loss, நிலை திறந்த விலைக்கு மாற்றப்பட்டது: {entry_price}")
                break

        await asyncio.sleep(5)

```

### எடுத்துக்காட்டு 2: Stop Loss தூரத்தைக் குறைத்தல்

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL உடன் திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"ஆரம்ப SL: {initial_sl}")

    # சிறிது நேரத்திற்குப் பின் SL-ஐ 30 pips ஆகக் குறைக்கவும்
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL தூரம் குறைக்கப்பட்ட மதிப்பு: {new_sl}")

```

### எடுத்துக்காட்டு 3: எளிய Trailing Stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # விலை மாறும்போது Stop Loss-ஐ நகர்த்துங்கள்.
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL-ஐ மேல்நோக்கி மட்டும் நகர்த்தவும்
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"புதிய Stop Loss விலை: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## பொதுவான தவறுகள்

**தவறு 1: TP மாறாது என்பதை மறத்தல்**
```python
# Position-இன் TP 1.0950 என்றால் அதே இடத்தில் இருக்கும்
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP 1.0950-இலேயே உள்ளது; நீக்கப்படவில்லை
```

**தீர்வு:** TP-யும் மாற்ற `modify_position_sltp()` பயன்படுத்தவும்
```python
# இரண்டையும் மாற்றவும்
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**தவறு 2: SL திசை தவறாக உள்ளது**
```python
# 1.0850-இல் BUY position
ticket = await sugar.buy_market()

# தவறு: SL entry விலைக்கு மேலே உள்ளது
await sugar.modify_position_sl(ticket, sl=1.0900)  # இந்த எடுத்துக்காட்டின் விலைக்குப் பொருந்தாத திசை.
```

**தீர்வு:** BUY-க்கு SL-ஐ entry விலைக்குக் கீழே அமைக்கவும்
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # சரியானது
```

**தவறு 3: Return value-ஐச் சரிபார்க்காமல் விடுதல்**
```python
# மாற்றம் தோல்வியடையலாம் (broker வரம்புகள் போன்ற காரணங்களால்)
await sugar.modify_position_sl(ticket, sl=1.0800)
# தோல்வியடைந்திருந்தால் SL மாறாமல் இருக்கலாம்
```

**தீர்வு:** திரும்பும் மதிப்பைச் சரிபார்க்கவும்
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL மாற்றம் தோல்வியடைந்தது")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: 0 என அமைத்து SL-ஐ நீக்கவும்**
```python
# Stop Loss-ஐ நீக்கவும் (TP மாறாது)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**குறிப்பு 2: எல்லா positions-இன் SL-ஐயும் மாற்றவும்**
```python
# எல்லா positions-இன் SL-ஐ breakeven-க்கு நகர்த்தவும்
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Stop Loss-ஐ நிலை திறந்த விலைக்கு நகர்த்துங்கள்.
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"வர்த்தக நிலை #{pos.ticket}-இன் Stop Loss, நிலை திறந்த விலைக்கு மாற்றப்பட்டது")
```

**குறிப்பு 3: SL தூரத்தைப் படிப்படியாகக் குறைக்கவும்**
```python
# விலை நகரும்போது SL தூரத்தைப் படிப்படியாகக் குறைக்கவும்
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # படிப்படியாகக் குறையும் Stop Loss தொலைவுகள்.

for new_sl in stops:
    # SL தூரத்தைக் குறைக்க ஏற்றவாறு விலை நகரும் வரை காத்திருக்கவும்
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL தூரம் குறைக்கப்பட்டது: {new_sl}")
```

---

## 📚 மேலும் படிக்க

- [modify_position_tp](modify_position_tp.md) - Take Profit மட்டும் மாற்றவும்
- [modify_position_sltp](modify_position_sltp.md) - SL, TP இரண்டையும் மாற்றவும்
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP உடன் திறக்கவும்
- [close_position](close_position.md) - Position மூடவும்
