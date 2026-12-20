# Tüm Sembolleri Getirme (`get_all_symbols`)

> **Sugar yöntemi:** İşlem yapılabilir tüm sembollerin listesini döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_all_symbols()`
* **Döndürdüğü değer:** Sembol adlarının listesi (string)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Girdi Parametreleri

Parametre gerekmez.

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `List[str]` | Kullanılabilir tüm sembol adlarının listesi (ör. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Brokerda kullanılabilir tüm sembollerin listesini getirir
- Sayfalama kullanarak optimize edilmiş toplu veri getirme yöntemini kullanır
- Her sayfada 100 sembol döndürür
- Sembolleri tek tek sorgulamaktan daha verimlidir

**Temel davranışlar:**

- Sayfalama işlemini otomatik yönetir
- Yalnızca görünür olanları değil, tüm sembolleri döndürür
- Her request için 100 sembol getirir
- Yüzlerce sembol döndürebilir
- Tam bilgileri değil, yalnızca sembol adlarını döndürür

---

## ⚡ Arka Planda

```
MT5Sugar.get_all_symbols()
    ↓ sayfalama yaparak döngüye girer (sayfa başına 100 kayıt)
    ↓ çağırır
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ çağırır
MT5Account.symbol_params_many()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ SymbolParams içinden sembol adlarını alır
```

**Çağrı sırası:**

1. Sugar sayfalama döngüsünü başlatır (page=1, size=100)
2. Sugar, filtre olmadan Service.get_symbol_params_many() yöntemini çağırır
3. Service, isteği Account.symbol_params_many() yöntemine iletir
4. Account, terminale gRPC request gönderir
5. Sugar, her SymbolParams nesnesinden adı alır
6. Tüm semboller getirilene kadar sayfalama sürer
7. Sembol adlarının tam listesini döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Ne Zaman Kullanılır

**`get_all_symbols()` yöntemini şu durumlarda kullanın:**

- Sembol seçimi için kullanıcı arayüzü oluştururken
- Fırsatları bulmak için tüm sembolleri tararken
- Sembol listelerini doğrularken
- Kullanılabilir enstrümanları keşfederken
- Sembol otomatik tamamlama özelliği geliştirirken

**Şu durumlarda kullanmayın:**

- Yalnızca belirli semboller gerektiğinde (kodda sabit olarak tanımlayın)
- Yalnızca forex pariteleri gerektiğinde (filtreli yöntemi kullanın)
- Sembolün tüm bilgileri gerektiğinde (`get_symbol_info()` kullanın)
- Bir sembolün varlığını kontrol ederken (`is_symbol_available()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: Kullanılabilir tüm sembolleri listeleme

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

    # Tüm sembolleri getir
    symbols = await sugar.get_all_symbols()

    print(f"Kullanılabilir toplam sembol: {len(symbols)}")
    print(f"İlk 10 sembol: {symbols[:10]}")

# Çıktı:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Örnek 2: Yalnızca forex paritelerini bulma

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

    # Tüm sembolleri getir
    all_symbols = await sugar.get_all_symbols()

    # Yaygın forex para birimi kodları
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Her iki para birimi de yaygın kodlar arasında olan forex paritelerini filtrele
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex paritesi sayısı: {len(forex_pairs)}")
    print(forex_pairs)

# Çıktı:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Örnek 3: Belirli sembolleri arama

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

    # Tüm sembolleri getir
    all_symbols = await sugar.get_all_symbols()

    # Altın sembollerini bul
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Altın sembolleri: {gold_symbols}")

    # EUR paritelerini bul
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR pariteleri ({len(eur_pairs)}): {eur_pairs}")

    # Kripto sembollerini bul
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Kripto: {crypto}")
```

---

## Sık Yapılan Hatalar

**Hata 1: Sonuçların sıralı olacağını varsaymak**
```python
# Semboller alfabetik sırada olmayabilir
symbols = await sugar.get_all_symbols()
# Sıralama broker yanıtına bağlıdır
```

**Çözüm:** Gerekirse listeyi kendiniz sıralayın
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Hata 2: Sonuçları önbelleğe almamak**
```python
# Tüm sembolleri tekrar tekrar getirmek yavaştır
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # Sembollerle bir işlem yap
```

**Çözüm:** Listeyi önbelleğe alın
```python
# Bir kez getir
symbols_cache = await sugar.get_all_symbols()

# Önbellekteki listeyi kullan
for i in range(10):
    # symbols_cache değerini kullan
    pass
```

**Hata 3: Tüm sembollerde işlem yapılabileceğini varsaymak**
```python
# Şu anda her sembolde işlem yapılamayabilir
symbols = await sugar.get_all_symbols()

# Bazıları devre dışı bırakılmış veya kısıtlanmış olabilir
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**Çözüm:** Önce sembolde işlem yapılabilir olup olmadığını kontrol edin
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Kullanılabilirliği kontrol et
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Artık işlem yapmak güvenli
        pass
```

---

## İpuçları

**İpucu 1: Sembolleri TTL ile önbelleğe alma**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Sembolleri 1 saat süreyle önbelleğe alarak getirir."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Kullanım
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**İpucu 2: Sembolleri türlerine göre gruplama**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Sembolleri kategorilere ayırır."""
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
        print(f"{category}: {len(syms)} sembol")
```

**İpucu 3: Sembol otomatik tamamlama özelliği oluşturma**
```python
async def autocomplete_symbol(prefix: str):
    """Sembol adlarını otomatik tamamlar."""
    all_symbols = await sugar.get_all_symbols()

    # Eşleşmeleri bul
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # İlk 10 eşleşmeyi döndür

# Kullanım
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Ayrıca Bakınız

- [get_symbol_info](get_symbol_info.md) - Sembolün tüm parametrelerini getir
- [is_symbol_available](is_symbol_available.md) - Sembolün var olup olmadığını kontrol et
- [get_symbol_digits](get_symbol_digits.md) - Sembolün ondalık basamak sayısını getir
