# Symbol வாரியாக positions பெறுதல் (`get_positions_by_symbol`)

> கொடுத்த குறியீட்டில் திறந்துள்ள அனைத்து வர்த்தக நிலைகளையும் வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_positions_by_symbol(symbol)`
* **திருப்பும் மதிப்பு:** கொடுத்த குறியீட்டின் திறந்த நிலைகளின் பட்டியல். அது காலியாகவும் இருக்கலாம்.
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `list[PositionInfo]` | கொடுத்த குறியீட்டின் திறந்த நிலைகளின் பட்டியல். பொருந்தும் நிலைகள் இல்லாவிட்டால் காலிப் பட்டியல். |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- திறந்த positions அனைத்தையும் symbol மூலம் வடிகட்டுகிறது
- பொருந்தும் positions பட்டியலைத் திருப்புகிறது
- பொருத்தம் இல்லையெனில் காலிப் பட்டியல் திருப்புகிறது
- Symbol பொருத்தத்தில் பெரிய, சிறிய எழுத்து வேறுபாடு கவனிக்கப்படும்

**முக்கிய அம்சங்கள்:**

- List திருப்புகிறது (காலியாகவும் இருக்கலாம்)
- Symbol துல்லியமாகப் பொருந்த வேண்டும்
- BUY, SELL positions இரண்டும் இதில் அடங்கும்
- ஒரே symbol-க்கு பல positions இருக்கலாம்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_positions_by_symbol()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` அழைக்கிறது
2. Sugar, position_infos-ஐ symbol மூலம் வடிகட்டுகிறது
3. பொருந்தும் positions பட்டியலைத் திருப்புகிறது
4. பொருத்தம் இல்லையெனில் காலிப் பட்டியல் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## எப்போது பயன்படுத்துவது?

**`get_positions_by_symbol()` எப்போது பயன்படுத்துவது:**

- குறிப்பிட்ட symbol-இன் positions-ஐ நிர்வகிக்கும்போது
- Symbol வாரியான exposure-ஐக் கணக்கிடும்போது
- ஒரு symbol-இன் எல்லா positions-ஐயும் மூடும்போது
- Symbol அடிப்படையிலான strategies-க்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- எல்லா positions-க்கும் `get_open_positions()` பயன்படுத்தவும்
- எண்ணிக்கை மட்டும் தேவைப்பட்டால் `count_open_positions(symbol)` பயன்படுத்தவும்
- உள்ளனவா என மட்டும் பார்க்க `has_open_position(symbol)` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: EURUSD positions-ஐப் பெறுதல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா EURUSD positions-ஐயும் பெறவும்
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD-இல் திறந்த வர்த்தக நிலைகள் இல்லை")
    else:
        print(f"EURUSD-இன் திறந்த வர்த்தக நிலைகள்: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# வெளியீடு:
# EURUSD-இன் திறந்த வர்த்தக நிலைகள்: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### எடுத்துக்காட்டு 2: ஒரு symbol-இன் எல்லா positions-ஐயும் மூடுதல்

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # எல்லா GBPUSD positions-ஐயும் பெறவும்
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{symbol}-இன் {len(positions)} நிலைகளை மூட முயல்கிறது...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"#{pos.ticket} மூடப்பட்டது")

    print(f"{len(positions)} நிலைகளில் {closed} மூடப்பட்டன")
```

### எடுத்துக்காட்டு 3: Symbol exposure பகுப்பாய்வு

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # நிகர வர்த்தக அளவைக் கணக்கிடுங்கள்.
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # P&L-ஐக் கணக்கிடவும்
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} வர்த்தக அளவுகள்:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  நிகர அளவு: {net_volume:+.2f} lot")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: பெரிய, சிறிய எழுத்து வேறுபாடு**
```python
# தவறு: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு முக்கியம்
positions = await sugar.get_positions_by_symbol("eurusd")
# "EURUSD" positions இல்லையெனில் [] திருப்பும்
```

**தீர்வு:** symbol பெயரைப் பெரிய எழுத்துகளில் வழங்கவும்
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**தவறு 2: பட்டியல் காலியாகாது எனக் கருதுதல்**
```python
# தவறு: Positions இல்லையெனில் program நிற்கும்
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # பட்டியல் காலியாக இருந்தால் IndexError எழும்.
```

**தீர்வு:** பட்டியல் காலியாக உள்ளதா எனச் சரிபார்க்கவும்
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD-இல் திறந்த வர்த்தக நிலைகள் இல்லை")
```

**தவறு 3: பட்டியலைப் பார்க்கும்போதே மாற்றுதல்**
```python
# தவறு: பட்டியலைப் பார்க்கும்போதே positions-ஐ மூடுதல்
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # பட்டியலைப் பார்க்கும்போது அது புதுப்பிக்கப்படாது
```

**தீர்வு:** முதலில் tickets-ஐச் சேகரிக்கவும்
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Net position-ஐக் கணக்கிடவும்**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# நிகர அளவைக் கணக்கிடுங்கள் (வாங்கிய அளவு − விற்ற அளவு).
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"நிகர வாங்கிய அளவு: {net} lots")
elif net < 0:
    print(f"நிகர விற்ற அளவு: {abs(net)} lots")
else:
    print("வாங்கிய அளவும் விற்ற அளவும் சமம்")
```

**குறிப்பு 2: மிகப் பெரிய position-ஐக் கண்டறியவும்**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"மிகப் பெரிய வர்த்தக நிலை: #{largest.ticket} ({largest.volume} lots)")
```

**குறிப்பு 3: எல்லா symbols-ஐயும் ஒரே முறையில் சரிபார்க்கவும்**
```python
async def analyze_all_symbols(sugar):
    """Trade செய்யப்பட்ட எல்லா symbols-இன் exposure-ஐ ஆராய்கிறது."""
    all_positions = await sugar.get_open_positions()

    # Symbol வாரியாகக் குழுவாக்கவும்
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} நிலைகள், "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 மேலும் படிக்க

- [get_open_positions](get_open_positions.md) - எல்லா positions-ஐயும் பெறவும்
- [get_position_by_ticket](get_position_by_ticket.md) - குறிப்பிட்ட position-ஐப் பெறவும்
- [count_open_positions](count_open_positions.md) - Symbol வாரியாக எண்ணவும்
- [get_profit_by_symbol](get_profit_by_symbol.md) - Symbol-இன் profit
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Symbol-இன் positions அனைத்தையும் மூடவும்
