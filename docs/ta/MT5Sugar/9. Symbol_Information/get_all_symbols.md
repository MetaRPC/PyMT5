# எல்லா symbols-ஐயும் பெறுதல் (`get_all_symbols`)

> கிடைக்கும் அனைத்து வர்த்தகக் குறியீடுகளையும் பட்டியலாக வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_all_symbols()`
* **திருப்பும் மதிப்பு:** வர்த்தகக் குறியீடுகளின் பெயர்ப் பட்டியல் (`list[str]`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

Parameters தேவையில்லை.

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `List[str]` | கிடைக்கும் அனைத்து வர்த்தகக் குறியீடுகளின் பெயர்ப் பட்டியல் (எ.கா. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Broker-இல் கிடைக்கும் எல்லா symbols-இன் முழுப் பட்டியலைப் பெறுகிறது
- Pagination மூலம் தொகுதிகளாகத் திறம்படப் பெறுகிறது
- ஒரு பக்கத்திற்கு 100 symbols திருப்புகிறது
- தனித்தனி symbol queries-ஐ விடத் திறமையானது

**முக்கிய அம்சங்கள்:**

- Pagination-ஐத் தானாகக் கையாளுகிறது
- காணப்படுபவை மட்டும் அல்லாமல் எல்லா symbols-ஐயும் திருப்புகிறது
- ஒவ்வொரு request-க்கும் 100 symbols பெறுகிறது
- நூற்றுக்கணக்கான symbols-ஐத் திருப்பலாம்
- Symbol பெயர்களை மட்டும் திருப்புகிறது; முழுத் தகவலை அல்ல

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ அழைக்கிறது
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ அழைக்கிறது
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**அழைப்பு வரிசை:**

1. Sugar முதல் பக்கத்திலிருந்து தொடங்கி, ஒரு பக்கத்துக்கு 100 குறியீடுகள் வீதம் பட்டியலைப் பெறுகிறது (`page=1`, `size=100`).
2. Sugar, filter இல்லாமல் `Service.get_symbol_params_many()` அழைக்கிறது
3. Service, `Account.symbol_params_many()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. ஒவ்வொரு SymbolParams-இலிருந்தும் Sugar பெயரை எடுக்கிறது
6. எல்லா symbols-ஐயும் பெறும் வரை pagination தொடர்கிறது
7. Symbol பெயர்களின் முழுப் பட்டியலைத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## எப்போது பயன்படுத்துவது?

**`get_all_symbols()` எப்போது பயன்படுத்துவது:**

