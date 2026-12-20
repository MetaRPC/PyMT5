# Maksimum Lot Miktarını Getirme (`get_max_lot_size`)

> **Sugar yöntemi:** İşlem sembolü için izin verilen maksimum pozisyon büyüklüğünü döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_max_lot_size(symbol)`
* **Döndürdüğü değer:** Lot cinsinden maksimum hacim (kayan noktalı sayı)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | İşlem sembolü (ör. "EURUSD") |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `float` | Lot cinsinden maksimum hacim (çoğu forex paritesi için ör. 100.0) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Brokerın izin verdiği maksimum lot büyüklüğünü getirir
- Sembole özgü bir kısıtlamadır
- Hacim doğrulaması için gereklidir
- Sembolün işlem parametrelerinden biridir

**Temel davranışlar:**

- Brokerın belirlediği maksimum değeri döndürür
- Majör forex paritelerinde genellikle 100.0 lot olur
- Sembol türüne göre değişebilir
- Bu sınırın aşılması emrin reddedilmesine neden olur
- SymbolInfo.volume_max ile aynıdır

---

## ⚡ Arka Planda

```
MT5Sugar.get_max_lot_size()
    ↓ çağırır
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ çağırır
MT5Account.symbol_info_double()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ maksimum hacmi döndürür
```

**Çağrı sırası:**

1. Sugar, SYMBOL_VOLUME_MAX özelliğiyle Service.get_symbol_double() yöntemini çağırır
2. Service, isteği Account.symbol_info_double() yöntemine iletir
3. Account, özellik enum değeriyle gRPC request gönderir
4. Terminal, sembol için maksimum hacmi getirir
5. Kayan noktalı sayı olarak maksimum lot hacmini döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Ne Zaman Kullanılır

**`get_max_lot_size()` yöntemini şu durumlarda kullanın:**

- Büyük pozisyon büyüklüklerini doğrularken
- Pozisyon büyüklüğü doğrulayıcıları geliştirirken
- İşlem limitlerini kontrol ederken
- Hesaplanan hacimleri sınırlar arasında tutarken
- Risk yönetimi sistemleri geliştirirken

**Şu durumlarda kullanmayın:**

- SymbolInfo zaten varsa (`info.volume_max` kullanın)
- Küçük pozisyonlarla işlem yaparken (limite ulaşmanız pek olası değildir)
- Maksimum değer kodda sabit tanımlı ve biliniyorsa
- Hacimleri doğrulamıyorsanız

---

## 🔗 Örnekler

### Örnek 1: Maksimum lot büyüklüğünü kontrol etme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Maksimum lot büyüklükleri:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lot")

# Çıktı:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Örnek 2: İşlemden önce hacmi doğrulama

```python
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
    desired_volume = 150.0  # Too large

    # Maksimum değeri getir
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lot, {max_volume} maksimumunu aşıyor")
        print(f"Maksimum değere düşürülüyor: {max_volume}")
        desired_volume = max_volume

    # Artık işlem yapmak güvenli
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Emir gönderildi: {ticket} ({desired_volume} lot)")

# Çıktı:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### Örnek 3: Hesaplanan hacmi sınırlar arasında tutma

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Riske göre pozisyon büyüklüğünü hesapla
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"Hesaplanan hacim: {calculated_volume} lot")

    # Limitleri getir
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Değeri aralık içinde tut
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Hacim şu değere sınırlandı: {final_volume} lot")

    # Güvenli hacimle işlem yap
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Emir gönderildi: {ticket}")

# Çıktı:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## Sık Yapılan Hatalar

**Hata 1: Tüm sembollerde maksimumun aynı olduğunu varsaymak**
```python
# ERROR: Maksimum değer sembole göre değişir
max_forex = 100.0  # Hardcoded for forex

# Kripto sembollerinde maksimum değer farklı olabilir
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**Çözüm:** Değeri her zaman dinamik olarak alın
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Hata 2: Minimum değeri de kontrol etmemek**
```python
# Yalnızca maksimum değeri kontrol etmek
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Ancak minimum değer 0.01 olabilir
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**Çözüm:** Hem minimum hem maksimum değerleri kontrol edin
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Hata 3: Küçük bir yuvarlama farkıyla sınırı aşmak**
```python
# Kayan nokta hassasiyeti nedeniyle hesaplanan değer sınırı az miktarda aşabilir
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Kesin karşılaştırma başarısız olur
if calculated > max_vol:
    # Gereksiz yere aşağı yuvarlar
```

**Çözüm:** Önce volume_step değerine yuvarlayın
```python
info = await sugar.get_symbol_info("EURUSD")

# Hacim adımına yuvarla
volume = round(calculated / info.volume_step) * info.volume_step

# Ardından sınırla
volume = min(volume, info.volume_max)
```

---

## İpuçları

**İpucu 1: Hacim doğrulama yardımcı işlevi**
```python
async def validate_volume(sugar, symbol, volume):
    """Hacmi kısıtlamalara göre doğrular ve ayarlar."""
    info = await sugar.get_symbol_info(symbol)

    # Hacim adımına yuvarla
    volume = round(volume / info.volume_step) * info.volume_step

    # Değeri aralık içinde tut
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Kullanım
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"{desired} yerine {safe_volume} olarak ayarlandı")
```

**İpucu 2: Hacimle ilgili tüm kısıtlamaları getirme**
```python
async def get_volume_constraints(sugar, symbol):
    """Hacimle ilgili tüm kısıtlamaları getirir."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Kullanım
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Hacim aralığı: {constraints['range']}")
print(f"Adım: {constraints['step']}")
print(f"Olası değerler: {constraints['step_count']}")

# Çıktı:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**İpucu 3: Güvenli hacim hesaplayıcısı**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Tüm kısıtlamaları sağlayan hacmi hesaplar."""
    info = await sugar.get_symbol_info(symbol)

    # Hacim adımına yuvarla
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Değeri aralık içinde tut
    if volume < info.volume_min:
        print(f"{desired_volume} hacmi minimum {info.volume_min} değerinin altında; minimum değer kullanılıyor")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"{desired_volume} hacmi maksimum {info.volume_max} değerinin üstünde; maksimum değer kullanılıyor")
        volume = info.volume_max

    # Son doğrulama
    if volume != desired_volume:
        print(f"Hacim ayarlandı: {desired_volume} → {volume}")

    return volume

# Kullanım
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Çıktı: Volume 150.0 above maximum 100.0, using maximum
# Çıktı: Adjusted volume: 150.0 → 100.0
```

---

## 📚 Ayrıca Bakınız

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Sembolün tüm bilgilerini getir (volume_max dahil)
- [calculate_position_size](calculate_position_size.md) - Risk düzeyine göre pozisyon büyüklüğünü hesaplama
- [can_open_position](can_open_position.md) - Pozisyonun açılıp açılamayacağını doğrula
