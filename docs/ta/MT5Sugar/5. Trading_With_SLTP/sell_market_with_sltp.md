# SL/TP உடன் SELL position திறத்தல் (`sell_market_with_sltp`)

> சந்தை விலையில் விற்று, Stop Loss, Take Profit ஆகியவற்றையும் ஒரே அழைப்பில் அமைக்கிறது.

**API தகவல்:**

* **முறை:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **திருப்பும் மதிப்பு:** வர்த்தக நிலையின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | இல்லை | `0.01` | வர்த்தக நிலையின் அளவு (lot அலகில்) |
| `sl` | `Optional[float]` | இல்லை | `None` | Stop Loss-க்கான நேரடி விலை |
| `tp` | `Optional[float]` | இல்லை | `None` | Take Profit-க்கான நேரடி விலை |
| `sl_pips` | `Optional[float]` | இல்லை | `None` | ஆர்டர் அனுப்பும் முன் பெறப்பட்ட BID விலையிலிருந்து Stop Loss தொலைவு (pip அலகில்). இந்தத் தொலைவைக் கொடுத்தால், `sl` கொடுத்திருந்தாலும் தொலைவிலிருந்து கணக்கிட்ட விலையே பயன்படுத்தப்படும். |
| `tp_pips` | `Optional[float]` | இல்லை | `None` | ஆர்டர் அனுப்பும் முன் பெறப்பட்ட BID விலையிலிருந்து Take Profit தொலைவு (pip அலகில்). இந்தத் தொலைவைக் கொடுத்தால், `tp` கொடுத்திருந்தாலும் தொலைவிலிருந்து கணக்கிட்ட விலையே பயன்படுத்தப்படும். |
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

- தற்போதைய BID விலையில் SELL position திறக்கிறது
- Stop Loss மற்றும் Take Profit தானாக அமைக்கிறது
- Absolute விலைகளையும் pips அளவுகளையும் ஏற்கிறது
- Symbol-இன் point மதிப்பைக் கொண்டு pips-இலிருந்து SL/TP கணக்கிடுகிறது

**முக்கிய அம்சங்கள்:**

- SELL: entry-க்கு மேலே SL, கீழே TP
- Absolute விலைகள் (sl, tp) அல்லது pips (sl_pips, tp_pips) பயன்படுத்தலாம்
 - Pips கணக்கீடு: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Pips பயன்படுத்தினால் symbol தகவலைப் பெறுகிறது
- இயல்புநிலை slippage: 10 points

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, தற்போதைய tick-ஐப் பெறுகிறது (BID விலை)
2. sl_pips அல்லது tp_pips கொடுக்கப்பட்டால் point மதிப்புக்காக symbol தகவலைப் பெறுகிறது
3. SL/TP விலைகளைக் கணக்கிடுகிறது: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. OrderSendRequest-ஐ உருவாக்குகிறது: stop_loss and take_profit fields
5. Service → Account → gRPC வழியாக order அனுப்புகிறது
6. வெற்றியடைந்தால் ticket எண்ணைத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

**`sell_market_with_sltp()` எப்போது பயன்படுத்துவது:**

- Entry முதலே risk management தேவைப்பட்டால் (SL/TP அவசியம்)
- SL/TP-ஐ pips-இல் அமைக்க விரும்பினால் (விலைகளைக் கணக்கிடுவதைவிட எளிது)
- நிலையான risk/reward கொண்ட automated strategies பயன்படுத்தும்போது
- வரையறுக்கப்பட்ட risk உடன் விலை இறங்கும் என எதிர்பார்க்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SL/TP பின்னர் சேர்க்க விரும்பினால் முதலில் `sell_market()`, பின்னர் `modify_position_sltp()` பயன்படுத்தவும்
- சிக்கலான order modification logic தேவைப்பட்டால்
- தொடக்கத்தில் SL/TP தேவையில்லை என்றால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Pips பயன்படுத்துதல் (பரிந்துரை)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL மற்றும் 100 pips TP உடன் SELL திறக்கவும்
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Entry-க்கு மேலே 50 pips-இல் Stop Loss
        tp_pips=100,  # Entry-க்குக் கீழே 100 pips-இல் Take Profit
        comment="1:2 risk/reward"
    )

    print(f"விற்கும் நிலை திறக்கப்பட்டது: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (இழப்பு–லாப விகிதம் 1:2)")

