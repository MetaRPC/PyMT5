# முழுமையான விலைத் தகவலைப் பெறுதல் (`get_price_info`)

> BID, ASK, அவற்றின் விலை இடைவெளி, விலை பதிவான நேரம் ஆகியவற்றை ஒரே அழைப்பில் வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **திருப்பும் மதிப்பு:** `bid`, `ask`, `spread`, `time`, `symbol` ஆகிய புலங்களைக் கொண்ட `PriceInfo` தரவு வகுப்பு
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | வர்த்தகக் குறியீடு. கொடுக்காவிட்டால் இயல்புநிலைக் குறியீடு பயன்படுத்தப்படும். |

---

## திருப்பப்படும் மதிப்பு

| புலம் | வகை | விளக்கம் |
|-------|------|-------------|
| `symbol` | `str` | வர்த்தகக் குறியீட்டின் பெயர் |
| `bid` | `float` | தற்போதைய BID விலை (விற்பனை விலை) |
| `ask` | `float` | தற்போதைய ASK விலை (வாங்கும் விலை) |
| `spread` | `float` | தற்போதைய விலை இடைவெளி (`ask - bid`) |
| `time` | `datetime` | விலை பதிவான நேரம் |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- MT5 terminal-இலிருந்து முழு tick தரவையும் பெறுகிறது
- Spread-ஐத் தானாகக் கணக்கிடுகிறது
- தரவை `PriceInfo` dataclass-ஆகத் திருப்புகிறது
- Symbol குறிப்பிடப்படாவிட்டால் default symbol பயன்படுத்தப்படும்

**முக்கிய அம்சங்கள்:**

- Symbol குறிப்பிடாமலும் default அமைக்காமலும் இருந்தால் `ValueError` எழுப்பும்
- நிகழ்நேர சந்தைத் தரவைத் திருப்புகிறது
- Spread கணக்கிடப்படுகிறது; terminal spread field-இலிருந்து எடுக்கப்படுவதில்லை

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar symbol-ஐச் சரிபார்க்கிறது (default பயன்படுத்தும் அல்லது error எழுப்பும்)
2. Service, Account layer வழியாக tick-ஐப் பெறுகிறது
3. Account, terminal-க்கு gRPC request அனுப்புகிறது
4. கணக்கிட்ட spread உடன் முடிவை Sugar `PriceInfo` dataclass-இல் அமைக்கிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## எப்போது பயன்படுத்துவது?

**`get_price_info()` எப்போது பயன்படுத்துவது:**

- timestamp உடன் முழு விலை snapshot தேவைப்படும்போது
- விலை கண்காணிப்பு அமைப்பை உருவாக்கும்போது
- சரியான நேரத்துடன் விலைத் தரவைப் பதிவு செய்ய வேண்டும்போது
- தனித்தனி calls-க்குப் பதிலாக ஒரே கட்டமைக்கப்பட்ட தரவு வேண்டும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- BID அல்லது ASK மட்டும் தேவைப்பட்டால் `get_bid()` அல்லது `get_ask()` பயன்படுத்தவும்
- Spread மட்டும் தேவைப்பட்டால் `get_spread()` பயன்படுத்தவும்
- தொடர்ந்து விலை மாற்றங்களைப் பெற `MT5Service.stream_ticks()` அல்லது `MT5Account.on_symbol_tick()` பயன்படுத்துங்கள்.

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை விலைத் தகவல்

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # முழு விலைத் தகவலைப் பெறுதல்
    price = await sugar.get_price_info()

    print(f"வர்த்தகக் குறியீடு: {price.symbol}")
    print(f"விற்பனை விலை (BID): {price.bid}")
    print(f"வாங்கும் விலை (ASK): {price.ask}")
    print(f"விலை இடைவெளி: {price.spread}")
    print(f"நேரம்: {price.time}")

    await sugar.disconnect()

# வெளியீடு:
# வர்த்தகக் குறியீடு: EURUSD
# விற்பனை விலை (BID): 1.08432
# வாங்கும் விலை (ASK): 1.08445
# விலை இடைவெளி: 0.00013
# நேரம்: 2026-02-03 14:23:15
```

### எடுத்துக்காட்டு 2: குறிப்பிட்ட symbol-இன் விலை

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # பல வர்த்தகக் குறியீடுகளின் விலைகளைப் பெறுதல்
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD விலை இடைவெளி: {eurusd.spread:.5f}")
    print(f"GBPUSD விலை இடைவெளி: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### எடுத்துக்காட்டு 3: விலைப் பதிவேடு

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 5 விநாடிகளுக்கு ஒருமுறை விலைகளைப் பதிவு செய்யவும்
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"விற்பனை விலை (BID): {price.bid} | "
            f"வாங்கும் விலை (ASK): {price.ask} | "
            f"விலை இடைவெளி: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## பொதுவான தவறுகள்

**தவறு 1: Default symbol அமைக்கப்படவில்லை**
```python
# தவறு: வர்த்தகக் குறியீட்டைக் கொடுக்கவில்லை.
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**தீர்வு:** Symbol-ஐக் குறிப்பிடவும் அல்லது default அமைக்கவும்
```python
# வழி 1: இயல்புநிலைக் குறியீட்டை அமைக்கவும்.
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# வழி 2: வர்த்தகக் குறியீட்டை நேரடியாகக் கொடுக்கவும்.
price = await sugar.get_price_info("EURUSD")
```

**தவறு 2: பழைய விலைத் தரவைப் பயன்படுத்துதல்**
```python
# இது ஒரு நேரத்தின் விலை; தானாகப் புதுப்பிக்கப்படாது
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60 வினாடிகளுக்கு முன்பிருந்த விலையைக் காட்டும்
```

**தீர்வு:** பயன்படுத்தும் முன் புதிய தரவைப் பெறவும்
```python
# தேவைப்படும்போது புதிய விலைத் தரவைப் பெறவும்
price = await sugar.get_price_info()
print(price.bid)  # தற்போதைய விலை
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: தரவை எளிதாக அணுகும் வகையில் பெறுதல்**

```python
price = await sugar.get_price_info()

# எல்லாப் புலங்களையும் நேரடியாகப் பயன்படுத்தலாம்.
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**குறிப்பு 2: விலையைச் சரிபார்க்கப் பயன்படுத்துதல்**

```python
price = await sugar.get_price_info()

# Spread அதிகமாக உள்ளதா எனச் சரிபார்க்கவும்
if price.spread > 0.0005:  # EURUSD-க்கு 5 pips
    print(f"எச்சரிக்கை: விலை இடைவெளி அதிகமாக உள்ளது ({price.spread})")
```

**குறிப்பு 3: Symbol தகவலுடன் பயன்படுத்துதல்**

```python
# விலையைப் பெற்று account currency-இல் கணக்கிடவும்
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# சரியான வடிவத்திற்கு symbol digits-ஐப் பயன்படுத்தவும்
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 மேலும் படிக்க

- [get_bid](get_bid.md) - BID விலையை மட்டும் பெறுதல்
- [get_ask](get_ask.md) - ASK விலையை மட்டும் பெறுதல்
- [get_spread](get_spread.md) - Spread-ஐ மட்டும் பெறுதல்
- [wait_for_price](wait_for_price.md) - Timeout உடன் விலை புதுப்பிப்புக்காகக் காத்திருத்தல்
