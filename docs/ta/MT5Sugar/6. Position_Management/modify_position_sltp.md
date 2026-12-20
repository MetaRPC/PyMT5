# Position-இன் SL/TP மாற்றுதல் (`modify_position_sltp`)

> திறந்த வர்த்தக நிலையின் Stop Loss, Take Profit அல்லது இரண்டையும் மாற்றுகிறது.

**API தகவல்:**

* **முறை:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **திருப்பும் மதிப்பு:** மாற்றம் வெற்றியடைந்தால் `True`, இல்லையெனில் `False`
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ஆம் | - | வர்த்தக நிலையின் ticket எண் |
| `sl` | `Optional[float]` | இல்லை | `None` | புதிய Stop Loss விலை. தற்போதைய மதிப்பை வைத்திருக்க `None` கொடுங்கள். |
| `tp` | `Optional[float]` | இல்லை | `None` | புதிய Take Profit விலை. தற்போதைய மதிப்பை வைத்திருக்க `None` கொடுங்கள். |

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

- Ticket மூலம் தற்போதைய position-ஐப் பெறுகிறது
- Stop Loss, Take Profit அல்லது இரண்டையும் மாற்றுகிறது
- மாற்றப்படாத மதிப்புகளை அப்படியே வைத்திருக்கிறது
- Terminal மூலம் மாற்றத்தைச் சரிபார்க்கிறது

**முக்கிய அம்சங்கள்:**

- தற்போதைய SL அல்லது TP மாறாமல் இருக்க `None` வழங்கவும்
- Broker-இன் குறைந்தபட்ச stop level-ஐப் பின்பற்ற வேண்டும்
- Position திசைக்கு ஏற்ப SL/TP சரியாக இருக்க வேண்டும்
- மாற்றம் தோல்வியடைந்தால் False திருப்புகிறது

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.modify_position_sltp()
    ↓ position-ஐப் பெறுகிறது
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ OrderModifyRequest உருவாக்குகிறது
MT5Service.modify_order()
    ↓ அழைக்கிறது
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` வழியாக எல்லா positions-ஐயும் பெறுகிறது
2. பொருந்தும் ticket கொண்ட position-ஐ Sugar தேடுகிறது
3. கிடைக்காவிட்டால் ValueError எழுப்புகிறது
4. புதிய மதிப்புகள் None என்றால் தற்போதைய SL/TP-ஐ Sugar மாற்றாமல் வைத்திருக்கிறது
5. Sugar, ticket மற்றும் புதிய SL/TP உடன் `OrderModifyRequest` உருவாக்குகிறது
6. Sugar, `Service.modify_order()` அழைக்கிறது
7. Service, `Account.order_modify()`-க்கு அனுப்புகிறது
8. returned_code == 10009 என்றால் True; இல்லையெனில் False திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## எப்போது பயன்படுத்துவது?

**`modify_position_sltp()` எப்போது பயன்படுத்துவது:**

- Position profit-இல் சென்ற பின் Stop Loss மாற்றும்போது
- Position திறந்த பின் Take Profit அமைக்கும்போது
- Trailing stop strategies பயன்படுத்தும்போது
- இடர் மேலாண்மை-க்காக மாற்றங்கள் செய்யும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SL மட்டும் மாற்ற `modify_position_sl()` பயன்படுத்தவும்
- TP மட்டும் மாற்ற `modify_position_tp()` பயன்படுத்தவும்
- Position ஏற்கெனவே மூடப்பட்டிருந்தால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: ஏற்கெனவே உள்ள position-க்கு SL/TP சேர்த்தல்

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL/TP இல்லாமல் position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)
    print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket}")

    # திறந்த பின் SL/TP சேர்க்கவும்
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss விலை: 1.0800
        tp=1.0950   # Take Profit விலை: 1.0950
    )

    if success:
        print("SL/TP வெற்றிகரமாகச் சேர்க்கப்பட்டது")
    else:
        print("SL/TP சேர்க்க முடியவில்லை")

```

### எடுத்துக்காட்டு 2: Stop Loss-ஐ breakeven-க்கு நகர்த்துதல்

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850-இல் BUY position திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Initial SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # வர்த்தக நிலையைக் கண்காணியுங்கள்.
    while True:
        current_price = await sugar.get_bid()

        # 30 pips profit கிடைத்ததும் SL-ஐ breakeven-க்கு நகர்த்தவும்
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL-ஐ entry விலைக்கு (breakeven) நகர்த்தவும்
                tp=None          # Keep TP unchanged
            )

            if success:
                print("Stop Loss, நிலை திறந்த விலைக்கு மாற்றப்பட்டது")
                break

        await asyncio.sleep(5)

