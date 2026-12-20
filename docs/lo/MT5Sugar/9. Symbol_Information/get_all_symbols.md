# ດຶງລາຍຊື່ symbol ທັງໝົດ (`get_all_symbols`)

> **Sugar method:** ສົ່ງລາຍຊື່ symbol ທີ່ສາມາດເທຣດໄດ້ທັງໝົດກັບ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_all_symbols()`
* **ຄ່າທີ່ສົ່ງກັບ:** ລາຍຊື່ symbol (strings)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ.

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `List[str]` | ລາຍຊື່ symbol ທີ່ມີໃຫ້ໃຊ້ທັງໝົດ (ເຊັ່ນ ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງລາຍຊື່ symbol ທັງໝົດທີ່ broker ມີໃຫ້
- ດຶງຂໍ້ມູນເປັນຊຸດໆແບບປັບປຸງໃຫ້ໄວ ແລະແບ່ງເປັນໜ້າ
- ສົ່ງຄືນ 100 symbol ຕໍ່ໜ້າ
- ເຮັດວຽກໄດ້ໄວກວ່າການຂໍຂໍ້ມູນແຕ່ລະ symbol

**ພຶດຕິກຳຫຼັກ:**

- ຈັດການການແບ່ງໜ້າໃຫ້ອັດຕະໂນມັດ
- ສົ່ງ symbol ທັງໝົດກັບ (ບໍ່ແມ່ນສະເພາະ symbol ທີ່ສະແດງຢູ່)
- ດຶງຂໍ້ມູນ 100 symbol ຕໍ່ request
- ອາດສົ່ງ symbol ກັບຫຼາຍຮ້ອຍລາຍການ
- ສົ່ງສະເພາະຊື່ symbol ກັບ (ບໍ່ແມ່ນລາຍລະອຽດທັງໝົດ)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_all_symbols()
    ↓ ວົນຊ້ຳເພື່ອດຶງແຕ່ລະໜ້າ (ໜ້າລະ 100 ລາຍການ)
    ↓ ເອີ້ນ
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ ເອີ້ນ
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເລີ່ມ loop ແບ່ງໜ້າ (page=1, size=100)
2. Sugar ເອີ້ນ Service.get_symbol_params_many() ໂດຍບໍ່ໃສ່ filter
3. Service ສົ່ງຕໍ່ໄປຫາ Account.symbol_params_many()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. Sugar ດຶງຊື່ອອກຈາກ SymbolParams ແຕ່ລະລາຍການ
6. ດຶງແຕ່ລະໜ້າຕໍ່ໄປຈົນຄົບທຸກ symbol
7. ສົ່ງລາຍຊື່ symbol ທັງໝົດກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_all_symbols()` ເມື່ອ:**

- ສ້າງ UI ສຳລັບເລືອກ symbol
- ສະແກນຫາໂອກາດຈາກທຸກ symbol
- ກວດສອບລາຍຊື່ symbol
- ຊອກຫາ instrument ທີ່ໃຊ້ໄດ້
- ຄົ້ນຫາຊື່ symbol ແບບ autocomplete

**Don't use ເມື່ອ:**

