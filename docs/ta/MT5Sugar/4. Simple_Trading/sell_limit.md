# SELL LIMIT order வைப்பது (`sell_limit`)

> தற்போதைய விலையைவிட உயர்ந்த விலையில் விற்க SELL LIMIT ஆர்டரை இடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **திருப்பும் மதிப்பு:** ஆர்டரின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def sell_limit(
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
| `price` | `float` | ஆம் | `0.0` | Limit விலை (தற்போதைய BID-ஐ விட அதிகமாக இருக்க வேண்டும்) |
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

- SELL LIMIT pending order உருவாக்குகிறது
- BID விலை குறிப்பிட்ட அளவுக்கு உயரும்போது order செயல்படும்
- செயல்பட்டதும் தானாகவே SELL position ஆக மாறுகிறது
- செயல்படும் வரை அல்லது ரத்து செய்யப்படும் வரை order pending நிலையில் இருக்கும்

**முக்கிய அம்சங்கள்:**

- SELL LIMIT விலை தற்போதைய BID-ஐ விட அதிகமாக இருக்க வேண்டும்
- குறிப்பிட்ட விலையில் அல்லது அதைவிடச் சிறந்த விலையில் மட்டுமே order execute ஆகும்
- அதிக விலையில் விற்கப் பயன்படும் (sell the rally)
- Slippage பயன்படுத்தப்படாது (limit order குறிப்பிட்ட விலையில் நிறைவேறும்)

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `OrderSendRequest`-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar, `Service.place_order()`-க்கு request அனுப்புகிறது
3. Service, `Account.order_send()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. Sugar, `returned_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
6. result.order-இலிருந்து order ticket-ஐப் பெறுகிறது
7. விலை அடையும் வரை terminal-இல் order pending நிலையில் இருக்கும்

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

`sell_limit()` எப்போது பயன்படுத்துவது:

- அதிக விலையில் விற்க விரும்பும்போது (rally-க்காகக் காத்திருத்தல்)
- விலை அந்த அளவை அடையும் முன்பே entry-ஐத் திட்டமிடும்போது
- விலை உயர்ந்து பின் இறங்கும் என எதிர்பார்க்கும்போது
- Sell the rally strategy பயன்படுத்தும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- உடனே position வேண்டுமென்றால் `sell_market()` பயன்படுத்தவும்
- தற்போதைய விலையைவிடக் கீழே விற்க `sell_stop()` பயன்படுத்தவும்
- விலை limit அளவை எட்டாமலே போகலாம்; market order-ஐப் பரிசீலிக்கவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை Sell Limit order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய BID: 1.0850
    # SELL LIMIT வைக்கவும்: 1.0860 (தற்போதைய விலைக்கு மேலே)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT ஆர்டர் இடப்பட்டது: #{ticket}")

# வெளியீடு:
# SELL LIMIT ஆர்டர் இடப்பட்டது: #123456792
```

### எடுத்துக்காட்டு 2: வெவ்வேறு விலைகளில் விற்பனை ஆர்டர்கள்

இவை தனித்தனி SELL LIMIT ஆர்டர்கள். ஏற்கெனவே திறந்துள்ள வாங்கும் நிலைக்கு Take Profit அமைக்க `modify_position_tp()` பயன்படுத்துங்கள்.

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # முதலில் BUY position திறக்கவும்
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"வாங்கும் வர்த்தக நிலை: #{buy_ticket}")

    # வெவ்வேறு விலைகளில் தனித்தனி SELL LIMIT ஆர்டர்களை இடுங்கள்.
    # தற்போதைய விலை: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # விலை இடைவெளி 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # விலை இடைவெளி 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # விலை இடைவெளி 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"லாப இலக்குக்கான விற்பனை ஆர்டர் #{ticket}, விலை {price}")
```

### எடுத்துக்காட்டு 3: Resistance அளவில் விற்பனை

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

    # ஏற்கெனவே தெரிந்த resistance level
    resistance = 1.0900

    # தற்போதைய விலை
    bid = await sugar.get_bid()

    # Resistance-க்குக் கீழே இருந்தால் மட்டுமே order வைக்கவும்
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"எதிர்ப்பு விலையில் SELL LIMIT {resistance}: #{ticket}")

        # Resistance வரையிலான தூரம்
        pips_away = (resistance - bid) / 0.0001
        print(f"எதிர்ப்பு விலை {pips_away:.1f} pip தொலைவில் உள்ளது")
    else:
        print("விலை ஏற்கெனவே எதிர்ப்பு நிலைக்கு மேல் உள்ளது")
```

---

## பொதுவான தவறுகள்

**தவறு 1: விலை தற்போதைய BID-ஐ விடக் குறைவு**
```python
# தவறு: SELL LIMIT தற்போதைய விலைக்கு மேலே இருக்க வேண்டும்
# தற்போதைய BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # தற்போதைய விலைக்குக் கீழே
except RuntimeError as e:
    print(e)  # SELL LIMIT ஆர்டரின் விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Limit விலை தற்போதைய BID-ஐ விட அதிகமாக இருப்பதை உறுதிசெய்யவும்
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (தற்போதைய விலைக்கு மேலே)
ticket = await sugar.sell_limit(price=limit_price)
```

**தவறு 2: BUY position மூடுவதுடன் குழப்புதல்**
```python
# தவறு: SELL LIMIT ஒரு BUY position-ஐ மூடும் எனக் கருதுதல்
buy_ticket = await sugar.buy_market()

# இது BUY position-ஐ மூடாது
# இது புதிய SELL LIMIT pending order உருவாக்கும்
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY position மூடப் பயன்படுத்த வேண்டியது:
await sugar.close_position(buy_ticket)
```

**தவறு 3: தற்போதைய விலையிலிருந்து மிகத் தொலைவில் உள்ளது**
```python
# விலை வெகு தொலைவில் இருந்தால் order நிறைவேறாமல் போகலாம்
bid = await sugar.get_bid()  # 1.0850

# 500 pips மேலே order வைத்தால் விலை அங்கு எட்டாமலே போகலாம்
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Order காலவரையின்றி pending நிலையில் இருக்கும்
```

**தீர்வு:** எட்டக்கூடிய விலை இலக்குகளைப் பயன்படுத்தவும்
```python
bid = await sugar.get_bid()

# பொருத்தமான இலக்கு: 20–50 pips மேலே
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Grid selling strategy**
```python
# தற்போதைய விலைக்கு மேலே பல SELL LIMIT orders வைக்கவும்
bid = await sugar.get_bid()

# ஒவ்வொரு 10 pips இடைவெளியிலும் grid அமைக்கவும்
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"ஆர்டர் கட்டத்தின் படி {i}: {price}")
```

**குறிப்பு 2: Support/resistance உடன் பயன்படுத்தவும்
```python
# Technical analysis: resistance-இல் order வைக்கவும்
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# மேலே உள்ள அருகிலுள்ள resistance-இல் SELL LIMIT வைக்கவும்
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"எதிர்ப்பு விலையில் ஆர்டர் இடப்பட்டது: {level}")
        break
```

---

## 📚 மேலும் படிக்க

- [buy_limit](buy_limit.md) - BUY LIMIT pending order வைக்கவும்
- [sell_stop](sell_stop.md) - SELL STOP pending order வைக்கவும்
- [sell_market](sell_market.md) - SELL position உடனே திறக்கவும்
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SL/TP உடன் SELL LIMIT