```

### எடுத்துக்காட்டு 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Initial SL 50 pips

    # ஆரம்ப SL-ஐ அமைக்கவும்
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # விலை மாறும்போது Stop Loss-ஐ நகர்த்துங்கள்.
    while True:
        current_price = await sugar.get_bid()

        # சிறந்த விலையைப் புதுப்பிக்கவும்
        if current_price > best_price:
            best_price = current_price

            # புதிய SL-ஐக் கணக்கிடவும்
            new_sl = best_price - trailing_distance

            # SL-ஐ மேல்நோக்கி மட்டும் நகர்த்தவும்; கீழே அல்ல
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"Stop Loss புதிய விலைக்கு நகர்த்தப்பட்டது: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## பொதுவான தவறுகள்

**தவறு 1: SL/TP திசை தவறாக உள்ளது**
```python
# 1.0850-இல் BUY position திறக்கப்பட்டது
ticket = await sugar.buy_market()

# தவறு: SL entry-க்கு மேலே, TP கீழே உள்ளது (திசை தலைகீழாக உள்ளது!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # தவறு: SL entry-க்கு மேலே
    tp=1.0800   # தவறு: TP entry-க்குக் கீழே
)
# மாற்றம் தோல்வியடையலாம்
```

**தீர்வு:** BUY-க்கு entry விலைக்குக் கீழே SL, மேலே TP அமைக்கவும்
```python
# 1.0850-இல் BUY position
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # சரியானது: SL entry-க்குக் கீழே
    tp=1.0950   # சரியானது: TP entry-க்கு மேலே
)
```

**தவறு 2: Position கிடைக்காத நிலையைத் தவறவிடுதல்**
```python
# Position ஏற்கெனவே மூடப்பட்டது அல்லது ticket செல்லாது
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # வர்த்தக நிலை 999999 கிடைக்கவில்லை.
```

**தீர்வு:** முதலில் position உள்ளதா எனச் சரிபார்க்கவும்
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"வர்த்தக நிலை {ticket} கிடைக்கவில்லை")
```

**தவறு 3: SL/TP தற்போதைய விலைக்கு மிக அருகில் உள்ளது**
```python
# Broker குறைந்தபட்சம் 10 pips stop level கோருகிறது
bid = await sugar.get_bid()  # 1.0850

# தவறு: SL 2 pips தூரத்தில் மட்டுமே உள்ளது (broker குறைந்தபட்சம் 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # தற்போதைய விலைக்கு மிக அருகில் உள்ளது.
)
# முடிவு: False.
```

**தீர்வு:** Broker-இன் குறைந்தபட்ச stop level-ஐப் பின்பற்றவும்
```python
bid = await sugar.get_bid()

# குறைந்தபட்சம் broker வரம்பைப் பயன்படுத்தவும் (எ.கா. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pip தொலைவில்.
)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: தேவையானதை மட்டும் மாற்றவும்**
```python
# SL மட்டும் மாற்றவும்; TP மாறாது
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# TP மட்டும் மாற்றவும்; SL மாறாது
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# இரண்டையும் மாற்றவும்
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**குறிப்பு 2: 0 என அமைத்து SL/TP-ஐ நீக்கவும்**
```python
# Stop Loss மற்றும் Take Profit இரண்டையும் நீக்கவும்
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**குறிப்பு 3: பல positions-ஐ ஒரே முறையில் மாற்றவும்**
```python
# எல்லா positions-இன் SL-ஐ மாற்றவும்
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Profit உள்ள எல்லா positions-இன் SL-ஐ breakeven-க்கு நகர்த்தவும்
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # நிலை திறந்த விலை.
            tp=None
        )
        print(f"வர்த்தக நிலை #{pos.ticket}-இன் Stop Loss, நிலை திறந்த விலைக்கு மாற்றப்பட்டது")
```

---

## 📚 மேலும் படிக்க

- [modify_position_sl](modify_position_sl.md) - Stop Loss மட்டும் மாற்றவும்
- [modify_position_tp](modify_position_tp.md) - Take Profit மட்டும் மாற்றவும்
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP உடன் திறக்கவும்
- [close_position](close_position.md) - Position-ஐ முழுமையாக மூடவும்
