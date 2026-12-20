# Position-இன் ஒரு பகுதியை மூடுதல் (`close_position_partial`)

> கொடுத்த ticket மூலம் நிலையின் குறியீட்டையும் திசையையும் கண்டறிந்து, குறிப்பிட்ட அளவுக்கு எதிர்த்திசைச் சந்தை ஆர்டரை அனுப்புகிறது. அந்த ஆர்டரில் நிலையின் ticket அனுப்பப்படுவதில்லை. எந்த நிலை குறையும் அல்லது புதிய நிலை திறக்குமா என்பது கணக்கின் வர்த்தக முறையைப் பொறுத்தது.

**API தகவல்:**

* **முறை:** `sugar.close_position_partial(ticket, volume)`
* **திருப்பும் மதிப்பு:** எதிர்த்திசை ஆர்டர் நிறைவேறியதாகச் சேவையகம் தெரிவித்தால் `True`; வேறு முடிவுக் குறியீட்டுக்கு `False`
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ஆம் | - | வர்த்தக நிலையின் ticket எண் |
| `volume` | `float` | ஆம் | - | மூட வேண்டிய அளவு. அது நிலையின் தற்போதைய அளவைவிடக் குறைவாக இருக்க வேண்டும். |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | எதிர்த்திசை ஆர்டருக்கு முடிவுக் குறியீடு `10009` கிடைத்தால் `True`; பிற குறியீடுகளுக்கு `False`. |

**எழுப்பக்கூடிய exceptions:**

- `ValueError` position கிடைக்காவிட்டால்
- `ValueError` volume >= position volume என்றால்

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- திறந்த position-இல் குறிப்பிட்ட volume-ஐ மூடுகிறது
- மீதமுள்ள volume அதே position-இல் இருக்கும்
- குறிப்பிட்ட volume-க்கு எதிர்த் திசையில் market order உருவாக்குகிறது
- Volume குறைந்தாலும் அசல் position ticket மாறாது

**முக்கிய அம்சங்கள்:**

- Volume, position volume-ஐ விடக் குறைவாக இருக்க வேண்டும்
- BUY positions: BID விலையில் SELL மூலம் மூடப்படும்
- SELL positions: ASK விலையில் BUY மூலம் மூடப்படும்
- மீதமுள்ள position அதே ticket எண்ணை வைத்திருக்கும்
- இயல்புநிலையாக 10 points slippage பயன்படுத்துகிறது

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.close_position_partial()
    ↓ position-ஐப் பெறுகிறது
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. பொருந்தும் ticket-ஐக் கண்டறிய Sugar எல்லா positions-ஐயும் பெறுகிறது
2. Position கிடைக்காவிட்டால் ValueError எழுப்புகிறது
3. volume < position.volume எனச் சரிபார்க்கிறது; >= என்றால் exception எழுப்பும்
4. எதிர்த் திசை order வகையைத் தீர்மானிக்கிறது (BUY→SELL, SELL→BUY)
5. தற்போதைய tick விலையைப் பெறுகிறது (SELL-க்கு BID, BUY-க்கு ASK)
6. எதிர்த் திசை operation மற்றும் பகுதி volume உடன் `OrderSendRequest` உருவாக்குகிறது
7. `Service.place_order()` வழியாக order அனுப்புகிறது
8. returned_code == 10009 என்றால் True திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

**`close_position_partial()` எப்போது பயன்படுத்துவது:**

- இலக்குகளில் profit-இன் ஒரு பகுதியை எடுக்கும்போது
- Positions-ஐப் படிப்படியாகக் குறைக்கும்போது
- Position-ஐத் திறந்தே வைத்து exposure-ஐக் குறைக்கும்போது
- படிப்படியான exit strategies பயன்படுத்தும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- முழு position-ஐ மூட `close_position()` பயன்படுத்தவும்
- Volume, position volume-க்கு சமமாகவோ அதிகமாகவோ இருந்தால்
- Position ஏற்கெனவே மூடப்பட்டிருந்தால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: பாதி profit-ஐ எடுத்தல்

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.10)
    print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket}, 0.10 lots")

    # இலக்கு லாபத்தை எட்டும் வரை காத்திருங்கள்.
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # வர்த்தக நிலையின் பாதி அளவை மூடுங்கள்.
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots மூடப்பட்டன; 0.05 lots மீதமுள்ளன")
    else:
        print("பகுதி மூடல் தோல்வியடைந்தது")

```

### எடுத்துக்காட்டு 2: படிப்படியான exit strategy

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.3 lot position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"வர்த்தக நிலை #{ticket}: {entry_price} விலையில் 0.30 lot")

    # 3 கட்டங்களாக வெளியேறவும்
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # விலை இலக்கை அடையும் வரை காத்திருக்கவும்
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label}: {close_volume} lot மூடப்பட்டது")
                    break

            await asyncio.sleep(5)

    print("அனைத்து இலக்குகளும் எட்டப்பட்டன. நிலை முழுவதும் மூடப்பட்டது.")

```

