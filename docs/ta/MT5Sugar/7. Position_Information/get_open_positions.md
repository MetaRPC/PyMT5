# எல்லா திறந்த positions-ஐயும் பெறுதல் (`get_open_positions`)

> தற்போது திறந்திருக்கும் அனைத்து வர்த்தக நிலைகளையும் பட்டியலாக வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_open_positions()`
* **திருப்பும் மதிப்பு:** `PositionInfo` பொருள்களின் பட்டியல்
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_open_positions(self)
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

None

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `list[PositionInfo]` | திறந்த வர்த்தக நிலைகளின் பட்டியல். நிலைகள் இல்லாவிட்டால் காலிப் பட்டியல். |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Terminal-இலிருந்து தற்போது திறந்துள்ள positions அனைத்தையும் பெறுகிறது
- Python list ஆகத் திருப்புகிறது
- ஒவ்வொரு position-லும் ticket, symbol, volume, profit உள்ளிட்ட முழுத் தகவலும் இருக்கும்
- திறந்த positions இல்லையெனில் காலிப் பட்டியல் திருப்பும்

**முக்கிய அம்சங்கள்:**

- சுருக்கத்திற்குப் பதிலாக position objects-ஐத் திருப்புகிறது
- Positions இல்லையெனில் பட்டியல் காலியாக இருக்கலாம்
- ஒவ்வொரு வர்த்தக நிலையிலும் `ticket`, `symbol`, `type`, `volume`, `price_open`, `profit`, `sl`, `tp` போன்ற புலங்கள் உள்ளன.
- இயல்புநிலை sort mode (0) அடிப்படையில் வரிசைப்படுத்தப்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_open_positions()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ அழைக்கிறது
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**அழைப்பு வரிசை:**

1. Sugar, sort_mode=0 உடன் `Service.get_opened_orders()` அழைக்கிறது
2. Service, `Account.opened_orders()`-க்கு அனுப்புகிறது
3. Account, terminal-க்கு gRPC request அனுப்புகிறது
4. Terminal திறந்த positions அனைத்தையும் திருப்புகிறது
5. Sugar, position_infos-ஐ Python list ஆக மாற்றுகிறது
6. List திருப்புகிறது (காலியாகவும் இருக்கலாம்)

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## எப்போது பயன்படுத்துவது?

**`get_open_positions()` எப்போது பயன்படுத்துவது:**

- எல்லா positions-ஐயும் ஒவ்வொன்றாகப் பார்க்கும்போது
- Position விவரங்களைச் சரிபார்க்கும்போது
- தனிப்பயன் position filters உருவாக்கும்போது
- எல்லா active trades-ஐயும் கண்காணிக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- எண்ணிக்கை மட்டும் தேவைப்பட்டால் `count_open_positions()` பயன்படுத்தவும்
- Positions உள்ளனவா என மட்டும் பார்க்க `has_open_position()` பயன்படுத்தவும்
- குறிப்பிட்ட position மட்டும் தேவைப்பட்டால் `get_position_by_ticket()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: எல்லா positions-ஐயும் பட்டியலிடுதல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா positions-ஐயும் பெறவும்
    positions = await sugar.get_open_positions()

    if not positions:
        print("திறந்த வர்த்தக நிலைகள் இல்லை")
    else:
        print(f"திறந்த வர்த்தக நிலைகள்: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# வெளியீடு:
# திறந்த வர்த்தக நிலைகள்: 3
# #123456: EURUSD 0.1 lot, லாபம்: $12.50
# #123457: GBPUSD 0.05 lot, லாபம்: -$5.30
# #123458: USDJPY 0.2 lot, லாபம்: $25.80
```

### எடுத்துக்காட்டு 2: புள்ளிவிவரங்களைக் கணக்கிடுதல்

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # புள்ளிவிவரங்களைக் கணக்கிடவும்
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"வர்த்தக நிலைகள் மொத்தம்: {len(positions)}")
        print(f"மொத்த வர்த்தக அளவு: {total_volume} lots")
        print(f"மொத்த லாபம்: ${total_profit:.2f}")
        print(f"லாபத்தில்: {profitable}, இழப்பில்: {losing}")
```

### எடுத்துக்காட்டு 3: Profit உள்ள positions அனைத்தையும் மூடுதல்

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"நிலை #{pos.ticket} மூடப்பட்டது. மூடும் முன் பதிவான லாபம் ${pos.profit:.2f}.")

    print(f"லாபத்தில் இருந்த {closed_count} வர்த்தக நிலைகள் மூடப்பட்டன")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Positions பட்டியல் காலியாகாது எனக் கருதுதல்**
```python
# தவறு: Positions இல்லையெனில் program நிற்கும்
positions = await sugar.get_open_positions()
first_position = positions[0]  # பட்டியல் காலியாக இருந்தால் IndexError எழும்.
```

**தீர்வு:** பட்டியல் காலியாக உள்ளதா என எப்போதும் சரிபார்க்கவும்
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("எந்த வர்த்தக நிலையும் திறந்திருக்கவில்லை")
```

**தவறு 2: பட்டியலைப் பார்க்கும்போதே மாற்றுதல்**
```python
# தவறு: பட்டியலைப் பார்க்கும்போதே மாற்றுதல்
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # பட்டியலைப் பார்க்கும்போது அது மாறலாம்
```

**தீர்வு:** முதலில் நகலைப் பயன்படுத்தவும் அல்லது tickets-ஐச் சேகரிக்கவும்
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**தவறு 3: Position வகைகளைக் கையாளாமல் விடுதல்**
```python
# எல்லா positions-உம் BUY எனக் கருதுதல்
for pos in positions:
    # pos.type, SELL ஆகவும் இருக்கலாம்!
    pass
```

**தீர்வு:** Position வகையைச் சரிபார்க்கவும்
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"வாங்கும் நிலை: {pos.symbol}")
    else:  # SELL
        print(f"விற்கும் நிலை: {pos.symbol}")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: பல நிபந்தனைகளால் வடிகட்டவும்**
```python
positions = await sugar.get_open_positions()

# Profit உள்ள பெரிய EUR positions-ஐப் பெறவும்
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"லாபத்தில் உள்ள {len(eur_profitable)} பெரிய EUR வர்த்தக நிலைகள் கிடைத்தன")
```

**குறிப்பு 2: Symbol வாரியாகக் குழுவாக்கவும்**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# வர்த்தகக் குறியீட்டின் அடிப்படையில் நிலைகளைக் குழுவாக்குங்கள்.
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} நிலைகள், "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**குறிப்பு 3: Profit அடிப்படையில் வரிசைப்படுத்தவும்**

```python
positions = await sugar.get_open_positions()

# Profit அடிப்படையில் இறங்குவரிசையில் அமைக்கவும்
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("சிறந்த செயல்திறன்:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 மேலும் படிக்க

- [get_position_by_ticket](get_position_by_ticket.md) - குறிப்பிட்ட position-ஐப் பெறவும்
- [get_positions_by_symbol](get_positions_by_symbol.md) - Symbol மூலம் வடிகட்டவும்
- [count_open_positions](count_open_positions.md) - Position எண்ணிக்கையைப் பெறவும்
- [has_open_position](has_open_position.md) - Positions உள்ளனவா எனச் சரிபார்க்கவும்
