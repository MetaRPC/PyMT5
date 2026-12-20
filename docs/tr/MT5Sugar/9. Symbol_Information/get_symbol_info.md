# Sembol Bilgilerini Getirme (`get_symbol_info`)

> **Sugar yöntemi:** Sembolün tüm işlem parametrelerini döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_symbol_info(symbol)`
* **Döndürdüğü değer:** İşlem parametrelerini içeren `SymbolInfo` veri sınıfı
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | İşlem sembolü (ör. "EURUSD") |

---

## Dönen Değer

`SymbolInfo` veri sınıfında şu alanlar bulunur:

| Alan | Tür | Açıklama |
|-------|------|-------------|
| `name` | `str` | Sembol adı |
| `bid` | `float` | Güncel BID fiyatı |
| `ask` | `float` | Güncel ASK fiyatı |
| `spread` | `int` | Point cinsinden güncel spread |
| `digits` | `int` | Fiyattaki ondalık basamak sayısı |
| `point` | `float` | Minimum fiyat değişimi (EURUSD için 0.00001) |
| `volume_min` | `float` | Lot cinsinden minimum hacim |
| `volume_max` | `float` | Lot cinsinden maksimum hacim |
| `volume_step` | `float` | Hacim adımı (ör. 0.01) |
| `contract_size` | `float` | Kontrat büyüklüğü (standart forex için 100.000) |

**Raises:**

- Sembol bulunamazsa `ValueError`

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Tüm sembol parametrelerini tek çağrıda getirir
- Yapılandırılmış SymbolInfo nesnesi döndürür
- Birden fazla ayrı çağrı yapmaktan daha verimlidir
- Güncel fiyatları ve işlem kısıtlamalarını içerir

**Temel davranışlar:**

- Sembol yoksa ValueError oluşturur
- Güncel bid/ask fiyatlarını döndürür
- Doğrulama için hacim kısıtlamalarını içerir
- Teminat ve pip hesaplamaları için kontrat büyüklüğünü içerir

---

## ⚡ Arka Planda

```
MT5Sugar.get_symbol_info()
    ↓ çağırır
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ çağırır
MT5Account.symbol_params_many()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ 10 temel alanı SymbolInfo içine aktarır
```

**Çağrı sırası:**

1. Sugar, sembol filtresiyle Service.get_symbol_params_many() yöntemini çağırır
2. Service, isteği Account.symbol_params_many() yöntemine iletir
3. Account, terminale gRPC request gönderir
4. Sugar, SymbolParams içinden 10 temel alanı alır
5. SymbolInfo veri sınıfını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo veri sınıfı: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Ne Zaman Kullanılır

**`get_symbol_info()` yöntemini şu durumlarda kullanın:**

- Birden fazla sembol parametresi gerektiğinde
- İşlem yapmadan önce hacmi doğrularken
- Pip değerini hesaplarken
- Fiyatı doğru basamak sayısıyla biçimlendirirken
- İşlem kısıtlamalarını kontrol ederken

**Şu durumlarda kullanmayın:**

- Yalnızca güncel fiyat gerektiğinde (`get_bid()`/`get_ask()` kullanın)
- Yalnızca tek bir parametre gerektiğinde (ilgili yöntemi kullanın)
- Tüm semboller gerektiğinde (`get_all_symbols()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: Temel sembol bilgileri

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD bilgilerini getir
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Sembol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} point")
    print(f"Ondalık basamak: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Hacim sınırları: {info.volume_min} - {info.volume_max}")
    print(f"Hacim adımı: {info.volume_step}")
    print(f"Kontrat büyüklüğü: {info.contract_size}")

# Çıktı:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### Örnek 2: Hacim doğrulama

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Sembol bilgilerini getir
    info = await sugar.get_symbol_info(symbol)

    # Hacmi doğrula
    if desired_volume < info.volume_min:
        print(f"Hacim çok düşük (minimum: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Hacim çok yüksek (maksimum: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # En yakın hacim adımına yuvarla
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Hacim ayarlandı: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Artık işlem yapmak güvenli
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Örnek 3: Pip değerini hesaplama

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 1 lot için pip değerini hesapla
    # Forex için: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pip değeri (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Kontrat büyüklüğü: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lot için
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: pip başına ${pip_value_mini:.2f}")

# Çıktı:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Sık Yapılan Hatalar

**Hata 1: ValueError durumunu ele almamak**
```python
# ERROR: Sembol mevcut değil
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Çözüm:** try-except kullanın veya önce kontrol edin
```python
# Önce mevcut olup olmadığını kontrol et
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Hata 2: Güncelliğini yitirmiş fiyatları kullanmak**
```python
# SymbolInfo içindeki fiyatlar anlık görüntü değerleridir
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid ve info.ask değerleri artık 60 saniye öncesine ait!
```

**Çözüm:** Bilgileri yenileyin ya da get_bid()/get_ask() kullanın
```python
# Güncel fiyat için özel yöntemleri kullanın
current_bid = await sugar.get_bid("EURUSD")

# Ya da sembol bilgilerini yenileyin
info = await sugar.get_symbol_info("EURUSD")
```

**Hata 3: Point ile pip değerlerini karıştırmak**
```python
# Point, Pip ile aynı değildir
info = await sugar.get_symbol_info("EURUSD")

# Point = minimum fiyat değişimi (0.00001)
# Pip = 10 point (0.0001)

# Point değerinden pip hesapla
spread_pips = info.spread / 10  # Convert points to pips
```

---

## İpuçları

**İpucu 1: Fiyatları doğru biçimlendirme**
```python
info = await sugar.get_symbol_info("EURUSD")

# Biçimlendirme için basamak sayısını kullan
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Fiyat: {formatted}")  # 1.08432 (5 decimals)
```

**İpucu 2: Hacmi doğrulama ve ayarlama**
```python
def adjust_volume(desired, info):
    """Hacmi sembol kısıtlamalarına göre ayarlar."""
    # Clamp to min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Hacim adımına yuvarla
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**İpucu 3: Sembol bilgilerini önbelleğe alma**
```python
# Sık kullanılan sembolleri önbelleğe al
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Sembol bilgilerini önbelleğe alarak getirir."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Önbellekteki bilgileri kullan
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Ayrıca Bakınız

- [get_all_symbols](get_all_symbols.md) - Kullanılabilir tüm sembolleri listele
- [is_symbol_available](is_symbol_available.md) - Sembolün var olup olmadığını kontrol et
- [get_symbol_digits](get_symbol_digits.md) - Ondalık basamak sayısını getir only
- [get_min_stop_level](get_min_stop_level.md) - Minimum SL/TP mesafesini getir
