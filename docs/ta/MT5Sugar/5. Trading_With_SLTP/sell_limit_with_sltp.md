# SL/TP உடன் SELL LIMIT வைப்பது (`sell_limit_with_sltp`)

> Stop Loss, Take Profit ஆகியவற்றுடன் நிலுவையில் இருக்கும் SELL LIMIT ஆர்டரை இடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **திருப்பும் மதிப்பு:** ஆர்டரின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | வர்த்தகக் குறியீடு. கொடுக்காவிட்டால் இயல்புநிலைக் குறியீடு பயன்படுத்தப்படும். |
| `volume` | `float` | இல்லை | `0.01` | ஆர்டர் அளவு (lot அலகில்) |
| `price` | `float` | ஆம் | `0.0` | Limit விலை (தற்போதைய BID-ஐ விட அதிகமாக இருக்க வேண்டும்) |
| `sl` | `Optional[float]` | இல்லை | `None` | Stop Loss-க்கான நேரடி விலை |
| `tp` | `Optional[float]` | இல்லை | `None` | Take Profit-க்கான நேரடி விலை |
| `sl_pips` | `Optional[float]` | இல்லை | `None` | Limit விலையிலிருந்து Stop Loss தொலைவு (pip அலகில்). இந்தத் தொலைவைக் கொடுத்தால், `sl` கொடுத்திருந்தாலும் தொலைவிலிருந்து கணக்கிட்ட விலையே பயன்படுத்தப்படும். |
| `tp_pips` | `Optional[float]` | இல்லை | `None` | Limit விலையிலிருந்து Take Profit தொலைவு (pip அலகில்). இந்தத் தொலைவைக் கொடுத்தால், `tp` கொடுத்திருந்தாலும் தொலைவிலிருந்து கணக்கிட்ட விலையே பயன்படுத்தப்படும். |
| `comment` | `str` | இல்லை | `""` | MT5 terminal-இல் காட்டப்படும் ஆர்டர் குறிப்பு |
| `magic` | `int` | இல்லை | `0` | ஆர்டரை அடையாளம் காணும் எண் (`magic`) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `int` | ஆர்டருக்கான தனித்துவமான ticket எண் |

**எழுப்பக்கூடிய exceptions:**

- Symbol குறிப்பிடப்படாமலும் default அமைக்கப்படாமலும் இருந்தால் `ValueError`
- Order வைப்பது தோல்வியடைந்தால் `RuntimeError` (returned_code != 10009)

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- தற்போதைய விலைக்கு மேலே SELL LIMIT order வைக்கிறது
- Pending order-இல் SL/TP அமைக்கிறது
- Order நிறைவேறியதும் SL/TP தானாகச் செயல்படும்
- Absolute விலைகளையும் entry-இலிருந்து pips அளவுகளையும் ஏற்கிறது

**முக்கிய அம்சங்கள்:**

- SELL LIMIT விலை தற்போதைய BID-ஐ விட அதிகமாக இருக்க வேண்டும்
- SL/TP தற்போதைய விலையிலிருந்து அல்ல, entry விலையிலிருந்து கணக்கிடப்படும்
- SELL: entry-க்கு மேலே SL, கீழே TP
- Pips கணக்கீட்டுக்கு entry விலை அடிப்படையாகும்
- விலை அடையும் வரை order pending நிலையில் இருக்கும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, entry விலை parameter-ஐச் சரிபார்க்கிறது
2. sl_pips அல்லது tp_pips கொடுக்கப்பட்டால் point மதிப்புக்காக symbol தகவலைப் பெறுகிறது
3. Entry விலையிலிருந்து SL/TP கணக்கிடுகிறது: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. OrderSendRequest-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_SELL_LIMIT and SL/TP
5. Service → Account → gRPC வழியாக order அனுப்புகிறது
6. Order ticket-ஐத் திருப்புகிறது; order pending நிலையில் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

**`sell_limit_with_sltp()` எப்போது பயன்படுத்துவது:**

- தானியங்கி risk management உடன் அதிக விலையில் விற்க விரும்பினால்
- முன்கூட்டியே SL/TP அமைத்து entry திட்டமிடும்போது
- பாதுகாப்புடன் sell the rally strategy பயன்படுத்தும்போது
- சந்தை நகரும் முன் orders அமைக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- உடனடி entry தேவைப்பட்டால் `sell_market_with_sltp()` பயன்படுத்தவும்
- Order நிறைவேறிய பின் SL/TP மாற்ற விரும்பினால்
- விலை limit level-ஐ எட்டாமலே போகலாம்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Pips பாதுகாப்புடன் sell the rally

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய BID: 1.0850
    # SL/TP உடன் SELL LIMIT வைக்கவும்: 1.0870
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 1.0870 entry-க்கு மேலே 50 pips
        tp_pips=100,  # 100 pips கீழே 1.0870 entry
        comment="Sell rally protected"
    )

    print(f"1.0870 விலையில் SELL LIMIT ஆர்டர் இடப்பட்டது: #{ticket}")
    print(f"நிறைவேறியதும்: SL=1.0920, TP=1.0770")