- Symbol தேர்வு UI உருவாக்கும்போது
- வாய்ப்புகளுக்காக எல்லா symbols-ஐயும் ஆராயும்போது
- Symbol பட்டியல்களைச் சரிபார்க்கும்போது
- கிடைக்கும் instruments-ஐக் கண்டறியும்போது
- Symbol autocomplete அம்சங்களுக்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- குறிப்பிட்ட symbols மட்டும் தேவைப்பட்டால் அவற்றை நேரடியாக அமைக்கலாம்
- Forex pairs மட்டும் தேவைப்பட்டால் வடிகட்டிப் பயன்படுத்தவும்
- முழு symbol தகவலுக்கு `get_symbol_info()` பயன்படுத்தவும்
- ஒரு symbol உள்ளதா எனப் பார்க்க `is_symbol_available()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: கிடைக்கும் எல்லா symbols-ஐயும் பட்டியலிடுதல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா symbols-ஐயும் பெறவும்
    symbols = await sugar.get_all_symbols()

    print(f"கிடைக்கும் வர்த்தகக் குறியீடுகள் மொத்தம்: {len(symbols)}")
    print(f"முதல் 10 வர்த்தகக் குறியீடுகள்: {symbols[:10]}")

# வெளியீடு:
# கிடைக்கும் வர்த்தகக் குறியீடுகள் மொத்தம்: 358
# முதல் 10 வர்த்தகக் குறியீடுகள்: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### எடுத்துக்காட்டு 2: Forex pairs மட்டும் கண்டறிதல்

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா symbols-ஐயும் பெறவும்
    all_symbols = await sugar.get_all_symbols()

    # அந்நியச் செலாவணி வர்த்தகத்தில் பொதுவாகப் பயன்படும் நாணயக் குறியீடுகள்.
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # இரு நாணயங்களும் பட்டியலில் உள்ள ஜோடிகளை மட்டும் தேர்ந்தெடுங்கள்.
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"அந்நியச் செலாவணி ஜோடிகள்: {len(forex_pairs)}")
    print(forex_pairs)

# வெளியீடு:
# அந்நியச் செலாவணி ஜோடிகள்: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### எடுத்துக்காட்டு 3: குறிப்பிட்ட symbols-ஐத் தேடுதல்

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா symbols-ஐயும் பெறவும்
    all_symbols = await sugar.get_all_symbols()

    # தங்கத்துக்கான வர்த்தகக் குறியீடுகளைத் தேடுங்கள்.
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"தங்கத்துக்கான குறியீடுகள்: {gold_symbols}")

    # EUR pairs-ஐக் கண்டறியவும்
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR நாணய ஜோடிகள் ({len(eur_pairs)}): {eur_pairs}")

    # கிரிப்டோ நாணயக் குறியீடுகளைத் தேடுங்கள்.
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"கிரிப்டோ நாணயக் குறியீடுகள்: {crypto}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: முடிவுகள் வரிசைப்படுத்தப்பட்டிருக்கும் எனக் கருதுதல்**
```python
# Symbols அகரவரிசையில் இருக்க வேண்டியதில்லை
symbols = await sugar.get_all_symbols()
# பட்டியலின் வரிசை தரகர் வழங்கும் பதிலைப் பொறுத்தது.
```

**தீர்வு:** தேவைப்பட்டால் நீங்களே வரிசைப்படுத்தவும்
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**தவறு 2: முடிவுகளைச் சேமிக்காமல் விடுதல்**
```python
# எல்லா symbols-ஐயும் மீண்டும் மீண்டும் பெறுவது மெதுவானது
for i in range(10):
    symbols = await sugar.get_all_symbols()  # மீண்டும் தரவைப் பெறுவதால் நேரம் எடுக்கும்.
    # Symbols கொண்டு செயல்படவும்
```

**தீர்வு:** பட்டியலைச் சேமிக்கவும்
```python
# ஒருமுறை பெறவும்
symbols_cache = await sugar.get_all_symbols()

# சேமித்த பட்டியலைப் பயன்படுத்தவும்
for i in range(10):
    # symbols_cache பயன்படுத்தவும்
    pass
```

**தவறு 3: எல்லா symbols-ஐயும் trade செய்யலாம் எனக் கருதுதல்**
```python
# எல்லா symbols-க்கும் இப்போது trade செய்ய முடியாமல் இருக்கலாம்
symbols = await sugar.get_all_symbols()

# சில முடக்கப்பட்டோ வரம்புகளுடன் இருக்கலாம்
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # ஆர்டர் நிராகரிக்கப்படலாம்.
```

**தீர்வு:** முதலில் symbol-ஐ trade செய்ய முடியுமா எனச் சரிபார்க்கவும்
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # கிடைக்கிறதா எனச் சரிபார்க்கவும்
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # இப்போது trade செய்யலாம்
        pass
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: TTL உடன் symbols-ஐச் சேமிக்கவும்**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """ஒரு மணி நேர cache உடன் symbols-ஐப் பெறுகிறது."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# பயன்பாடு
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**குறிப்பு 2: வகை வாரியாக symbols-ஐக் குழுவாக்கவும்**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Symbols-ஐ வகைகளாகப் பிரிக்கிறது."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # அந்நியச் செலாவணி ஜோடியாக இருக்கலாம்.
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} வர்த்தகக் குறியீடுகள்")
```

**குறிப்பு 3: Symbol autocomplete உருவாக்கவும்**
```python
async def autocomplete_symbol(prefix: str):
    """Symbol பெயர்களைத் தானாக நிறைவு செய்கிறது."""
    all_symbols = await sugar.get_all_symbols()

    # பொருத்தங்களைக் கண்டறியவும்
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # முதல் 10 பொருத்தங்களைத் திருப்பவும்

# பயன்பாடு
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 மேலும் படிக்க

- [get_symbol_info](get_symbol_info.md) - முழு symbol parameters-ஐப் பெறவும்
- [is_symbol_available](is_symbol_available.md) - Symbol உள்ளதா எனச் சரிபார்க்கவும்
- [get_symbol_digits](get_symbol_digits.md) - Symbol-இன் decimal இடங்களின் எண்ணிக்கையைப் பெறவும்
