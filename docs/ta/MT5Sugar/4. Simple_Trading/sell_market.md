# சந்தை விலையில் SELL position திறத்தல் (`sell_market`)

> தற்போதைய BID விலையில் விற்று, ஒரு வர்த்தக நிலையைத் திறக்கிறது.

**API தகவல்:**

* **முறை:** `sugar.sell_market(symbol, volume, comment, magic)`
* **திருப்பும் மதிப்பு:** வர்த்தக நிலையின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | வர்த்தகக் குறியீடு. கொடுக்காவிட்டால் இயல்புநிலைக் குறியீடு பயன்படுத்தப்படும். |
| `volume` | `float` | இல்லை | `0.01` | வர்த்தக நிலையின் அளவு (lot அலகில்) |
| `comment` | `str` | இல்லை | `""` | MT5 terminal-இல் காட்டப்படும் ஆர்டர் குறிப்பு |
| `magic` | `int` | இல்லை | `0` | ஆர்டரை அடையாளம் காணும் எண் (`magic`) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `int` | திறந்த வர்த்தக நிலைக்கான ticket எண் |

**எழுப்பக்கூடிய exceptions:**

- Symbol குறிப்பிடப்படாமலும் default அமைக்கப்படாமலும் இருந்தால் `ValueError`
- Order execution தோல்வியடைந்தால் `RuntimeError` (returned_code != 10009)

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Terminal-இலிருந்து தற்போதைய BID விலையைப் பெறுகிறது
- SELL market order request உருவாக்குகிறது
- 10 points slippage வரம்புடன் order-ஐ execute செய்கிறது
- வெற்றியடைந்தால் ticket எண்ணைத் திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- விலை இறங்கும்போது SELL-க்கு profit கிடைக்கும்
- BID விலையைப் பயன்படுத்துகிறது (குறைந்த விலை)
- இயல்புநிலை slippage: 10 points
- Order தோல்வியடைந்தால் exception எழுப்பும்
- Market விலையில் position உடனே திறக்கப்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, Service layer வழியாக தற்போதைய tick-ஐப் பெறுகிறது
2. Sugar, `OrderSendRequest`-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_SELL
3. Sugar, `Service.place_order()`-க்கு request அனுப்புகிறது
4. Service, `Account.order_send()`-க்கு அனுப்புகிறது
5. Account, terminal-க்கு gRPC request அனுப்புகிறது
6. Sugar, `returned_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
7. result.order-இலிருந்து ticket எண்ணைப் பெறுகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

`sell_market()` எப்போது பயன்படுத்துவது:

- விலை இறங்கும் என எதிர்பார்க்கும்போது
- Position உடனே execute ஆக வேண்டும்போது
- Stop Loss அல்லது Take Profit தேவையில்லாதபோது (எளிய entry)
- அடிப்படை trading strategies உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- Entry-இலேயே SL/TP தேவைப்பட்டால் `sell_market_with_sltp()` பயன்படுத்தவும்
- குறிப்பிட்ட விலையில் entry வேண்டுமென்றால் `sell_limit()` அல்லது `sell_stop()` பயன்படுத்தவும்
- சந்தை மூடியிருந்தால் அல்லது liquidity குறைவாக இருந்தால்
- விலை மிக வேகமாக மாறினால் pending orders-ஐப் பரிசீலிக்கவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை SELL position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # இயல்புநிலை அளவில் விற்கும் நிலையைத் திறக்கவும் (0.01 lot).
    ticket = await sugar.sell_market()
    print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket}")

# வெளியீடு:
# வர்த்தக நிலை திறக்கப்பட்டது: #123456790
```