### எடுத்துக்காட்டு 3: Profit கிடைக்கும்போது risk-ஐக் குறைத்தல்

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pips profit கிடைத்ததும் 75% மூடி, 25% தொடர அனுமதிக்கவும்
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lots (75%) மூடி, 0.05 lots (25%) வைத்திருக்கவும்
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% மூடப்பட்டது; 25% trailing stop உடன் தொடரும்")

                # மீதமுள்ள 0.05 lots-க்கு SL-ஐ breakeven-க்கு நகர்த்தவும்
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## பொதுவான தவறுகள்

**தவறு 1: Volume மிக அதிகம்**
```python
# Position-இல் 0.10 lots உள்ளன
ticket = await sugar.buy_market(volume=0.10)

# தவறு: 0.10 அல்லது அதற்கு மேல் மூட முடியாது
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # மூடும் அளவு நிலையின் தற்போதைய அளவைவிடக் குறைவாக இருக்க வேண்டும்.
```

**தீர்வு:** Position volume-ஐ விடக் குறைவான அளவை மட்டுமே மூடவும்
```python
# ஒரு பகுதியை மட்டும் மூடவும்
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**தவறு 2: மீதமுள்ள volume-ஐக் கண்காணிக்காமல் விடுதல்**
```python
# 0.10 lots திறக்கவும்
ticket = await sugar.buy_market(volume=0.10)

# 0.05 lots மூடவும்
await sugar.close_position_partial(ticket, volume=0.05)

# தவறு: 0.06 மூட முடியாது (0.05 மட்டுமே மீதமுள்ளது)
await sugar.close_position_partial(ticket, volume=0.06)
```

**தீர்வு:** மீதமுள்ள volume-ஐக் கண்காணிக்கவும் அல்லது சரிபார்க்கவும்
```python
# மூடும் முன் position volume-ஐச் சரிபார்க்கவும்
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"மீதமுள்ள வர்த்தக அளவு: {remaining}")

        # மீதமுள்ளதை மட்டும் மூடவும்
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**தவறு 3: பல பகுதி மூடல்களுக்குப் பின் volume-ஐப் புதுப்பிக்காமல் விடுதல்**
```python
# 0.30 lots திறக்கவும்
ticket = await sugar.buy_market(volume=0.30)

# படிப்படியாக மூடவும்
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# தவறு: வர்த்தக நிலை முழுமையாக மூடப்பட்டது; மேலும் பகுதி மூடல்களுக்கு ticket செல்லாது
await sugar.close_position_partial(ticket, 0.05)
```

**தீர்வு:** Position இன்னும் உள்ளதா எனச் சரிபார்க்கவும்
```python
# ஒவ்வொரு பகுதி மூடலுக்குப் பின்னும் position உள்ளதா எனச் சரிபார்க்கவும்
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Position இன்னும் உள்ளதா எனச் சரிபார்க்கவும்
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("வர்த்தக நிலை முழுமையாக மூடப்பட்டது")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: சதவீத அடிப்படையில் படிப்படியாக மூடவும்**
```python
# தற்போதைய position volume-ஐப் பெறவும்
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Position-இன் 50% மூடவும்
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% மூடப்பட்டது: {close_volume} lots")
```

**குறிப்பு 2: SL மாற்றத்துடன் பயன்படுத்தவும்**
```python
# ஒரு பகுதியை மூடி SL-ஐ breakeven-க்கு நகர்த்தவும்
entry_price = 1.0850

# 50% மூடவும்
await sugar.close_position_partial(ticket, volume=0.05)

# மீதமுள்ள பகுதிக்கு SL-ஐ breakeven-க்கு நகர்த்தவும்
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**குறிப்பு 3: Pyramid exit strategy**
```python
# படிப்படியாக வெளியேறவும் (பெரிய அளவுகளை முதலில் மூடவும்)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # பாதியை மூடவும்
    (0.10, "33%"),  # மீதமுள்ளதில் மூன்றில் ஒரு பகுதியை மூடவும்
    (0.05, "17%")   # சிறிய அளவை மட்டும் திறந்தவாறு வைத்திருங்கள்.
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} மூடப்பட்டது: {volume} lots")

    await asyncio.sleep(60)  # மூடல்களுக்கு இடையில் காத்திருக்கவும்
```

---

## 📚 மேலும் படிக்க

- [close_position](close_position.md) - முழு position-ஐ மூடவும்
- [close_all_positions](close_all_positions.md) - எல்லா positions-ஐயும் மூடவும்
- [modify_position_sltp](modify_position_sltp.md) - SL/TP மாற்றவும்
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position திறக்கவும்
