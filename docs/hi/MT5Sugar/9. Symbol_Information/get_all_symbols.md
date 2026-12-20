# सभी symbols की सूची लें (`get_all_symbols`)

> **Sugar method:** broker पर उपलब्ध सभी trading symbols की पूरी सूची लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_all_symbols()`
* **रिटर्न:** symbol names (strings) की सूची
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 इनपुट पैरामीटर

कोई पैरामीटर आवश्यक नहीं है।

---

## रिटर्न वैल्यू

| प्रकार | विवरण |
|------|-------------|
| `List[str]` | उपलब्ध सभी symbol names की सूची (जैसे ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- broker पर उपलब्ध सभी symbols की पूरी सूची प्राप्त करता है
- pagination के साथ optimized batch fetching का उपयोग करता है
- हर page में 100 symbols लौटाता है
- हर symbol को अलग-अलग query करने से अधिक efficient है

**मुख्य व्यवहार:**

- pagination अपने-आप संभालता है
- सभी symbols लौटाता है (केवल दिखाई देने वाले नहीं)
- हर request में 100 symbols प्राप्त करता है
- सैकड़ों symbols लौटा सकता है
- केवल symbol names लौटाता है (पूरी जानकारी नहीं)

---

## ⚡ अंदरूनी प्रक्रिया

```
MT5Sugar.get_all_symbols()
    ↓ pagination के साथ loop चलाता है (हर page में 100)
    ↓ call करता है
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ call करता है
MT5Account.symbol_params_many()
    ↓ gRPC protobuf request
MarketInfoService.SymbolParamsMany()
    ↓ MT5 terminal
    ↓ SymbolParams से symbol names निकालता है
```

**कॉल का क्रम:**

1. Sugar pagination loop शुरू करता है (page=1, size=100)
2. Sugar बिना filter के Service.get_symbol_params_many() call करता है
3. Service request को Account.symbol_params_many() तक भेजता है
4. Account terminal को gRPC request भेजता है
5. Sugar हर SymbolParams से name निकालता है
6. सभी symbols मिलने तक pagination जारी रखता है
7. symbol names की पूरी सूची लौटाता है

**संबंधित files:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## कब इस्तेमाल करें

**`get_all_symbols()` का उपयोग करें, जब:**

- symbol चुनने का UI बना रहे हों
- अवसरों के लिए सभी symbols scan करने हों
- symbol lists की जाँच करनी हो
- उपलब्ध instruments पता करने हों
- symbol autocomplete सुविधा बनानी हो

**इन स्थितियों में इसका उपयोग न करें:**

- केवल कुछ तय symbols चाहिए हों (उन्हें code में सीधे लिखें)
- केवल forex pairs चाहिए हों (filter वाला तरीका अपनाएँ)
- symbol की पूरी जानकारी चाहिए हो (`get_symbol_info()` इस्तेमाल करें)
- किसी एक symbol की उपलब्धता जाँचनी हो (`is_symbol_available()` इस्तेमाल करें)

---

## 🔗 उदाहरण

### उदाहरण 1: सभी उपलब्ध symbols की सूची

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

    # सभी symbols लें
    symbols = await sugar.get_all_symbols()

    print(f"कुल उपलब्ध symbols: {len(symbols)}")
    print(f"पहले 10 symbols: {symbols[:10]}")

# Output:
# कुल उपलब्ध symbols: 358
# पहले 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### उदाहरण 2: केवल forex pairs ढूँढ़ें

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

    # सभी symbols लें
    all_symbols = await sugar.get_all_symbols()

    # forex में आम currency codes
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # forex pairs छाँटें (दोनों currencies आम सूची में हों)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"forex pairs की संख्या: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### उदाहरण 3: खास symbols खोजें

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

    # सभी symbols लें
    all_symbols = await sugar.get_all_symbols()

    # gold symbols ढूँढ़ें
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"सोने के symbols: {gold_symbols}")

    # EUR pairs ढूँढ़ें
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR वाले pairs ({len(eur_pairs)}): {eur_pairs}")

    # crypto symbols ढूँढ़ें
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"crypto symbols: {crypto}")
```

---

## आम गलतियाँ

**गलती 1: नतीजों के क्रमबद्ध होने की उम्मीद करना**
```python
# symbols वर्णक्रम में हों, यह ज़रूरी नहीं है
symbols = await sugar.get_all_symbols()
# क्रम broker के response पर निर्भर करता है
```

**समाधान:** ज़रूरत हो तो सूची को खुद sort करें
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**गलती 2: नतीजों को cache न करना**
```python
# सभी symbols को बार-बार प्राप्त करना धीमा है
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # symbols के साथ ज़रूरी काम करें
```

**समाधान:** सूची को cache करें
```python
# सूची एक बार प्राप्त करें
symbols_cache = await sugar.get_all_symbols()

# cache की गई सूची इस्तेमाल करें
for i in range(10):
    # symbols_cache इस्तेमाल करें
    pass
```

**गलती 3: यह मानना कि सभी symbols पर trade किया जा सकता है**
```python
# हो सकता है कि अभी सभी symbols पर trade न किया जा सके
symbols = await sugar.get_all_symbols()

# कुछ symbols बंद या प्रतिबंधित हो सकते हैं
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**समाधान:** पहले जाँचें कि symbol पर trade किया जा सकता है या नहीं
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # उपलब्धता जाँचें
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # अब trade करना सुरक्षित है
        pass
```

---

## उपयोगी सुझाव

**सुझाव 1: TTL के साथ symbols को cache करें**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """1 घंटे के cache से symbols प्राप्त करें।"""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# उपयोग
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**सुझाव 2: symbols को उनके प्रकार के अनुसार समूहित करें**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """symbols को categories में बाँटें।"""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Likely forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"श्रेणी {category}: {len(syms)} symbols")
```

**सुझाव 3: symbol autocomplete बनाएँ**
```python
async def autocomplete_symbol(prefix: str):
    """symbol names के लिए autocomplete दें।"""
    all_symbols = await sugar.get_all_symbols()

    # मेल खाते symbols ढूँढ़ें
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Return top 10 matches

# उपयोग
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 यह भी देखें

- [get_symbol_info](get_symbol_info.md) — symbol के सभी parameters की जानकारी
- [is_symbol_available](is_symbol_available.md) — जाँचें कि symbol उपलब्ध है या नहीं
- [get_symbol_digits](get_symbol_digits.md) — symbol में दशमलव स्थानों की संख्या देखें
