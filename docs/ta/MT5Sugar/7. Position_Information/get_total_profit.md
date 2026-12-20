# மொத்த floating profit பெறுதல் (`get_total_profit`)

> திறந்துள்ள அனைத்து வர்த்தக நிலைகளின் மொத்த லாபம் அல்லது இழப்பை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_total_profit()`
* **திருப்பும் மதிப்பு:** திறந்த நிலைகளின் மொத்த நிகர லாபம் அல்லது இழப்பு (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_total_profit(self) -> float
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

None

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `float` | கணக்கின் நாணயத்தில் திறந்த நிலைகளின் நிகர முடிவு. நேர்மறை மதிப்பு லாபத்தையும் எதிர்மறை மதிப்பு இழப்பையும் குறிக்கும். |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- எல்லா திறந்த positions-இன் profit/loss-ஐக் கூட்டுகிறது
- இன்னும் உறுதியாகாத மொத்த P&L-ஐத் திருப்புகிறது
- Positions இல்லையெனில் 0.0 திருப்பும்
- கணக்கின் நாணயத்தில் கணக்கிடப்படும் (எ.கா., USD அல்லது EUR).

**முக்கிய அம்சங்கள்:**

- எல்லா திறந்த positions-உம் இதில் அடங்கும்
- நேர்மறை = மொத்த profit
- எதிர்மறை = மொத்த loss
- Positions இல்லையெனில் 0.0 திருப்பும்; None அல்ல
- Floating (இன்னும் உறுதியாகாத) P&L மட்டும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_total_profit()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` அழைக்கிறது
2. Sugar, position_infos பட்டியலை ஒவ்வொன்றாகப் பார்க்கிறது
3. ஒவ்வொரு position-இன் pos.profit-ஐயும் கூட்டுகிறது
4. மொத்தத்தைத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## எப்போது பயன்படுத்துவது?

**`get_total_profit()` எப்போது பயன்படுத்துவது:**

- Account-இன் மொத்த செயல்திறனைக் கண்காணிக்கும்போது
- இடர் மேலாண்மை-க்கு (loss அதிகமானால் அனைத்தையும் மூடுதல்)
- தினசரி profit/loss கண்காணிப்புக்கு
- Account முழுவதற்குமான P&L வரம்புகளுக்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- குறிப்பிட்ட symbol-இன் profit-க்கு `get_profit_by_symbol()` பயன்படுத்தவும்
- மூடப்பட்ட trades-இன் profit-க்கு history methods பயன்படுத்தவும்
- திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பைப் பெற `get_floating_profit()` பயன்படுத்துங்கள்.

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை P&L சரிபார்ப்பு

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # மொத்த profit-ஐப் பெறவும்
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"மொத்த லாபம்: ${total:.2f}")
    elif total < 0:
        print(f"மொத்த இழப்பு: ${abs(total):.2f}")
    else:
        print("நிகர முடிவு பூஜ்யம் அல்லது திறந்த நிலைகள் இல்லை")
```

### எடுத்துக்காட்டு 2: எல்லா positions-க்கும் Stop Loss

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # இழப்பு $100-ஐத் தாண்டினால் எல்லா நிலைகளையும் மூடுங்கள்.

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"தற்போதைய P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"இழப்பு வரம்பை எட்டிவிட்டது (${total_profit:.2f}). எல்லா நிலைகளையும் மூட முயல்கிறது.")
            closed = await sugar.close_all_positions()
            print(f"{closed} வர்த்தக நிலைகள் மூடப்பட்டன")
            break

        await asyncio.sleep(5)
```

### எடுத்துக்காட்டு 3: Profit இலக்கு

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # பல positions திறக்கவும்
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"மொத்த லாபம் ${target_profit} ஆகும் வரை கண்காணிக்கிறது...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"இலக்கு எட்டப்பட்டது: ${total:.2f}")

            # அனைத்தையும் மூடி profit-ஐ உறுதிசெய்யவும்
            await sugar.close_all_positions()
            break

        print(f"தற்போது: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## பொதுவான தவறுகள்

**தவறு 1: floating_profit property உடன் குழப்புதல்**
```python
# இரண்டும் ஒரே வேலையைச் செய்யும்; syntax மட்டும் வேறு
total1 = await sugar.get_total_profit()      # செயல்முறை அழைப்பு
total2 = await sugar.get_floating_profit()   # கணக்குப் பண்புகள் பிரிவிலுள்ள மற்றொரு செயல்முறை.

# Account_Properties குழுவில் உள்ள get_floating_profit()-ஐப் பயன்படுத்தவும்
```

**தவறு 2: 0-க்குப் பதிலாக None எதிர்பார்த்தல்**
```python
# Positions இல்லையெனில் None அல்ல, 0.0 திருப்பும்
profit = await sugar.get_total_profit()

if profit:  # 0.0 என்பது falsy மதிப்பு என்றாலும் செல்லுபடியாகும்
    print("நிகர லாபம் அல்லது இழப்பு உள்ளது")
```

**தீர்வு:** நேரடியாக ஒப்பிடவும்
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("நிகர முடிவு பூஜ்யம் அல்லது திறந்த நிலைகள் இல்லை")
```

**தவறு 3: மூடப்பட்ட trades-இன் profit-க்கு இதைப் பயன்படுத்துதல்**
```python
# தவறு: get_total_profit() திறந்த positions-ஐ மட்டும் காட்டும்
# மூடப்பட்ட positions-இன் profit இதில் சேராது
profit = await sugar.get_total_profit()
# இது floating (இன்னும் உறுதியாகாத) profit மட்டும்
```

**தீர்வு:** மூடப்பட்ட trades-இன் profit-க்கு history methods பயன்படுத்தவும்
```python
# Floating profit (திறந்த positions)
floating = await sugar.get_total_profit()

# Realized profit (இன்று மூடப்பட்டவை)
# realized = await sugar.get_profit_today()

print(f"திறந்த நிலைகளின் நிகர முடிவு: ${floating:.2f}")
# print(f"மூடிய நிலைகளின் நிகர முடிவு: ${realized:.2f}")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Profit சதவீதத்தைக் கணக்கிடவும்**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"திறந்த நிலைகளின் நிகர முடிவு: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**குறிப்பு 2: பயன்படுத்திய margin உடன் ஒப்பிடவும்**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"மார்ஜினுடன் ஒப்பிட்ட வருமானம்: {return_on_margin:+.2f}%")
```

**குறிப்பு 3: Profit மாற்றங்களைப் பதிவு செய்யவும்**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # மாற்றம் $1 அல்லது அதற்கு மேல் இருந்தால் பதிவு செய்யுங்கள்.
            print(f"நிகர முடிவு மாறியது: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 மேலும் படிக்க

- [get_profit_by_symbol](get_profit_by_symbol.md) - குறிப்பிட்ட symbol-இன் profit
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit போன்றதே
- [get_open_positions](get_open_positions.md) - எல்லா positions-ஐயும் பெறவும்
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - அனைத்தையும் மூடவும்