# வெளியீடு:
# விற்கும் நிலை திறக்கப்பட்டது: #123456796
# SL: 50 pip, TP: 100 pip (இழப்பு–லாப விகிதம் 1:2)
```

### எடுத்துக்காட்டு 2: Absolute விலைகளைப் பயன்படுத்துதல்

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய விலையைப் பெறவும்
    bid = await sugar.get_bid()  # 1.0850

    # குறிப்பிட்ட SL/TP விலைகளுடன் SELL திறக்கவும்
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss விலை: 1.0900 (entry-க்கு மேலே)
        tp=1.0750,  # Take Profit விலை: 1.0750 (entry-க்குக் கீழே)
        comment="Resistance/Support levels"
    )

    print(f"SELL விலை: {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### எடுத்துக்காட்டு 3: Downtrend strategy

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # விலை இறங்கும் போக்கில் உள்ளதா என்று எளிய முறையில் சரிபாருங்கள்.
    bid = await sugar.get_bid()

    # இறங்கும் போக்கு தொடரும் எனக் கருதி விற்கும் நிலையைத் திறக்கவும்.
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # குறைந்த stop தூரம்
        tp_pips=120,  # மூன்று மடங்கு reward
        comment="Downtrend continuation"
    )

    print(f"விற்கும் நிலை: #{ticket}")
    print(f"இழப்பு–லாப விகிதம்: 1:3")

    # வர்த்தக நிலையைத் தொடர்ந்து கண்காணியுங்கள்.
    floating_profit = await sugar.get_floating_profit()
    print(f"தற்போதைய நிகர லாபம் அல்லது இழப்பு: ${floating_profit:.2f}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: SELL-க்கு SL/TP திசை தவறாக உள்ளது**
```python
# தவறு: விற்கும் நிலைக்கு SL மேலேயும் TP கீழேயும் இருக்க வேண்டும்.
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # தவறு: SL entry-க்குக் கீழே உள்ளது
    tp=1.0900   # தவறு: TP entry-க்கு மேலே உள்ளது
)
# Order தோல்வியடையலாம் அல்லது உடனே செயல்படலாம்
```

**தீர்வு:** SELL-க்கு entry விலைக்கு மேலே SL, கீழே TP அமைக்கவும்
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # சரியானது: SL entry-க்கு மேலே (50 pips)
    tp=1.0750   # சரியானது: TP entry-க்குக் கீழே (100 pips)
)
```

**தவறு 2: BUY மற்றும் SELL SL/TP logic-ஐக் குழப்புதல்**
```python
# BUY: SL கீழே, TP மேலே
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips entry-க்குக் கீழே
    tp_pips=100  # 100 pips entry-க்கு மேலே
)

# SELL: SL மேலே, TP கீழே (எதிர்த் திசை!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips entry-க்கு மேலே
    tp_pips=100  # 100 pips entry-க்குக் கீழே
)
```

**தவறு 3: பல trades-க்கு ஒரே absolute விலைகளைப் பயன்படுத்துதல்**
```python
# தவறு: சந்தை விலை மாறியதால் பழைய SL/TP விலைகள் செல்லாது
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# ஒரு மணி நேரம் கழித்து விலை: 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # இன்னும் செல்லுபடியாகும்; ஆனால் மிகத் தொலைவில் உள்ளது (100 pips!)
    tp=1.0750   # ஏற்கெனவே எட்டப்பட்டது! Order தோல்வியடையும்
)
```

**தீர்வு:** ஒரே முறையில் தூரத்தைக் குறிப்பிட pips பயன்படுத்தவும்
```python
# தற்போதைய விலை எதுவாக இருந்தாலும் செயல்படும்
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# பின்னரும் சரியாகச் செயல்படும்
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Entry மேம்படும்போது SELL அளவைப் பின்தொடர்தல்**
```python
# விலை இறங்கினால் சிறந்த entry-க்காகக் காத்திருக்கவும்
initial_bid = await sugar.get_bid()  # 1.0850

# 60 விநாடிகள் காத்திருக்கவும்
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# சிறந்த entry (விலை இறங்கியது)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**குறிப்பு 2: Resistance levels உடன் பயன்படுத்தவும்
```python
# Resistance-இல் விற்று SL-ஐ அதற்கு மேலே அமைக்கவும்
resistance = 1.0900
bid = await sugar.get_bid()

# Resistance அருகில் இருந்தால் மட்டுமே trade செய்யவும்
if abs(bid - resistance) < 0.0010:  # 10 pips-க்குள்
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # Resistance-க்கு மேலே 10 pips-இல் SL
        tp=resistance - 0.0100,  # TP 100 pips கீழே
        comment="Sell at resistance"
    )
```

**குறிப்பு 3: பல positions மூலம் படிப்படியாகச் சேர்க்கவும்
```python
# வெவ்வேறு TP விலைகளுடன் பல விற்கும் நிலைகளைத் திறக்கவும்.
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"படிப்படியாக {len(tickets)} வர்த்தக நிலைகள் திறக்கப்பட்டன")
```

---

## 📚 மேலும் படிக்க

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP உடன் BUY திறக்கவும்
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP உடன் SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SL/TP இல்லாமல் SELL திறக்கவும்
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Position திறந்த பின் SL/TP மாற்றவும்
