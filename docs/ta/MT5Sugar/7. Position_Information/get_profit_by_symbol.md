# Symbol வாரியாக profit பெறுதல் (`get_profit_by_symbol`)

> கொடுத்த குறியீட்டில் திறந்துள்ள நிலைகளின் மொத்த லாபம் அல்லது இழப்பை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_profit_by_symbol(symbol)`
* **திருப்பும் மதிப்பு:** கொடுத்த குறியீட்டின் திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `float` | கணக்கின் நாணயத்தில், கொடுத்த குறியீட்டுக்கான திறந்த நிலைகளின் நிகர முடிவு. நேர்மறை மதிப்பு லாபத்தையும் எதிர்மறை மதிப்பு இழப்பையும் குறிக்கும். |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- குறிப்பிட்ட symbol-இன் எல்லா positions-க்கும் profit/loss-ஐக் கூட்டுகிறது
- அந்த symbol-இன் இன்னும் உறுதியாகாத மொத்த P&L-ஐத் திருப்புகிறது
- Symbol-க்கான positions இல்லையெனில் 0.0 திருப்பும்
- Account currency-இல் கணக்கிடப்படும்

**முக்கிய அம்சங்கள்:**

- Symbol பொருத்தத்தில் பெரிய, சிறிய எழுத்து வேறுபாடு கவனிக்கப்படும்
- BUY, SELL positions இரண்டும் இதில் அடங்கும்
- பொருந்தும் positions இல்லையெனில் 0.0 திருப்பும்
- Floating (இன்னும் உறுதியாகாத) P&L மட்டும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_profit_by_symbol()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` அழைக்கிறது
2. Sugar, position_infos-ஐ symbol மூலம் வடிகட்டுகிறது
3. பொருந்தும் positions-இன் pos.profit-ஐக் கூட்டுகிறது
4. மொத்தத்தைத் திருப்புகிறது (பொருத்தம் இல்லையெனில் 0.0)

**தொடர்புடைய கோப்புகள்:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## எப்போது பயன்படுத்துவது?

**`get_profit_by_symbol()` எப்போது பயன்படுத்துவது:**

- Symbol வாரியான செயல்திறனைக் கண்காணிக்கும்போது
- Symbol அடிப்படையில் risk management செய்யும்போது
- Symbols இடையே profitability-ஐ ஒப்பிடும்போது
- Symbol அடிப்படையிலான strategies-க்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- எல்லா symbols-இன் மொத்த profit-க்கு `get_total_profit()` பயன்படுத்தவும்
- குறிப்பிட்ட position-இன் profit-க்கு position.profit பயன்படுத்தவும்
- மூடப்பட்ட trades-இன் profit-க்கு history methods பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை symbol P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD profit-ஐப் பெறவும்
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD லாபம்: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD இழப்பு: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD-இன் நிகர முடிவு பூஜ்யம் அல்லது திறந்த நிலைகள் இல்லை")
```

### எடுத்துக்காட்டு 2: Symbols-இன் செயல்திறனை ஒப்பிடுதல்

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("குறியீடு வாரியான செயல்திறன்:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "லாபம்" if profit > 0 else "லாபம் இல்லை"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: திறந்த நிலைகள் இல்லை")
```

### எடுத்துக்காட்டு 3: Symbol வாரியான Stop Loss

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Loss $50-ஐ மீறினால் EURUSD positions-ஐ மூடவும்

    # திறந்த EURUSD positions
    await sugar.buy_market(symbol, volume=0.1)

    print(f"இழப்பு வரம்பைச் சரிபார்க்க {symbol} கண்காணிக்கப்படுகிறது ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"இழப்பு வரம்பை எட்டிவிட்டது. {symbol}-இன் திறந்த நிலைகளை மூட முயல்கிறது.")

            # Symbol-இன் எல்லா positions-ஐயும் மூடவும்
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol}-இன் {closed} நிலைகள் மூடப்பட்டன")
            break

        await asyncio.sleep(5)
```

---

## பொதுவான தவறுகள்

**தவறு 1: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு**
```python
# தவறு: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு முக்கியம்
profit = await sugar.get_profit_by_symbol("eurusd")
# "EURUSD" positions இல்லையெனில் 0.0 திருப்பும்
```

**தீர்வு:** symbol பெயர்களைப் பெரிய எழுத்துகளில் வழங்கவும்
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**தவறு 2: 0-க்குப் பதிலாக None எதிர்பார்த்தல்**
```python
# Positions இல்லையெனில் None அல்ல, 0.0 திருப்பும்
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 என்பது falsy மதிப்பு
    print("நிகர லாபம் அல்லது இழப்பு உள்ளது")
```

**தீர்வு:** நேரடியாக ஒப்பிடவும்
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD நிகர லாபம் அல்லது இழப்பு: ${profit:.2f}")
else:
    print("EURUSD-இன் நிகர லாபம் அல்லது இழப்பு பூஜ்யம்")
```

**தவறு 3: Positions உள்ளனவா எனச் சரிபார்க்காமல் விடுதல்**
```python
# Positions இல்லாத symbol-க்கு profit பெறுதல்
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 திருப்புவதால் இவற்றை வேறுபடுத்த முடியாது:
# 1. Positions இல்லை
# 2. Positions breakeven-இல் உள்ளன
```

**தீர்வு:** முதலில் position எண்ணிக்கையைச் சரிபார்க்கவும்
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD-இன் {count} திறந்த நிலைகள்: ${profit:.2f}")
else:
    print("XAUUSD-இல் திறந்த நிலைகள் இல்லை")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: சிறந்த மற்றும் மோசமான செயல்திறன் கொண்ட symbol-ஐக் கண்டறியவும்**
```python
# Trade செய்யப்பட்ட எல்லா symbols-ஐயும் பெறவும்
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# சிறந்த செயல்திறன் கொண்ட symbol-ஐக் கண்டறியவும்
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"சிறந்தது: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"மோசமானது: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**குறிப்பு 2: P&L உடன் symbol exposure-ஐப் பார்க்கவும்**
```python
async def symbol_exposure(sugar, symbol):
    """Symbol exposure பற்றிய முழுத் தகவலைப் பெறுகிறது."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# பயன்பாடு
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} நிலைகள், "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**குறிப்பு 3: Loss இருந்தால் அந்த symbol-இன் positions-ஐ மூடவும்**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Loss வரம்பை மீறிய symbols-இன் positions-ஐ மூடுகிறது."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol}-இன் {closed} நிலைகள் மூடப்பட்டன (மூடுவதற்கு முந்தைய இழப்பு: ${profit:.2f})")
```

---

## 📚 மேலும் படிக்க

- [get_total_profit](get_total_profit.md) - எல்லா symbols-இன் மொத்த profit
- [get_positions_by_symbol](get_positions_by_symbol.md) - Symbol-இன் positions-ஐப் பெறவும்
- [count_open_positions](count_open_positions.md) - Symbol வாரியாக எண்ணவும்
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Symbol-இன் positions அனைத்தையும் மூடவும்
