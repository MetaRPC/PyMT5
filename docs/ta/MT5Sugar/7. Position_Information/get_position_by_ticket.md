# Ticket மூலம் position பெறுதல் (`get_position_by_ticket`)

> கொடுத்த ticket எண்ணுக்குரிய வர்த்தக நிலையை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_position_by_ticket(ticket)`
* **திருப்பும் மதிப்பு:** கிடைத்தால் `PositionInfo` பொருள். இல்லையெனில் `None`.
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ஆம் | - | தேடும் வர்த்தக நிலையின் ticket எண் |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `PositionInfo \| None` | கிடைத்தால் `PositionInfo` பொருள். இல்லையெனில் `None`. |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- குறிப்பிட்ட ticket எண்ணுக்கான position-ஐத் தேடுகிறது
- கிடைத்தால் position-இன் முழுத் தகவலைத் திருப்பும்
- `None` position கிடைக்காவிட்டால் திருப்பும்
- திறந்த positions அனைத்திலும் தேடுகிறது

**முக்கிய அம்சங்கள்:**

- கிடைக்காவிட்டால் exception எழுப்பாமல் None திருப்பும்
- திறந்த positions-இல் மட்டும் தேடும்; மூடப்பட்டவற்றில் அல்ல
- முதல் பொருத்தத்தைத் திருப்பும் (tickets தனித்துவமானவை)
- எல்லா fields-உம் கொண்ட முழு position object

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_position_by_ticket()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` அழைக்கிறது
2. Sugar, position_infos பட்டியலை ஒவ்வொன்றாகப் பார்க்கிறது
3. ஒவ்வொரு pos.ticket-ஐயும் இலக்கு ticket உடன் ஒப்பிடுகிறது
4. பொருந்தினால் position object-ஐத் திருப்புகிறது
5. பொருத்தம் இல்லையெனில் None திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## எப்போது பயன்படுத்துவது?

**`get_position_by_ticket()` எப்போது பயன்படுத்துவது:**

- குறிப்பிட்ட position-இன் விவரங்கள் தேவைப்படும்போது
- முந்தைய செயலிலிருந்து ticket எண் கிடைத்திருக்கும்போது
- குறிப்பிட்ட position இன்னும் திறந்துள்ளதா எனப் பார்க்கும்போது
- குறிப்பிட்ட trade-ஐக் கண்காணிக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- எல்லா positions-க்கும் `get_open_positions()` பயன்படுத்தவும்
- Positions உள்ளனவா என மட்டும் பார்க்க `has_open_position()` பயன்படுத்தவும்
- Symbol வாரியான positions-க்கு `get_positions_by_symbol()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Position நிலையைச் சரிபார்த்தல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)
    print(f"வர்த்தக நிலை #{ticket} திறக்கப்பட்டது")

    # பின்னர்: position விவரங்களைப் பெறவும்
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"வர்த்தக நிலை கிடைத்தது:")
        print(f"  வர்த்தகக் குறியீடு: {position.symbol}")
        print(f"  வர்த்தக அளவு: {position.volume}")
        print(f"  லாபம்: ${position.profit:.2f}")
    else:
        print(f"வர்த்தக நிலை #{ticket} கிடைக்கவில்லை (ஏற்கெனவே மூடப்பட்டதா?)")
```

