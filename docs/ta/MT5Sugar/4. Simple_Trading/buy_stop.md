# BUY STOP order வைப்பது (`buy_stop`)

> விலை குறிப்பிட்ட உயர்ந்த நிலையை எட்டும்போது வாங்க BUY STOP ஆர்டரை இடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **திருப்பும் மதிப்பு:** ஆர்டரின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def buy_stop(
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
| `price` | `float` | ஆம் | `0.0` | Stop விலை (தற்போதைய ASK-ஐ விட அதிகமாக இருக்க வேண்டும்) |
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

- BUY STOP pending order உருவாக்குகிறது
- ASK விலை குறிப்பிட்ட அளவுக்கு உயரும்போது order செயல்படும்
- செயல்பட்டதும் தானாகவே BUY position ஆக மாறுகிறது
- செயல்படும் வரை அல்லது ரத்து செய்யப்படும் வரை order pending நிலையில் இருக்கும்

**முக்கிய அம்சங்கள்:**

- BUY STOP விலை தற்போதைய ASK-ஐ விட அதிகமாக இருக்க வேண்டும்
- Resistance-ஐ விலை கடந்ததும் வாங்கும் breakout trading-க்குப் பயன்படும்
- Stop விலையை அடைந்ததும் market விலையில் execute ஆகும்; குறிப்பிட்ட விலையில் அல்ல
- Trend following strategies-க்குப் பயன்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `OrderSendRequest`-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_BUY_STOP
2. Sugar, `Service.place_order()`-க்கு request அனுப்புகிறது
3. Service, `Account.order_send()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. Sugar, `returned_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
6. result.order-இலிருந்து order ticket-ஐப் பெறுகிறது
7. Stop அளவை விலை அடையும் வரை order pending நிலையில் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

`buy_stop()` எப்போது பயன்படுத்துவது:

- Resistance-க்கு மேலான breakouts-இல் trade செய்யும்போது
- ஏற்ற trend-ஐப் பின்பற்றும்போது (buy momentum)
- விலை திசையை உறுதிப்படுத்திய பிறகே entry வேண்டுமென்றால்
- Breakout strategies பயன்படுத்தும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- உடனே position வேண்டுமென்றால் `buy_market()` பயன்படுத்தவும்
- குறைந்த விலையில் வாங்க `buy_limit()` பயன்படுத்தவும்
- Stop அளவை அடையும் முன் விலை திரும்பலாம்
- விலை ஒரு range-இல் நகரும்போது (false breakouts)

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை Breakout entry

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய ASK: 1.0850
    # எதிர்ப்பு விலை 1.0870.
    # எதிர்ப்பு விலைக்கு மேலே BUY STOP ஆர்டரை இடுங்கள்.
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP ஆர்டர் இடப்பட்டது: #{ticket}")

# வெளியீடு:
# BUY STOP ஆர்டர் இடப்பட்டது: #123456793
```

### எடுத்துக்காட்டு 2: பல Breakout levels

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய விலை: 1.0850
    # முக்கிய எதிர்ப்பு விலைகள்
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # ஒவ்வொரு resistance-க்கும் சற்றே மேலே BUY STOP வைக்கவும்
        stop_price = resistance + 0.0005  # 5 pips மேலே

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP விலை: {stop_price}: #{ticket}")

    print(f"எதிர்ப்பு நிலையைத் தாண்டும்போது வாங்கும் ஆர்டர்கள்: {len(tickets)}")
```

### எடுத்துக்காட்டு 3: BUY STOP மூலம் trend-ஐப் பின்பற்றுதல்

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய அதிகபட்ச விலையைப் பெறுங்கள்.
    ask = await sugar.get_ask()

    # தற்போதைய விலைக்கு 20 pips மேலே BUY STOP வைக்கவும்
    # விலை தொடர்ந்து உயர்ந்தால் மட்டுமே ஆர்டர் செயல்படும்.
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips மேலே

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP விலை: {stop_price} (விலை உயர்ந்தால் செயல்படும்)")
    print(f"ஆர்டர்: #{ticket}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: விலை தற்போதைய ASK-ஐ விடக் குறைவு**
```python
# தவறு: BUY STOP தற்போதைய விலைக்கு மேலே இருக்க வேண்டும்
# தற்போதைய ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # தற்போதைய விலைக்குக் கீழே
except RuntimeError as e:
    print(e)  # BUY STOP ஆர்டரின் விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Stop விலை தற்போதைய ASK-ஐ விட அதிகமாக இருப்பதை உறுதிசெய்யவும்
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (தற்போதைய விலைக்கு மேலே)
ticket = await sugar.buy_stop(price=stop_price)
```

**தவறு 2: BUY STOP மற்றும் BUY LIMIT இரண்டையும் குழப்புதல்**
```python
# BUY LIMIT: தற்போதைய விலைக்குக் கீழே வாங்கும் (சிறந்த விலை)
# BUY STOP: தற்போதைய விலைக்கு மேலே வாங்கும் (breakout)

# தற்போதைய விலை: 1.0850

# LIMIT: விலை இங்கு இறங்கினால் வாங்கவும்: 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: விலை இங்கு உயர்ந்தால் வாங்கவும்: 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**தவறு 3: False breakouts**
```python
# விலை stop level-ஐத் தொட்ட பின் திரும்புகிறது
# 1.0870-இல் order செயல்பட்ட பின் விலை 1.0850-க்கு இறங்குகிறது
# விளைவு: உடனடி இழப்பு

# Stop ஆர்டர் இடப்பட்ட விலை 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# விலை 1.0871 வரை உயர்ந்து order-ஐச் செயல்படுத்துகிறது
# விலை மீண்டும் 1.0850-க்கு இறங்குகிறது (loss)
```

**தீர்வு:** முக்கியமான level-க்கு அப்பால் சிறிது இடைவெளியுடன் stop வைக்கவும்
```python
# எதிர்ப்பு விலைக்கு மேலே கூடுதல் இடைவெளி விடுங்கள்.
resistance = 1.0870
buffer = 0.0005  # 5 pips கூடுதல் இடைவெளி

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Stop Loss உடன் பயன்படுத்தவும்**
```python
# SL திட்டத்துடன் BUY STOP வைக்கவும்
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips கீழே entry

# ஆர்டர் இடுங்கள்.
ticket = await sugar.buy_stop(price=stop_price)

# ஆர்டர் நிறைவேறி வர்த்தக நிலை திறந்ததும் SL சேர்க்கவும்.
# Position திறந்ததும் கண்காணித்து மாற்றவும்
```

**குறிப்பு 2: Daily high உடன் பயன்படுத்தவும்**
```python
# நேற்றைய அதிகபட்ச விலையைத் தாண்டும்போது வாங்கும் உத்தி.
yesterday_high = 1.0865

# 5 pips மேலே BUY STOP வைக்கவும்
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 மேலும் படிக்க

- [sell_stop](sell_stop.md) - SELL STOP pending order வைக்கவும்
- [buy_limit](buy_limit.md) - BUY LIMIT pending order வைக்கவும்
- [buy_market](buy_market.md) - BUY position உடனே திறக்கவும்
