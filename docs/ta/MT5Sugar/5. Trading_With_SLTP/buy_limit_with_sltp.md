# SL/TP உடன் BUY LIMIT வைப்பது (`buy_limit_with_sltp`)

> Stop Loss, Take Profit ஆகியவற்றுடன் நிலுவையில் இருக்கும் BUY LIMIT ஆர்டரை இடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **திருப்பும் மதிப்பு:** ஆர்டரின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | ஆம் | `0.0` | Limit விலை (தற்போதைய ASK-ஐ விடக் குறைவாக இருக்க வேண்டும்) |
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

- தற்போதைய விலைக்குக் கீழே BUY LIMIT order வைக்கிறது
- Pending order-இல் SL/TP அமைக்கிறது
- Order நிறைவேறியதும் SL/TP தானாகச் செயல்படும்
- Absolute விலைகளையும் entry-இலிருந்து pips அளவுகளையும் ஏற்கிறது

**முக்கிய அம்சங்கள்:**

- BUY LIMIT விலை தற்போதைய ASK-ஐ விடக் குறைவாக இருக்க வேண்டும்
- SL/TP தற்போதைய விலையிலிருந்து அல்ல, entry விலையிலிருந்து கணக்கிடப்படும்
- BUY: entry-க்குக் கீழே SL, மேலே TP
- Pips கணக்கீட்டுக்கு entry விலை அடிப்படையாகும்
- விலை அடையும் வரை order pending நிலையில் இருக்கும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.buy_limit_with_sltp()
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
3. Entry விலையிலிருந்து SL/TP கணக்கிடுகிறது: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. OrderSendRequest-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_BUY_LIMIT and SL/TP
5. Service → Account → gRPC வழியாக order அனுப்புகிறது
6. Order ticket-ஐத் திருப்புகிறது; order pending நிலையில் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

**`buy_limit_with_sltp()` எப்போது பயன்படுத்துவது:**

- தானியங்கி risk management உடன் குறைந்த விலையில் வாங்க விரும்பினால்
- முன்கூட்டியே SL/TP அமைத்து entry திட்டமிடும்போது
- பாதுகாப்புடன் buy the dip strategy பயன்படுத்தும்போது
- சந்தை நகரும் முன் orders அமைக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- உடனடி entry தேவைப்பட்டால் `buy_market_with_sltp()` பயன்படுத்தவும்
- Order நிறைவேறிய பின் SL/TP மாற்ற விரும்பினால்
- விலை limit level-ஐ எட்டாமலே போகலாம்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Pips பாதுகாப்புடன் buy the dip

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய ASK: 1.0850
    # SL/TP உடன் BUY LIMIT வைக்கவும்: 1.0840
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips கீழே 1.0840 entry
        tp_pips=100,  # 1.0840 entry-க்கு மேலே 100 pips
        comment="Buy dip protected"
    )

    print(f"1.0840 விலையில் BUY LIMIT ஆர்டர் இடப்பட்டது: #{ticket}")
    print(f"நிறைவேறியதும்: SL=1.0790, TP=1.0940")
```

### எடுத்துக்காட்டு 2: Support level-இல் entry

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ஆதரவு விலை 1.0820.
    support = 1.0820

    # ஆதரவு விலையில் BUY LIMIT ஆர்டரை இட்டு, SL மற்றும் TP விலைகளை நேரடியாகக் கொடுங்கள்.
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips கீழே support
        tp=support + 0.0100,  # மேலே 100 pips TP
        comment="Support bounce"
    )

    print(f"ஆதரவு விலை {support}-இல் ஆர்டர் இடப்பட்டது: #{ticket}")
```

### எடுத்துக்காட்டு 3: பாதுகாப்புடன் Grid Trading

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய ASK: 1.0850
    # தற்போதைய விலைக்குக் கீழே பல விலைப் படிகளில் BUY LIMIT ஆர்டர்களை இடுங்கள்.
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"வரிசை ஆர்டர் #{ticket}, விலை {entry_price}")

    print(f"வரிசையில் இடப்பட்ட ஆர்டர்களின் எண்ணிக்கை: {len(tickets)}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: SL/TP கணக்கீட்டுக்கு தற்போதைய விலையைப் பயன்படுத்துதல்**
```python
# தவறு: தற்போதைய விலையிலிருந்து SL/TP கணக்கிடுதல்
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# தவறு: SL/TP கணக்கீட்டுக்கு நிர்ணயித்த Limit விலையான 1.0840-ஐப் பயன்படுத்த வேண்டும்.
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # தவறு: தற்போதைய விலையின் அடிப்படையில்
    tp=ask + 0.0100   # தவறு: தற்போதைய விலையின் அடிப்படையில்
)
```

**தீர்வு:** Entry விலையிலிருந்து SL/TP கணக்கிடவும் அல்லது pips பயன்படுத்தவும்
```python
entry_price = 1.0840

# வழி 1: தொலைவுகளை pip அலகில் கொடுங்கள். SDK, Limit விலையிலிருந்து SL/TP விலைகளைக் கணக்கிடும்.
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# வழி 2: நிலை திறக்கும் விலையிலிருந்து SL/TP விலைகளைக் கணக்கிட்டுக் கொடுங்கள்.
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Entry-இலிருந்து
    tp=entry_price + 0.0100   # Entry-இலிருந்து
)
```

**தவறு 2: Entry விலை தற்போதைய ASK-ஐ விட அதிகம்**
```python
# தவறு: BUY LIMIT தற்போதைய விலைக்குக் கீழே இருக்க வேண்டும்
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # தற்போதைய ASK-க்கு மேலே
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Limit விலை தற்போதைய ASK-ஐ விடக் குறைவாக இருக்க வேண்டும்
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (below)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**தவறு 3: SL/TP திசையை மறத்தல்**
```python
# தவறு: வாங்கும் நிலைக்கு SL கீழேயும் TP மேலேயும் இருக்க வேண்டும்.
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # தவறு: Entry-க்கு மேலே
    tp=1.0830   # தவறு: Entry-க்குக் கீழே
)
```

**தீர்வு:** BUY-க்கு SL கீழே, TP மேலே
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Entry-க்குக் கீழே
    tp=entry + 0.0100   # Entry-க்கு மேலே
)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: எளிய order அமைப்புக்கு pips பயன்படுத்தவும்**
```python
# Pips மூலம் entry-இலிருந்து SL/TP சரியாகக் கணக்கிடப்படும்
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # மதிப்பு: 1.0790
    tp_pips=100,  # மதிப்பு: 1.0940
    comment="Clean setup"
)
```

**குறிப்பு 2: தெரிந்த levels-க்கு முன்கூட்டியே orders வைக்கவும்**
```python
# Economic calendar: support இருக்கும் விலை 1.0820
# சந்தை அந்த விலையை எட்டும் முன் ஆர்டரை இடுங்கள்.
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# விலை 1.0820-க்கு இறங்கும் வரை order காத்திருக்கும்
```

**குறிப்பு 3: பின்னர் order நிலையைச் சரிபார்க்கவும்**
```python
# ஆர்டரை இடுங்கள்.
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# பின்னர்: நிறைவேறியதா எனச் சரிபார்க்கவும்
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"ஆர்டர் #{ticket} நிறைவேறி வர்த்தக நிலை திறந்தது")
        break

if not filled:
    print(f"ஆர்டர் #{ticket} இன்னும் நிலுவையில் உள்ளது")
```

---

## 📚 மேலும் படிக்க

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP உடன் SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - Market விலையில் SL/TP உடன் BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - SL/TP இல்லாத BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Order நிறைவேறிய பின் SL/TP மாற்றவும்