### எடுத்துக்காட்டு 2: தனிப்பயன் parameters உடன் SELL

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD-இல் 0.1 lot அளவில் விற்கும் நிலையைத் திறக்கவும்.
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD விற்கும் நிலை திறக்கப்பட்டது: #{ticket}")
```

### எடுத்துக்காட்டு 3: Hedging strategy (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # எதிர்த் திசைகளில் இரண்டு வர்த்தக நிலைகளைத் திறக்கவும்.
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"எதிர்த் திசை நிலைகள் திறக்கப்பட்டன: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # இரு நிலைகளையும் கண்காணித்து, பின்னர் லாபத்தில் உள்ள நிலையை மூடுங்கள்.
        balance = await sugar.get_balance()
        print(f"கணக்கு இருப்பு: ${balance}")

    except RuntimeError as e:
        print(f"எதிர்த் திசை நிலைகளைத் திறக்க முடியவில்லை: {e}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: BUY மற்றும் SELL இரண்டையும் குழப்புதல்**
```python
# தவறு: SELL செய்வது position-ஐ மூடுவதற்காக விற்பது எனக் கருதுதல்
# SELL புதிய position திறக்கும்; விலை இறங்கினால் அதற்கு profit கிடைக்கும்
ticket = await sugar.sell_market()  # புதிய SELL position திறக்கும்

# நிலையை மூட close_position() பயன்படுத்துங்கள்.
await sugar.close_position(ticket)
```

**தீர்வு:** SELL என்பது புதிய short position திறப்பதைக் குறிக்கும்
```python
# Short (SELL) position திறக்கவும்
sell_ticket = await sugar.sell_market()  # விலை இறங்கினால் profit கிடைக்கும்

# அந்த position-ஐ மூடவும்
await sugar.close_position(sell_ticket)
```

**தவறு 2: BID-க்குப் பதிலாக ASK எனக் கருதுதல்**
```python
# SELL குறைவான BID விலையைப் பயன்படுத்தும்
# தற்போதைய விலைகள்: BID=1.08430, ASK=1.08445
# SELL திறக்கும் விலை: 1.08430 (BID)
# விலை இதற்குக் கீழே இறங்கினால் profit கிடைக்கும்: 1.08430
```

**தீர்வு:** SELL-க்கு BID, BUY-க்கு ASK என்பதை நினைவில் கொள்ளவும்
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL, BID விலையில் திறக்கும்
sell_ticket = await sugar.sell_market()  # திறக்கும் விலை: 1.08430
```

**தவறு 3: Profit கிடைக்கும் விலைத் திசையைத் தவறாகப் புரிதல்**
```python
# தவறு: விலை உயரும்போது profit கிடைக்கும் என எதிர்பார்த்தல்
ticket = await sugar.sell_market()
# விலை மாறுவது: 1.0843 → 1.0850
# விளைவு: இழப்பு

# சரி: விலை இறங்கும்போது profit கிடைக்கும்
ticket = await sugar.sell_market()
# விலை மாறுவது: 1.0843 → 1.0835
# விளைவு: லாபம்
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: SELL செய்வதற்கு முன் trend-ஐச் சரிபார்க்கவும்**
```python
# Trend அறிய எளிய moving average crossover
current_price = await sugar.get_bid()

# விலை moving average-க்குக் கீழே இருந்தால் SELL செய்யவும் (downtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**குறிப்பு 2: Position கண்காணிப்புடன் பயன்படுத்தவும்**
```python
import asyncio

# SELL திறந்து profit-ஐக் கண்காணிக்கவும்
ticket = await sugar.sell_market(volume=0.1)

# இலக்கை எட்டும் வரை நிலையின் லாபத்தைக் கண்காணியுங்கள்.
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position இனி திறந்த நிலையில் இல்லை
    print(f"தற்போதைய லாபம்: ${pos.profit:.2f}")

    # லாப இலக்கை எட்டியதும் நிலையை மூடுங்கள்.
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**குறிப்பு 3: SELL செய்வதற்கு முன் spread-ஐச் சரிபார்க்கவும்**
```python
# விற்கும் முன் விலை இடைவெளி குறைவாக உள்ளதா என்று பாருங்கள்.
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD-க்கு 2 pips
    ticket = await sugar.sell_market()
else:
    print(f"விற்பதற்கான விலை இடைவெளி மிக அதிகம்: {spread}")
```

---

## 📚 மேலும் படிக்க

- [buy_market](buy_market.md) - Market விலையில் BUY position திறக்கவும்
- [sell_limit](sell_limit.md) - SELL LIMIT pending order வைக்கவும்
- [sell_stop](sell_stop.md) - SELL STOP pending order வைக்கவும்
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP உடன் SELL திறக்கவும்
- [close_position](../6.%20Position_Management/close_position.md) - Ticket மூலம் position மூடவும்
