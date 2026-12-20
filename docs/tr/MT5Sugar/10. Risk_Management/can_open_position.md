# Pozisyon Açılabilir mi Kontrolü (`can_open_position`)

> **Sugar yöntemi:** Belirtilen parametrelerle pozisyon açılıp açılamayacağını doğrular.

**API Bilgileri:**

* **Yöntem:** `sugar.can_open_position(symbol, volume)`
* **Döndürdüğü değer:** (can_open: bool, reason: str) tuple değeri
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | İşlem sembolü (ör. "EURUSD") |
| `volume` | `float` | Evet | - | Lot cinsinden pozisyon hacmi |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `Tuple[bool, str]` | İlk öğe: Açılabiliyorsa True, aksi halde False. İkinci öğe: nedeni belirten metin ("OK" veya hata açıklaması) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Emir gerçekten gönderilmeden önce doğrular
- Teminat gereksinimlerini kontrol eder
- Sembolün kullanılabilirliğini kontrol eder
- Hacim kısıtlamalarını kontrol eder
- Doğrulama sonucunu ve nedenini döndürür

**Temel davranışlar:**

- Güncel ASK fiyatı üzerinden BUY emrini simüle eder
- Gerçekte emir göndermez
- MT5'in order_check işlevini kullanır
- (success, message) tuple değerini döndürür
- Dönüş kodu 0 = OK
- Sıfır dışı kod = doğrulama başarısız

---

## ⚡ Arka Planda

```
MT5Sugar.can_open_position()
    ↓ çağırır
MT5Service.get_symbol_tick(symbol)
    ↓ MrpcMqlTradeRequest oluşturur (ASK fiyatından BUY)
    ↓ OrderCheckRequest içine sarar
    ↓ çağırır
MT5Service.check_order(request)
    ↓ çağırır
MT5Account.order_check()
    ↓ gRPC protobuf isteği
TradingService.OrderCheck()
    ↓ MT5 Terminal emri doğrular
    ↓ (returned_code, comment) değerlerini döndürür
```

**Çağrı sırası:**

1. Sugar, güncel fiyat için Service.get_symbol_tick() yöntemini çağırır
2. Sugar, BUY emri içeren MrpcMqlTradeRequest oluşturur
3. Sugar, request değerini OrderCheckRequest içine sarar
4. Sugar, Service.check_order() yöntemini çağırır
5. Service, isteği Account.order_check() yöntemine iletir
6. Account, emir kontrolü için gRPC request gönderir
7. Terminal emir parametrelerini doğrular
8. Kodu ve açıklamayı içeren sonucu döndürür
9. Sugar, (success: bool, reason: str) tuple değerini döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Ne Zaman Kullanılır

**`can_open_position()` yöntemini şu durumlarda kullanın:**
- Emirleri göndermeden önce doğrularken
- Teminat kullanılabilirliğini kontrol ederken
- İşlem sistemlerinde işlem öncesi kontroller yaparken
- Hataları önlerken
- Güvenli işlem uygulamaları geliştirirken

**Şu durumlarda kullanmayın:**
- Emrin başarılı olacağından zaten eminseniz
- Performans kritikse (ek bir çağrı gerektirir)
- Emir doğrulaması gereksizse
- Demo hesapta test yaparken

---

## 🔗 Örnekler

### Örnek 1: Pozisyon açmadan önce doğrulama

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Pozisyon açılıp açılamayacağını kontrol et
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Doğrulama başarılı: {reason}")

        # Açmak güvenli
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Emir açıldı: {ticket}")
    else:
        print(f"Pozisyon açılamıyor: {reason}")

# Çıktı:
# Validation passed: OK
# Order opened: 123456789
```

### Örnek 2: İşlemden önce teminatı kontrol etme

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Büyük bir pozisyon açmak istiyoruz
    desired_volume = 10.0

    # Mümkün olup olmadığını kontrol et
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"{desired_volume} lot açılamıyor: {reason}")

        # Daha küçük bir büyüklük dene
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"{volume} lot açılabilir")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Açıldı: {ticket}")
                break
    else:
        print(f"Tamamı olan {desired_volume} lot açılabilir")

# Çıktı:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### Örnek 3: Birden fazla sembolü doğrulama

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

    # Birden fazla sembolü kontrol et
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Hangi sembollerde işlem yapılabileceği kontrol ediliyor:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nİşlem yapılabilir ({len(tradable)}): {tradable}")
    print(f"İşlem yapılamaz ({len(not_tradable)}): {not_tradable}")
```

---

## Sık Yapılan Hatalar

**Hata 1: Ayrıntılı hata mesajları beklemek**
```python
# ERROR: reason metni yeterince açıklayıcı olmayabilir
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # May just be "Check failed: code=1"
```

**Çözüm:** İlgili koşulları ayrı ayrı kontrol edin
```python
# Teminatı ayrıca kontrol et
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Yetersiz teminat: ${margin_needed:.2f} gerekli, mevcut ${free_margin:.2f}")
```

**Hata 2: Doğrulamanın başarıyı garanti ettiğini varsaymak**
```python
# Doğrulama başarılı olsa bile emir yine de başarısız olabilir
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Kontrol ile emir gönderimi arasında piyasa koşulları değişebilir
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # May still fail
```

**Çözüm:** Emir hatalarını ele alın
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Doğrulamadan geçmesine rağmen emir başarısız oldu: {e}")
```

**Hata 3: Yalnızca BUY emirlerini doğrulamak**
```python
# can_open_position yalnızca BUY emirlerini kontrol eder
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Ancak SELL pozisyonu açmak isteyebilirsiniz
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Çözüm:** Teminat doğrulaması emir yönünden bağımsızdır
```python
# Teminat açısından BUY/SELL doğrulaması benzerdir
# Hacim ve teminat gereksinimleri aynıdır
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Her iki yönde de çalışması beklenir
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## İpuçları

**İpucu 1: Güvenli işlem wrapper'ı**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Doğrulama yaparak BUY pozisyonu açar."""
    # Önce doğrula
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Pozisyon açılamıyor: {reason}")

    # Pozisyon aç
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Kullanım
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Açıldı: {ticket}")
except ValueError as e:
    print(f"Hata: {e}")
```

**İpucu 2: İşlem yapılabilecek maksimum hacmi bulma**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Açılabilecek maksimum hacmi bulur."""
    volume = start_volume

    # Maksimum değeri ikili aramayla bul
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Değerin yarısını dene
        volume = volume / 2

    return 0.01  # Minimum

# Kullanım
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maksimum hacim: {max_vol} lot")
```

**İpucu 3: İşlem öncesi doğrulama kontrol listesi**
```python
async def validate_trade(sugar, symbol, volume):
    """İşlem doğrulamasının tüm adımlarını tamamlar."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Kontrol 1: Sembol mevcut mu?
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Sembol kullanılamıyor"

    # Kontrol 2: Pozisyon açılabilir mi?
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Doğrulama başarısız: {reason}"

    # Kontrol 3: Teminatı kontrol et
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Yetersiz teminat: ${margin_needed:.2f} gerekli, kullanılabilir tutar ${free_margin:.2f}"

    return checks, "All checks passed"

# Kullanım
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Doğrulama: {message}")
print(f"Kontroller: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Ayrıca Bakınız

- [calculate_required_margin](calculate_required_margin.md) - Gereken teminatı hesapla
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Kullanılabilir teminatı kontrol et
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY pozisyonu aç
- [calculate_position_size](calculate_position_size.md) - Güvenli pozisyon büyüklüğünü hesapla
