# BUY LIMIT order வைப்பது (`buy_limit`)

> தற்போதைய விலையைவிடக் குறைந்த விலையில் வாங்க BUY LIMIT ஆர்டரை இடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **திருப்பும் மதிப்பு:** ஆர்டரின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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

- BUY LIMIT pending order உருவாக்குகிறது
- ASK விலை குறிப்பிட்ட அளவுக்கு இறங்கும்போது order செயல்படும்
- செயல்பட்டதும் தானாகவே BUY position ஆக மாறுகிறது
- செயல்படும் வரை அல்லது ரத்து செய்யப்படும் வரை order pending நிலையில் இருக்கும்

**முக்கிய அம்சங்கள்:**

- BUY LIMIT விலை தற்போதைய ASK-ஐ விடக் குறைவாக இருக்க வேண்டும்
- குறிப்பிட்ட விலையில் அல்லது அதைவிடச் சிறந்த விலையில் மட்டுமே order execute ஆகும்
- குறைந்த விலையில் வாங்கப் பயன்படும் (buy the dip)
- Slippage பயன்படுத்தப்படாது (limit order குறிப்பிட்ட விலையில் நிறைவேறும்)

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `OrderSendRequest`-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar, `Service.place_order()`-க்கு request அனுப்புகிறது
3. Service, `Account.order_send()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. Sugar, `returned_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
6. result.order-இலிருந்து order ticket-ஐப் பெறுகிறது
7. விலை அடையும் வரை terminal-இல் order pending நிலையில் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

`buy_limit()` எப்போது பயன்படுத்துவது:

- குறைந்த விலையில் வாங்க விரும்பும்போது (pullback-க்காகக் காத்திருத்தல்)
- விலை அந்த அளவை அடையும் முன்பே entry-ஐத் திட்டமிடும்போது
- உடனடி execution-க்கான spread செலவைத் தவிர்க்க விரும்பும்போது
- Buy the dip strategy பயன்படுத்தும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- உடனே position வேண்டுமென்றால் `buy_market()` பயன்படுத்தவும்
- தற்போதைய விலையைவிட மேலே வாங்க `buy_stop()` பயன்படுத்தவும்
- விலை limit அளவை எட்டாமலே போகலாம்; market order-ஐப் பரிசீலிக்கவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை Buy Limit order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய ASK: 1.0850
    # BUY LIMIT வைக்கவும்: 1.0840 (தற்போதைய விலைக்குக் கீழே)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT ஆர்டர் இடப்பட்டது: #{ticket}")

# வெளியீடு:
# BUY LIMIT ஆர்டர் இடப்பட்டது: #123456791
```

### எடுத்துக்காட்டு 2: பல Limit orders (Grid Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய விலை: 1.0850
    # வெவ்வேறு விலைப் படிகளில் BUY LIMIT ஆர்டர்களை இடுங்கள்.
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"ஆர்டர் #{ticket}, விலை {price}")

    print(f"இடப்பட்ட ஆர்டர்களின் எண்ணிக்கை: {len(tickets)}")
```

### எடுத்துக்காட்டு 3: நிபந்தனையுடன் Limit order

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய விலையைப் பெறவும்
    ask = await sugar.get_ask()

    # தற்போதைய விலைக்குக் கீழே 20 pips தூரத்தில் limit வைக்கவும்
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips கீழே

    # விலை பொருத்தமாக உள்ளதா எனச் சரிபார்க்கவும்
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT வைக்கப்பட்ட விலை {limit_price}")
    else:
        print("கணக்கிட்ட Limit விலை செல்லாது")
```

---

## பொதுவான தவறுகள்

**தவறு 1: விலை தற்போதைய ASK-ஐ விட அதிகம்**
```python
# தவறு: BUY LIMIT தற்போதைய விலைக்குக் கீழே இருக்க வேண்டும்
# தற்போதைய ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # தற்போதைய விலைக்கு மேல்
except RuntimeError as e:
    print(e)  # BUY LIMIT ஆர்டரின் விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Limit விலை தற்போதைய ASK-ஐ விடக் குறைவாக இருப்பதை உறுதிசெய்யவும்
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (தற்போதைய விலைக்குக் கீழே)
ticket = await sugar.buy_limit(price=limit_price)
```

**தவறு 2: தவறான விலை வடிவம்**
```python
# தவறு: விலைக்குப் பதிலாக pips பயன்படுத்தப்பட்டுள்ளது
ticket = await sugar.buy_limit(price=20)  # தவறு: 20 என்பது விலை அல்ல
```

**தீர்வு:** Pips-க்குப் பதிலாக உண்மையான விலையைப் பயன்படுத்தவும்
```python
# முதலில் தற்போதைய விலையைப் பெறவும்
ask = await sugar.get_ask()  # 1.0850

# இலக்கு விலையைக் கணக்கிடவும்
target = ask - 0.0020  # EURUSD-க்கு 20 pips கீழே

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: விலையின் துல்லியத்திற்கு symbol digits பயன்படுத்தவும்**
```python
# தசம இலக்கங்களின் எண்ணிக்கை சரியாக உள்ளதா என்று பாருங்கள்.
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# குறியீட்டின் தசம இலக்கங்களுக்கு ஏற்ப Limit விலையை வட்டமிடுங்கள்.
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**குறிப்பு 2: நிலுவையில் உள்ள orders-ஐக் கண்காணிக்கவும்**
```python
# Limit order வைக்கவும்
ticket = await sugar.buy_limit(price=1.0840)

# ஆர்டர் நிலுவையில் உள்ளதா, நிறைவேறியதா என்று சரிபாருங்கள்.
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"ஆர்டர் {ticket} இன்னும் நிலுவையில் உள்ளது")
        break
else:
    print(f"ஆர்டர் {ticket} நிறைவேறி வர்த்தக நிலை திறக்கப்பட்டது")
```

**குறிப்பு 3: Stop Loss உடன் பயன்படுத்தவும்**
```python
# Limit order வைத்து, நிறைவேறியதும் SL-ஐ மாற்றவும்
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# ஆர்டர் நிறைவேறி வர்த்தக நிலை திறக்கும் வரை காத்திருங்கள்.
# பிறகு Stop Loss அமைக்கவும்.
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("ஆர்டர் இன்னும் நிறைவேறவில்லை")
```

---

## 📚 மேலும் படிக்க

- [sell_limit](sell_limit.md) - SELL LIMIT pending order வைக்கவும்
- [buy_stop](buy_stop.md) - BUY STOP pending order வைக்கவும்
- [buy_market](buy_market.md) - BUY position உடனே திறக்கவும்
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP உடன் BUY LIMIT
