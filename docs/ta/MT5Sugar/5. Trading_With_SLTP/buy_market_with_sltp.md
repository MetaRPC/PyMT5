# SL/TP உடன் BUY position திறத்தல் (`buy_market_with_sltp`)

> சந்தை விலையில் வாங்கி, Stop Loss, Take Profit ஆகியவற்றையும் ஒரே அழைப்பில் அமைக்கிறது.

**API தகவல்:**

* **முறை:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **திருப்பும் மதிப்பு:** வர்த்தக நிலையின் ticket எண் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def buy_market_with_sltp(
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
| `sl_pips` | `Optional[float]` | இல்லை | `None` | ஆர்டர் அனுப்பும் முன் பெறப்பட்ட ASK விலையிலிருந்து Stop Loss தொலைவு (pip அலகில்). இந்தத் தொலைவைக் கொடுத்தால், `sl` கொடுத்திருந்தாலும் தொலைவிலிருந்து கணக்கிட்ட விலையே பயன்படுத்தப்படும். |
| `tp_pips` | `Optional[float]` | இல்லை | `None` | ஆர்டர் அனுப்பும் முன் பெறப்பட்ட ASK விலையிலிருந்து Take Profit தொலைவு (pip அலகில்). இந்தத் தொலைவைக் கொடுத்தால், `tp` கொடுத்திருந்தாலும் தொலைவிலிருந்து கணக்கிட்ட விலையே பயன்படுத்தப்படும். |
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

- தற்போதைய ASK விலையில் BUY position திறக்கிறது
- Stop Loss மற்றும் Take Profit தானாக அமைக்கிறது
- Absolute விலைகளையும் pips அளவுகளையும் ஏற்கிறது
- Symbol-இன் point மதிப்பைக் கொண்டு pips-இலிருந்து SL/TP கணக்கிடுகிறது

**முக்கிய அம்சங்கள்:**

- BUY: entry-க்குக் கீழே SL, மேலே TP
- Absolute விலைகள் (sl, tp) அல்லது pips (sl_pips, tp_pips) பயன்படுத்தலாம்
 - Pips கணக்கீடு: `price ± (pips × point × 10)`
- Pips பயன்படுத்தினால் symbol தகவலைப் பெறுகிறது
- இயல்புநிலை slippage: 10 points

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar, தற்போதைய tick-ஐப் பெறுகிறது (ASK விலை)
2. sl_pips அல்லது tp_pips கொடுக்கப்பட்டால் point மதிப்புக்காக symbol தகவலைப் பெறுகிறது
3. SL/TP விலைகளைக் கணக்கிடுகிறது: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. OrderSendRequest-ஐ உருவாக்குகிறது: stop_loss and take_profit fields
5. Service → Account → gRPC வழியாக order அனுப்புகிறது
6. வெற்றியடைந்தால் ticket எண்ணைத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## எப்போது பயன்படுத்துவது?

**`buy_market_with_sltp()` எப்போது பயன்படுத்துவது:**

- Entry முதலே risk management தேவைப்பட்டால் (SL/TP அவசியம்)
- SL/TP-ஐ pips-இல் அமைக்க விரும்பினால் (விலைகளைக் கணக்கிடுவதைவிட எளிது)
- நிலையான risk/reward கொண்ட automated strategies பயன்படுத்தும்போது
- பாதுகாப்புடன் position உடனே திறக்க வேண்டும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SL/TP பின்னர் சேர்க்க விரும்பினால் முதலில் `buy_market()`, பின்னர் `modify_position_sltp()` பயன்படுத்தவும்
- சிக்கலான order modification logic தேவைப்பட்டால்
- தொடக்கத்தில் SL/TP தேவையில்லை என்றால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Pips பயன்படுத்துதல் (பரிந்துரை)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL மற்றும் 100 pips TP உடன் BUY திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Entry-க்குக் கீழே 50 pips-இல் Stop Loss
        tp_pips=100,  # Entry-க்கு மேலே 100 pips-இல் Take Profit
        comment="1:2 risk/reward"
    )

    print(f"வாங்கும் நிலை திறக்கப்பட்டது: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (இழப்பு–லாப விகிதம் 1:2)")