### எடுத்துக்காட்டு 2: இலக்கை அடையும் வரை position-ஐக் கண்காணித்தல்

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"லாபம் ${target_profit} ஆகும் வரை நிலை #{ticket} கண்காணிக்கப்படுகிறது")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("வர்த்தக நிலை மூடப்பட்டது (SL/TP செயல்பட்டிருக்கலாம் அல்லது நிலை நேரடியாக மூடப்பட்டிருக்கலாம்)")
            break

        print(f"தற்போதைய லாபம்: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("இலக்கை எட்டிவிட்டது. வர்த்தக நிலை மூடப்படுகிறது.")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### எடுத்துக்காட்டு 3: பல positions-ஐச் சரிபார்த்தல்

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # பல positions திறக்கவும்
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # பின்னர்: அனைத்தும் இன்னும் திறந்துள்ளனவா எனச் சரிபார்க்கவும்
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"இன்னும் திறந்துள்ளவை: {len(still_open)}")
    print(f"மூடப்பட்டவை: {len(closed)}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: None என்பதைச் சரிபார்க்காமல் விடுதல்**
```python
# தவறு: Position மூடப்பட்டிருந்தால் program நிற்கும்
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # மதிப்பு None என்றால் AttributeError எழும்.
```

**தீர்வு:** None என்பதை எப்போதும் சரிபார்க்கவும்
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("வர்த்தக நிலை கிடைக்கவில்லை")
```

**தவறு 2: தவறான ticket பயன்படுத்துதல்**
```python
# Order வைக்கும்போது கிடைத்த ticket (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# தவறு: Pending order ticket மற்றும் position ticket ஒன்றல்ல
position = await sugar.get_position_by_ticket(order_ticket)
# Order நிறைவேறும் வரை None திருப்பும்
```

**தீர்வு:** Order, position tickets இரண்டின் வேறுபாட்டைக் கவனிக்கவும்
```python
# Limit ஆர்டர் நிறைவேறியதும் திறந்த நிலைகளின் பட்டியலில் position ticket-ஐச் சரிபாருங்கள்.
order_ticket = await sugar.buy_limit(price=1.0840)

# Order நிறைவேறக் காத்திருக்கவும்...
# பிறகு திறந்த நிலையின் ticket எண்ணைப் பயன்படுத்துங்கள்.
position = await sugar.get_position_by_ticket(order_ticket)
```

**தவறு 3: குறுகிய இடைவெளியில் மீண்டும் மீண்டும் அழைத்தல்**
```python
# எல்லா positions-ஐயும் மீண்டும் மீண்டும் பெறுவது திறன் குறைந்தது
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # ஒவ்வொரு முறையும் எல்லா positions-ஐயும் பெறுகிறது
    await asyncio.sleep(0.1)  # வினாடிக்கு 10 முறை!
```

**தீர்வு:** பொருத்தமான polling இடைவெளியைப் பயன்படுத்தவும்
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 5 வினாடிகளுக்கு ஒருமுறை.
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Position தரவைச் சேமிக்கவும்**

```python
# மீண்டும் மீண்டும் தேடுவதைத் தவிர்க்கவும்
position = await sugar.get_position_by_ticket(ticket)

if position:
    # பல செயல்களுக்கு சேமித்த தரவைப் பயன்படுத்தவும்
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**குறிப்பு 2: பல செயல்களிலும் position-ஐக் கண்காணிக்கவும்**
```python
# Position திறந்து கண்காணிக்கவும்
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# சிறிது நேரத்திற்குப் பின்
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"நிலை திறந்த விலையிலிருந்து {pips_moved:.1f} pip நகர்ந்துள்ளது")
```

**குறிப்பு 3: பல tickets-ஐ ஒரே முறையில் சரிபார்க்கவும்**

```python
async def check_tickets(sugar, tickets):
    """பல tickets-ஐத் திறம்படச் சரிபார்க்கிறது."""
    # எல்லா positions-ஐயும் ஒருமுறை பெறவும்
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # கிடைத்த பட்டியலை நிரலிலேயே வடிகட்டுங்கள்.
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# பயன்பாடு
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"கொடுத்த {len(tickets)} ticket எண்களில் {len(positions)} திறந்த நிலைகள் கிடைத்தன")
```

---

## 📚 மேலும் படிக்க

- [get_open_positions](get_open_positions.md) - எல்லா positions-ஐயும் பெறவும்
- [get_positions_by_symbol](get_positions_by_symbol.md) - Symbol மூலம் வடிகட்டவும்
- [has_open_position](has_open_position.md) - Positions உள்ளனவா எனச் சரிபார்க்கவும்
- [close_position](../6.%20Position_Management/close_position.md) - Position மூடவும்
