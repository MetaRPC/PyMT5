# Sembolün Kullanılabilir Olup Olmadığını Kontrol Etme (`is_symbol_available`)

> **Sugar yöntemi:** İşlem sembolünün var ve kullanılabilir olup olmadığını kontrol eder.

**API Bilgileri:**

* **Yöntem:** `sugar.is_symbol_available(symbol)`
* **Döndürdüğü değer:** Sembolün var olup olmadığını belirten boolean değer
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | Kontrol edilecek işlem sembolü (ör. "EURUSD") |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | Sembol varsa ve kullanılabiliyorsa `True`, aksi halde `False` |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Sembolün brokerda var olup olmadığını kontrol eder
- Sembolün şu anda kullanılabilir olduğunu doğrular
- İşlem öncesi hızlı doğrulama sağlar
- Boolean değer döndürür (`True`/`False`)

**Temel davranışlar:**

- Sembol yoksa False döndürür
- Sembol devre dışıysa False döndürür
- Sembol adı büyük/küçük harfe duyarlıdır
- Toplu değil, tek sorguyla hızlıca çalışır
- Sembolün işlem yapılabilir olduğunu değil, yalnızca var olduğunu kontrol eder

---

## ⚡ Arka Planda

```
MT5Sugar.is_symbol_available()
    ↓ çağırır
MT5Service.symbol_exist(symbol)
    ↓ çağırır
MT5Account.symbol_exist()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ (exists: bool, _) döndürür
```

**Çağrı sırası:**

1. Sugar, sembol adıyla Service.symbol_exist() yöntemini çağırır
2. Service, isteği Account.symbol_exist() yöntemine iletir
3. Account, terminale gRPC request gönderir
4. Terminal sembolün var olup olmadığını kontrol eder
5. Tuple döndürür (exists: bool, unknown)
6. Sugar, exists boolean değerini alıp döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Ne Zaman Kullanılır

**`is_symbol_available()` yöntemini şu durumlarda kullanın:**

- İşlem öncesinde kullanıcı girdisini doğrularken
- Bilgileri getirmeden önce sembolün varlığını kontrol ederken
- İşlem döngülerindeki hataları önlerken
- Yapılandırmadaki sembolleri doğrularken
- Güvenli işlem uygulamaları geliştirirken

**Şu durumlarda kullanmayın:**

- Sembolün var olduğunu zaten biliyorsanız (kontrolü atlayın)
- Sembolün tüm bilgileri gerektiğinde (`get_symbol_info()` kullanın)
- Tüm sembolleri listelerken (`get_all_symbols()` kullanın)
- Sembol kodda sabit ve geçerliliği biliniyorsa

---

## 🔗 Örnekler

### Örnek 1: İşlemden önce sembolü doğrulama

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Sembolün mevcut olup olmadığını kontrol et
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} kullanılabilir")

        # İşlem yapmak güvenli
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Emir gönderildi: {ticket}")
    else:
        print(f"{symbol} bu brokerda kullanılamıyor")

# Çıktı:
# EURUSD is available
# Order placed: 123456789
```

### Örnek 2: Kullanıcı girdisini doğrulama

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kullanıcı sembolü giriyor
    user_symbol = input("Enter symbol: ").upper()

    # Doğrula
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Hata: '{user_symbol}' kullanılamıyor")
        print("Lütfen sembol adını kontrol edip yeniden deneyin")
        return

    # Geçerli sembolle devam et
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Örnek etkileşim:
# Sembol girin: FAKEUSD
# Hata: 'FAKEUSD' kullanılamıyor
# Lütfen sembol adını kontrol edip yeniden deneyin
```

### Örnek 3: Sembol listesini doğrulama

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kullanıcının izleme listesi
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Tüm sembolleri doğrula
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Geçerli semboller ({len(valid_symbols)}): {valid_symbols}")
    print(f"Geçersiz semboller ({len(invalid_symbols)}): {invalid_symbols}")

# Çıktı:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## Sık Yapılan Hatalar

**Hata 1: Büyük/küçük harf duyarlılığı**
```python
# ERROR: Sembol adında büyük/küçük harf önemlidir
exists = await sugar.is_symbol_available("eurusd")
# Broker sembolü "EURUSD" olarak kullanıyorsa False döndürür
```

**Çözüm:** Her zaman büyük harf kullanın
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Hata 2: Kullanılabilir olmayı işlem yapılabilir olmakla karıştırmak**
```python
# Sembol mevcut olsa da şu anda işlem yapılamayabilir
if await sugar.is_symbol_available("EURUSD"):
    # Sembol mevcut, ancak şu durumlar söz konusu olabilir:
    # - Piyasa kapalı
    # - İşlem devre dışı
    # - Yetersiz teminat
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**Çözüm:** İşlem hatalarını ayrıca ele alın
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"İşlem başarısız: {e}")
```

**Hata 3: Her işlemden önce tekrar kontrol etmek**
```python
# Gereksiz tekrar kontrolleri
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**Çözüm:** Bir kez kontrol edin, ardından devam edin
```python
# Tek doğrulama
if await sugar.is_symbol_available("EURUSD"):
    # Sonraki çağrıların tümü çalışır
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## İpuçları

**İpucu 1: Yedek seçenekle doğrulama**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Ana sembolü dener; kullanılamıyorsa yedek sembole geçer."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} kullanılamıyor, {fallback} kullanılacak")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# Kullanım
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**İpucu 2: Toplu doğrulama yardımcı işlevi**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Birden fazla sembolü verimli biçimde doğrular."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Kullanım
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Geçerli: {valid}")
print(f"Geçersiz: {invalid}")
```

**İpucu 3: Güvenli sembol alma yöntemi**
```python
async def get_symbol_info_safe(symbol: str):
    """Sembolün varlığını kontrol ederek bilgilerini getirir."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# Kullanım
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Bilgi alındı: {info.name}")
except ValueError as e:
    print(f"Hata: {e}")
```

---

## 📚 Ayrıca Bakınız

- [get_symbol_info](get_symbol_info.md) - Sembolün tüm bilgilerini getir
- [get_all_symbols](get_all_symbols.md) - Kullanılabilir tüm sembolleri listele
- [get_symbol_digits](get_symbol_digits.md) - Ondalık basamak sayısını getir