- ຕ້ອງການພຽງບາງ symbol (ລະບຸຊື່ໄວ້ໂດຍກົງ)
- ຕ້ອງການສະເພາະຄູ່ forex (ໃຊ້ວິທີກັ່ນຕອງ)
- ຕ້ອງການລາຍລະອຽດ symbol ຄົບຖ້ວນ (ໃຊ້ `get_symbol_info()`)
- ກວດວ່າມີ symbol ລາຍການໜຶ່ງຫຼືບໍ່ (ໃຊ້ `is_symbol_available()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ສະແດງລາຍຊື່ symbol ທີ່ໃຊ້ໄດ້ທັງໝົດ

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

    # ດຶງ symbol ທັງໝົດ
    symbols = await sugar.get_all_symbols()

    print(f"ຈຳນວນ symbol ທີ່ມີທັງໝົດ: {len(symbols)}")
    print(f"10 symbol ທຳອິດ: {symbols[:10]}")

# ຜົນລັບ:
# ຈຳນວນ symbol ທີ່ມີທັງໝົດ: 358
# 10 symbol ທຳອິດ: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### ຕົວຢ່າງ 2: ຄົ້ນຫາສະເພາະຄູ່ forex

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

    # ດຶງ symbol ທັງໝົດ
    all_symbols = await sugar.get_all_symbols()

    # ລະຫັດສະກຸນເງິນ forex ທີ່ໃຊ້ກັນທົ່ວໄປ
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # ກັ່ນຕອງຄູ່ forex (ສະກຸນເງິນທັງສອງຕ້ອງຢູ່ໃນລາຍຊື່)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"ຄູ່ forex: {len(forex_pairs)}")
    print(forex_pairs)

# ຜົນລັບ:
# ຄູ່ forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### ຕົວຢ່າງ 3: ຄົ້ນຫາ symbol ທີ່ຕ້ອງການ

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

    # ດຶງ symbol ທັງໝົດ
    all_symbols = await sugar.get_all_symbols()

    # ຄົ້ນຫາ symbol ຄຳ
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"ສັນຍາລັກຄຳ: {gold_symbols}")

    # ຄົ້ນຫາຄູ່ EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR pairs ({len(eur_pairs)}): {eur_pairs}")

    # ຄົ້ນຫາ cryptocurrency
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"ຄຣິບໂຕ: {crypto}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຄາດຫວັງວ່າຜົນລັບຈະລຽງລຳດັບແລ້ວ**
```python
# symbol ອາດບໍ່ໄດ້ຮຽງຕາມຕົວອັກສອນ
symbols = await sugar.get_all_symbols()
# ລຳດັບຂຶ້ນກັບຂໍ້ມູນທີ່ broker ສົ່ງກັບ
```

**ວິທີແກ້:** ຮຽງລຳດັບເອງຖ້າຈຳເປັນ
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ເກັບຜົນລັບໄວ້ໃນ cache**
```python
# ການດຶງ symbol ທັງໝົດຊ້ຳໆເຮັດໃຫ້ຊ້າ
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # ນຳລາຍຊື່ symbol ໄປໃຊ້ງານ
```

**ວິທີແກ້:** ເກັບລາຍຊື່ໄວ້ໃນ cache
```python
# ດຶງພຽງຄັ້ງດຽວ
symbols_cache = await sugar.get_all_symbols()

# ໃຊ້ລາຍຊື່ຈາກ cache
for i in range(10):
    # ໃຊ້ symbols_cache
    pass
```

**ຂໍ້ຜິດພາດ 3: ຄິດວ່າທຸກ symbol ເທຣດໄດ້**
```python
# symbol ບາງລາຍການອາດບໍ່ສາມາດເທຣດໄດ້ໃນຕອນນີ້
symbols = await sugar.get_all_symbols()

# ບາງລາຍການອາດຖືກປິດໃຊ້ງານ ຫຼືຈຳກັດການເທຣດ
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**ວິທີແກ້:** ກວດກ່ອນວ່າ symbol ສາມາດເທຣດໄດ້ຫຼືບໍ່
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # ກວດສອບວ່າພ້ອມໃຊ້ຫຼືບໍ່
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # ຈາກນັ້ນຈຶ່ງເທຣດໄດ້ຢ່າງປອດໄພ
        pass
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ເກັບ symbol ໃນ cache ໂດຍກຳນົດ TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """ດຶງ symbol ຈາກ cache ທີ່ມີອາຍຸ 1 ຊົ່ວໂມງ."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# ວິທີໃຊ້
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**ເຄັດລັບ 2: ແບ່ງກຸ່ມ symbol ຕາມປະເພດ**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """ແບ່ງ symbol ເປັນໝວດໝູ່."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['ໂລຫະ'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['ຄຣິບໂຕ'].append(symbol)
        elif len(symbol) == 6:  # Likely forex
            groups['Forex'].append(symbol)
        else:
            groups['ອື່ນໆ'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbols")
```

**ເຄັດລັບ 3: ເພີ່ມ autocomplete ສຳລັບ symbol**
```python
async def autocomplete_symbol(prefix: str):
    """ສະເໜີຊື່ symbol ໃຫ້ເລືອກຂະນະພິມ."""
    all_symbols = await sugar.get_all_symbols()

    # ຊອກຫາລາຍການທີ່ກົງກັນ
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # ສົ່ງ 10 ລາຍການທຳອິດທີ່ກົງກັນກັບ

# ວິທີໃຊ້
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_symbol_info](get_symbol_info.md)  - ດຶງຄ່າພາຣາມິເຕີ symbol ທັງໝົດ
- [is_symbol_available](is_symbol_available.md)  - ກວດວ່າມີ symbol ຫຼືບໍ່
- [get_symbol_digits](get_symbol_digits.md)  - ດຶງຈຳນວນຕຳແໜ່ງທົດສະນິຍົມຂອງ symbol
