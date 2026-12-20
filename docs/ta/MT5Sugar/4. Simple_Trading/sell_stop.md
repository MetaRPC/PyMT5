# SELL STOP order வைப்பது (`sell_stop`)

> விலை குறிப்பிட்ட தாழ்ந்த நிலையை எட்டும்போது விற்க SELL STOP ஆர்டரை இடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **திருப்பும் மதிப்பு:** ஆர்டரின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def sell_stop(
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
| `price` | `float` | ஆம் | `0.0` | Stop விலை (தற்போதைய BID-ஐ விடக் குறைவாக இருக்க வேண்டும்) |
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

- SELL STOP pending order உருவாக்குகிறது
- BID விலை குறிப்பிட்ட அளவுக்கு இறங்கும்போது order செயல்படும்
- செயல்பட்டதும் தானாகவே SELL position ஆக மாறுகிறது
- செயல்படும் வரை அல்லது ரத்து செய்யப்படும் வரை order pending நிலையில் இருக்கும்

**முக்கிய அம்சங்கள்:**

- SELL STOP விலை தற்போதைய BID-ஐ விடக் குறைவாக இருக்க வேண்டும்
- Support-ஐ விலை உடைக்கும்போது விற்கும் breakdown trading-க்குப் பயன்படும்
- Stop விலையை அடைந்ததும் market விலையில் execute ஆகும்; குறிப்பிட்ட விலையில் அல்ல
- Trend following மற்றும் support breakdown strategies-க்குப் பயன்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `OrderSendRequest`-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_SELL_STOP
2. Sugar, `Service.place_order()`-க்கு request அனுப்புகிறது
3. Service, `Account.order_send()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. Sugar, `returned_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
6. result.order-இலிருந்து order ticket-ஐப் பெறுகிறது
7. Stop அளவை விலை அடையும் வரை order pending நிலையில் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

`sell_stop()` எப்போது பயன்படுத்துவது:

- Support-க்குக் கீழான breakdowns-இல் trade செய்யும்போது
- இறங்கும் trend-ஐப் பின்பற்றும்போது (sell momentum)
- விலை திசையை உறுதிப்படுத்திய பிறகே entry வேண்டுமென்றால்
- Breakdown strategies பயன்படுத்தும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- உடனே position வேண்டுமென்றால் `sell_market()` பயன்படுத்தவும்
- அதிக விலையில் விற்க `sell_limit()` பயன்படுத்தவும்
- Stop அளவை அடையும் முன் விலை திரும்பலாம்
- விலை ஒரு range-இல் நகரும்போது (false breakdowns)

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை Breakdown entry

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய BID: 1.0850
    # ஆதரவு விலை 1.0830.
    # ஆதரவு விலைக்குக் கீழே SELL STOP ஆர்டரை இடுங்கள்.
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP ஆர்டர் இடப்பட்டது: #{ticket}")

# வெளியீடு:
# SELL STOP ஆர்டர் இடப்பட்டது: #123456794
```

### எடுத்துக்காட்டு 2: பல Support levels

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய விலை: 1.0850
    # முக்கிய ஆதரவு விலைகள்
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # ஒவ்வொரு support-க்கும் சற்றே கீழே SELL STOP வைக்கவும்
        stop_price = support - 0.0005  # 5 pips கீழே

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP விலை: {stop_price}: #{ticket}")

    print(f"ஆதரவு நிலைக்குக் கீழே விற்கும் ஆர்டர்கள்: {len(tickets)}")
```

### எடுத்துக்காட்டு 3: SELL STOP மூலம் trend-ஐப் பின்பற்றுதல்

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய குறைந்தபட்ச விலையைப் பெறுங்கள்.
    bid = await sugar.get_bid()

    # தற்போதைய விலைக்குக் கீழே 20 pips தூரத்தில் SELL STOP வைக்கவும்
    # விலை தொடர்ந்து இறங்கினால் மட்டுமே ஆர்டர் செயல்படும்.
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips கீழே

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP விலை: {stop_price} (விலை இறங்கினால் செயல்படும்)")
    print(f"ஆர்டர்: #{ticket}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: விலை தற்போதைய BID-ஐ விட அதிகம்**
```python
# தவறு: SELL STOP தற்போதைய விலைக்குக் கீழே இருக்க வேண்டும்
# தற்போதைய BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # தற்போதைய விலைக்கு மேல்
except RuntimeError as e:
    print(e)  # SELL STOP ஆர்டரின் விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Stop விலை தற்போதைய BID-ஐ விடக் குறைவாக இருப்பதை உறுதிசெய்யவும்
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (தற்போதைய விலைக்குக் கீழே)
ticket = await sugar.sell_stop(price=stop_price)
```

**தவறு 2: SELL STOP மற்றும் SELL LIMIT இரண்டையும் குழப்புதல்**
```python
# SELL LIMIT: தற்போதைய விலைக்கு மேலே விற்கும் (சிறந்த விலை)
# SELL STOP: தற்போதைய விலைக்குக் கீழே விற்கும் (breakdown)

# தற்போதைய விலை: 1.0850

# LIMIT: விலை இங்கு உயர்ந்தால் விற்கவும்: 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: விலை இங்கு இறங்கினால் விற்கவும்: 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**தவறு 3: False breakdowns**
```python
# விலை stop level-ஐத் தொட்ட பின் திரும்புகிறது
# 1.0830-இல் order செயல்பட்ட பின் விலை 1.0850-க்கு உயர்கிறது
# விளைவு: உடனடி இழப்பு

# Stop ஆர்டர் இடப்பட்ட விலை 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# விலை 1.0829 வரை இறங்கி order-ஐச் செயல்படுத்துகிறது
# விலை மீண்டும் 1.0850-க்கு உயர்கிறது (loss)
```

**தீர்வு:** முக்கியமான level-க்கு அப்பால் சிறிது இடைவெளியுடன் stop வைக்கவும்
```python
# ஆதரவு விலைக்குக் கீழே கூடுதல் இடைவெளி விடுங்கள்.
support = 1.0830
buffer = 0.0005  # 5 pips கூடுதல் இடைவெளி

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Daily low உடன் பயன்படுத்தவும்**
```python
# நேற்றைய குறைந்தபட்ச விலைக்குக் கீழே இறங்கும்போது விற்கும் உத்தி.
yesterday_low = 1.0835

# 5 pips கீழே SELL STOP வைக்கவும்
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**குறிப்பு 2: பல timeframes உடன் பயன்படுத்தவும்
```python
# பல timeframes-இன் support-க்குக் கீழே SELL STOP வைக்கவும்
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# வலுவான (மிகக் குறைந்த) support-ஐப் பயன்படுத்தவும்
main_support = min(h4_support, h1_support, m15_support)

# வலுவான support-க்குக் கீழே வைக்கவும்
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 மேலும் படிக்க

- [buy_stop](buy_stop.md) - BUY STOP pending order வைக்கவும்
- [sell_limit](sell_limit.md) - SELL LIMIT pending order வைக்கவும்
- [sell_market](sell_market.md) - SELL position உடனே திறக்கவும்