# வெளியீடு:
# வாங்கும் நிலை திறக்கப்பட்டது: #123456795
# SL: 50 pip, TP: 100 pip (இழப்பு–லாப விகிதம் 1:2)
```

### எடுத்துக்காட்டு 2: Absolute விலைகளைப் பயன்படுத்துதல்

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # தற்போதைய விலையைப் பெறவும்
    ask = await sugar.get_ask()  # 1.0850

    # குறிப்பிட்ட SL/TP விலைகளுடன் BUY திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss விலை: 1.0800
        tp=1.0950,  # Take Profit விலை: 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY விலை: {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### எடுத்துக்காட்டு 3: Risk Management strategy

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # நிலையான risk: account balance-இன் 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risk

    # 50 pip SL அடிப்படையில் volume-ஐக் கணக்கிடவும்
    # EURUSD-இல் 0.1 lot-க்கு 1 pip = $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # எளிய கணக்கீடு

    # 1:2 risk/reward உடன் திறக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # இருமடங்கு reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"வர்த்தக நிலை: #{ticket}")
    print(f"இழப்பு வரம்பு: ${risk_amount:.2f} (கணக்கு இருப்பு ${balance}-இல் 1%)")
    print(f"வர்த்தக அளவு: {volume:.2f} lot")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Pips மற்றும் விலைகளை ஒன்றாகக் கலத்தல்**
```python
# தவறு: sl/tp உடன் sl_pips/tp_pips இரண்டையும் கலக்க வேண்டாம்
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute விலை
    tp_pips=100     # Pips
)
# இரண்டும் பயன்படுத்தப்படும்; tp_pips, tp-ஐ மேலெழுதும்
```

**தீர்வு:** SL/TP-க்கு absolute விலைகள் அல்லது pips அளவுகள் இரண்டில் ஒன்றை மட்டும் வழங்கவும்
```python
# வழி 1: அனைத்தும் pips-இல்
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# வழி 2: அனைத்தும் absolute விலைகளாக
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**தவறு 2: BUY-க்கு SL/TP திசை தவறாக உள்ளது**
```python
# தவறு: வாங்கும் நிலைக்கு SL கீழேயும் TP மேலேயும் இருக்க வேண்டும்.
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # தவறு: SL entry-க்கு மேலே
    tp=1.0800   # தவறு: TP entry-க்குக் கீழே
)
# Order தோல்வியடையலாம் அல்லது உடனே செயல்படலாம்
```

**தீர்வு:** BUY-க்கு entry விலைக்குக் கீழே SL, மேலே TP அமைக்கவும்
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # சரியானது: SL entry-க்குக் கீழே (50 pips)
    tp=1.0950   # சரியானது: TP entry-க்கு மேலே (100 pips)
)
```

**தவறு 3: SL/TP entry-க்கு மிக அருகில் உள்ளது**
```python
# தவறு: தரகர் கோரும் குறைந்தபட்ச SL/TP தொலைவு பின்பற்றப்படவில்லை.
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # மிக அருகில் (broker குறைந்தபட்சம் 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # SL அல்லது TP விலை செல்லாததால் ஆர்டர் நிராகரிக்கப்பட்டது.
```

**தீர்வு:** Broker-இன் குறைந்தபட்ச stop level-ஐச் சரிபார்க்கவும்
```python
# பொருத்தமான SL/TP தூரங்களைப் பயன்படுத்தவும்
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Broker குறைந்தபட்சத்தைவிட அதிகம்
    tp_pips=40
)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: விரைவாக 1:2 risk/reward விகிதம் அமைத்தல்**
```python
# 1:2 R/R-க்கு TP-ஐ SL-இன் இருமடங்காக அமைக்கவும்
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**குறிப்பு 2: Symbols இடையே ஒரே முறையில் risk அமைக்க pips பயன்படுத்தவும்**
```python
# ஒரே pip அளவுகளைப் பல symbols-க்கும் பயன்படுத்தலாம்
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} வர்த்தக நிலை: #{ticket}")
```

**குறிப்பு 3: உண்மையான risk தொகையைக் கணக்கிடவும்**
```python
# Trading-க்கு முன் dollar மதிப்பில் risk-ஐச் சரிபார்க்கவும்
sl_pips = 50
volume = 0.1

# EURUSD-இல் 0.1 lot-க்கு 1 pip ≈ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"மதிப்பிட்ட இழப்பு: ${risk_dollars} ({volume} lot, {sl_pips} pip Stop Loss)")

if risk_dollars <= 100:  # அதிகபட்ச risk சரிபார்ப்பு
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 மேலும் படிக்க

- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP உடன் SELL திறக்கவும்
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP உடன் BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - SL/TP இல்லாமல் BUY திறக்கவும்
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Position திறந்த பின் SL/TP மாற்றவும்
