# சந்தை விலையில் BUY position திறத்தல் (`buy_market`)

> தற்போதைய ASK விலையில் வாங்கி, ஒரு வர்த்தக நிலையைத் திறக்கிறது.

**API தகவல்:**

* **முறை:** `sugar.buy_market(symbol, volume, comment, magic)`
* **திருப்பும் மதிப்பு:** வர்த்தக நிலையின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def buy_market(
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

- Terminal-இலிருந்து தற்போதைய ASK விலையைப் பெறுகிறது
- BUY market order request உருவாக்குகிறது
- 10 points slippage வரம்புடன் order-ஐ execute செய்கிறது
- வெற்றியடைந்தால் ticket எண்ணைத் திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- விலை உயரும்போது BUY-க்கு profit கிடைக்கும்
- ASK விலையைப் பயன்படுத்துகிறது (அதிக விலை)
- இயல்புநிலை slippage: 10 points
- Order தோல்வியடைந்தால் exception எழுப்பும்
- Market விலையில் position உடனே திறக்கப்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.buy_market()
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
2. Sugar, `OrderSendRequest`-ஐ உருவாக்குகிறது: TMT5_ORDER_TYPE_BUY
3. Sugar, `Service.place_order()`-க்கு request அனுப்புகிறது
4. Service, `Account.order_send()`-க்கு அனுப்புகிறது
5. Account, terminal-க்கு gRPC request அனுப்புகிறது
6. Sugar, `returned_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
7. result.order-இலிருந்து ticket எண்ணைப் பெறுகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

`buy_market()` எப்போது பயன்படுத்துவது:

- விலை உயரும் என எதிர்பார்க்கும்போது
- Position உடனே execute ஆக வேண்டும்போது
- Stop Loss அல்லது Take Profit தேவையில்லாதபோது (எளிய entry)
- அடிப்படை trading strategies உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- Entry-இலேயே SL/TP தேவைப்பட்டால் `buy_market_with_sltp()` பயன்படுத்தவும்
- குறிப்பிட்ட விலையில் entry வேண்டுமென்றால் `buy_limit()` அல்லது `buy_stop()` பயன்படுத்தவும்
- சந்தை மூடியிருந்தால் அல்லது liquidity குறைவாக இருந்தால்
- விலை மிக வேகமாக மாறினால் pending orders-ஐப் பரிசீலிக்கவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை BUY position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # இயல்புநிலை அளவில் வாங்கும் நிலையைத் திறக்கவும் (0.01 lot).
    ticket = await sugar.buy_market()
    print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket}")

# வெளியீடு:
# வர்த்தக நிலை திறக்கப்பட்டது: #123456789
```

### எடுத்துக்காட்டு 2: தனிப்பயன் parameters உடன் BUY

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD-இல் 0.1 lot அளவில் வாங்கும் நிலையைத் திறக்கவும்.
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD வாங்கும் நிலை திறக்கப்பட்டது: #{ticket}")
```

### எடுத்துக்காட்டு 3: Error கையாளுதல்

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"வர்த்தகம் நிறைவேறியது. Ticket எண்: {ticket}")

        # வர்த்தகத்திற்குப் பிறகு கணக்கின் தற்போதைய இருப்பைப் பெறுங்கள்.
        balance = await sugar.get_balance()
        print(f"புதிய கணக்கு இருப்பு: ${balance}")

    except RuntimeError as e:
        print(f"ஆர்டரை அனுப்ப முடியவில்லை: {e}")
        # தோல்வியைக் கையாளவும் (எ.கா. போதிய margin இல்லை, சந்தை மூடப்பட்டுள்ளது)
```

---

## பொதுவான தவறுகள்

**தவறு 1: Symbol குறிப்பிடப்படவில்லை**
```python
# தவறு: இயல்புநிலைக் குறியீடு அமைக்கப்படவில்லை.
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError எழுப்பும்
```

**தீர்வு:** Default அமைக்கவும் அல்லது symbol-ஐ நேரடியாக வழங்கவும்
```python
# வழி 1: இயல்புநிலைக் குறியீட்டை அமைக்கவும்.
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# வழி 2: வர்த்தகக் குறியீட்டை நேரடியாகக் கொடுங்கள்.
ticket = await sugar.buy_market(symbol="EURUSD")
```

**தவறு 2: போதிய margin இல்லை**
```python
# தவறு: கிடைக்கும் மார்ஜினைவிட அதிகம் தேவைப்படும் நிலையைத் திறக்க முயல்கிறது.
try:
    ticket = await sugar.buy_market(volume=10.0)  # மிக அதிகம்
except RuntimeError as e:
    print(e)  # ஆர்டர் நிராகரிக்கப்பட்டது. மார்ஜின் போதவில்லை (10019).
```

**தீர்வு:** Trading-க்கு முன் free margin-ஐச் சரிபார்க்கவும்
```python
free_margin = await sugar.get_free_margin()
# கிடைக்கும் மார்ஜினுக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிடுங்கள்.
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**தவறு 3: சந்தை மூடப்பட்டுள்ளது**
```python
# தவறு: வார இறுதியிலோ விடுமுறை நாளிலோ வர்த்தகம் செய்ய முயல்கிறது.
try:
    ticket = await sugar.buy_market()  # சந்தை மூடப்பட்டுள்ளது
except RuntimeError as e:
    print(e)  # ஆர்டர் நிராகரிக்கப்பட்டது. சந்தை மூடப்பட்டுள்ளது (10018).
```

**தீர்வு:** சந்தை நேரத்தைச் சரிபார்க்கவும் அல்லது நிலையைச் சரியாகக் கையாளவும்
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("சந்தை மூடப்பட்டுள்ளது; பின்னர் மீண்டும் முயலும்")
    else:
        raise
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: பிற்கால செயல்களுக்காக ticket-ஐச் சேமிக்கவும்**
```python
# வர்த்தக நிலையைத் திறந்து அதன் ticket எண்ணைச் சேமியுங்கள்.
ticket = await sugar.buy_market(volume=0.1)

# பின்னர் இந்த வர்த்தக நிலையை மட்டும் மூடுங்கள்.
await sugar.close_position(ticket)
```

**குறிப்பு 2: Trades-ஐக் குழுவாக்க magic numbers பயன்படுத்தவும்**
```python
# Strategy 1 trades-க்கு magic 1000 பயன்படுத்தப்படுகிறது
ticket1 = await sugar.buy_market(magic=1000)

# Strategy 2 trades-க்கு magic 2000 பயன்படுத்தப்படுகிறது
ticket2 = await sugar.buy_market(magic=2000)

# Magic number மூலம் வடிகட்டி strategy 1 trades-ஐ மட்டும் மூடவும்
```

**குறிப்பு 3: திறக்கும் முன் விலையைச் சரிபார்க்கவும்**
```python
# வர்த்தகத்தைத் திறப்பதற்கான விலை பொருந்துகிறதா என்று சரிபாருங்கள்.
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# விலை இடைவெளி ஏற்றதாக இருந்தால் மட்டும் வர்த்தகம் செய்யுங்கள்.
if spread < 0.0005:  # EURUSD-க்கு 5 pips
    ticket = await sugar.buy_market()
else:
    print(f"விலை இடைவெளி மிக அதிகம்: {spread}")
```

---

## 📚 மேலும் படிக்க

- [sell_market](sell_market.md) - Market விலையில் SELL position திறக்கவும்
- [buy_limit](buy_limit.md) - BUY LIMIT pending order வைக்கவும்
- [buy_stop](buy_stop.md) - BUY STOP pending order வைக்கவும்
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP உடன் BUY திறக்கவும்
- [close_position](../6.%20Position_Management/close_position.md) - Ticket மூலம் position மூடவும்