```

### எடுத்துக்காட்டு 2: Resistance level-இல் entry

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # எதிர்ப்பு விலை 1.0900.
    resistance = 1.0900

    # எதிர்ப்பு விலையில் SELL LIMIT ஆர்டரை இட்டு, SL மற்றும் TP விலைகளை நேரடியாகக் கொடுங்கள்.
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # Resistance-க்கு மேலே 30 pips SL
        tp=resistance - 0.0100,  # TP 100 pips கீழே
        comment="Resistance rejection"
    )

    print(f"எதிர்ப்பு விலை {resistance}-இல் ஆர்டர் இடப்பட்டது: #{ticket}")
```

### எடுத்துக்காட்டு 3: படிநிலை profit இலக்குகள்

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # முதலில் விற்கும் வர்த்தக நிலையைத் திறக்கவும்.
    sell_ticket = await sugar.sell_market(volume=0.3)

    # பின்னர் வெவ்வேறு விலைகளில் கூடுதல் SELL LIMIT ஆர்டர்களை இடுங்கள்.
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: 0.1 மூடவும், SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: 0.1 மூடவும், SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: 0.1 மூடவும், SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"தனி SELL LIMIT ஆர்டர் #{ticket}, விலை {entry}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Entry விலை தற்போதைய BID-ஐ விடக் குறைவு**
```python
# தவறு: SELL LIMIT தற்போதைய விலைக்கு மேலே இருக்க வேண்டும்
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # தற்போதைய BID-க்குக் கீழே
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Limit விலை தற்போதைய BID-ஐ விட அதிகமாக இருக்க வேண்டும்
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (above)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**தவறு 2: SELL-க்கு SL/TP திசை தவறாக உள்ளது**
```python
# தவறு: விற்கும் நிலைக்கு SL மேலேயும் TP கீழேயும் இருக்க வேண்டும்.
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # தவறு: Entry-க்குக் கீழே
    tp=1.0900   # தவறு: Entry-க்கு மேலே
)
```

**தீர்வு:** SELL-க்கு SL மேலே, TP கீழே
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Entry-க்கு மேலே (1.0920)
    tp=entry - 0.0100   # Entry-க்குக் கீழே (1.0770)
)
```

**தவறு 3: Entry விலைக்குப் பதிலாக தற்போதைய விலையிலிருந்து கணக்கிடுதல்**
```python
# தவறு: Entry-க்குப் பதிலாக தற்போதைய விலையிலிருந்து SL/TP கணக்கிடுதல்
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # தவறு: தற்போதைய விலையிலிருந்து (1.0900)
    tp=bid - 0.0100   # தவறு: தற்போதைய விலையிலிருந்து (1.0750)
)
# Order 1.0870-இல் நிறைவேறும்போது SL தூரம் 30 pips மட்டுமே!
```

**தீர்வு:** Pips பயன்படுத்தவும் அல்லது entry விலையிலிருந்து கணக்கிடவும்
```python
entry = 1.0870

# வழி 1: Pips பயன்படுத்தவும் (தானியங்கி)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # Entry-இலிருந்து 50 pips
    tp_pips=100   # Entry-இலிருந்து 100 pips
)

# வழி 2: Limit விலையிலிருந்து SL/TP விலைகளைக் கணக்கிட்டுக் கொடுங்கள்.
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Entry-இலிருந்து
    tp=entry - 0.0100   # Entry-இலிருந்து
)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: முக்கிய levels-இல் முன்கூட்டியே orders வைக்கவும்**
```python
# சந்தை எதிர்ப்பு விலைகளை எட்டும் முன் ஆர்டர்களை இடுங்கள்.
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"எதிர்ப்பு விலைகளில் {len(tickets)} ஆர்டர்கள் இடப்பட்டன")
```

**குறிப்பு 2: Entry தூரத்திற்கு ஏற்ப SL அமைக்கவும்**
```python
# அருகிலுள்ள இலக்குகளுக்குக் குறுகிய SL
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # அருகிலுள்ள இலக்கு = குறுகிய SL
    (1.0880, 40),  # நடுத்தர இலக்கு = நடுத்தர SL
    (1.0900, 50)   # தொலைவிலுள்ள இலக்கு = அதிக SL தூரம்
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**குறிப்பு 3: Position scaling உடன் பயன்படுத்தவும்**
```python
# சிறிய வர்த்தக நிலையைத் திறந்து, கூடுதல் அளவுகளுக்கு தனித்தனி Limit ஆர்டர்களை இடுங்கள்.
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# விலை resistance வரை உயர்ந்தால் மேலும் சேர்க்கவும்
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips மேலே
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"ஆரம்பம்: #{initial}, கூடுதலாக: #{add_on}")
```

---

## 📚 மேலும் படிக்க

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP உடன் BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - Market விலையில் SL/TP உடன் SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SL/TP இல்லாத SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Order நிறைவேறிய பின் SL/TP மாற்றவும்
