# Sembolün Ondalık Basamak Sayısını Getirme (`get_symbol_digits`)

> **Sugar yöntemi:** Sembol fiyatındaki ondalık basamak sayısını döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_symbol_digits(symbol)`
* **Döndürdüğü değer:** Ondalık noktadan sonraki basamak sayısı (tam sayı)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Ondalık basamak sayısı (ör. EURUSD için 5, USDJPY için 3, XAUUSD için 2) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Sembol fiyatlarının ondalık hassasiyetini getirir
- Fiyatları biçimlendirmek için gereklidir
- Fiyat hesaplamalarında kullanılır
- Brokera göre değişen bir değerdir

**Temel davranışlar:**

- Majör forex paritelerinde genellikle 5 basamak bulunur (EURUSD: 1.08432)
- JPY paritelerinde genellikle 3 basamak bulunur (USDJPY: 149.385)
- Metallerde genellikle 2 basamak bulunur (XAUUSD: 2043.50)
- Fiyatı doğru görüntülemek için gereklidir
- Yuvarlama hesaplamalarında kullanılır

---

## ⚡ Arka Planda

```
MT5Sugar.get_symbol_digits()
    ↓ çağırır
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ çağırır
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ digits değerini döndürür
```

**Çağrı sırası:**

1. Sugar, SYMBOL_DIGITS özelliğiyle Service.get_symbol_integer() yöntemini çağırır
2. Service, isteği Account.symbol_info_integer() yöntemine iletir
3. Account, özellik enum değeriyle gRPC request gönderir
4. Terminal, sembolün basamak sayısını getirir
5. Ondalık basamak sayısını tam sayı olarak döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Ne Zaman Kullanılır

**`get_symbol_digits()` yöntemini şu durumlarda kullanın:**

- Fiyatları görüntülemek için biçimlendirirken
- Fiyatları geçerli hassasiyete yuvarlarken
- Fiyat farklarını hesaplarken
- Fiyat değerlerini kaydederken
- Fiyat girişi doğrulaması geliştirirken

**Şu durumlarda kullanmayın:**

- SymbolInfo zaten varsa (`info.digits` kullanın)
- Basamak sayısı bilinen sabit sembollerle çalışırken
- Hassas biçimlendirme gerekmiyorsa
- Fiyatlarla değil, hacimlerle çalışırken

---

## 🔗 Örnekler

### Örnek 1: Fiyatları doğru biçimlendirme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Ondalık basamak sayısını getir
        digits = await sugar.get_symbol_digits(symbol)

        # Güncel fiyatı getir
        bid = await sugar.get_bid(symbol)

        # Doğru hassasiyetle biçimlendir
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} basamak)")

# Çıktı:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Örnek 2: Fiyatı geçerli hassasiyete yuvarlama

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Kullanıcı özel bir fiyat hesaplıyor
    calculated_price = 1.084567890123  # Too many decimals

    # Geçerli hassasiyeti getir
    digits = await sugar.get_symbol_digits(symbol)

    # Geçerli hassasiyete yuvarla
    valid_price = round(calculated_price, digits)

    print(f"Hesaplanan: {calculated_price}")
    print(f"Yuvarlanmış ({digits} basamak): {valid_price:.{digits}f}")

    # Artık emirde kullanmak güvenli
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Çıktı:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### Örnek 3: Pip değerini hesaplama

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # İki fiyatı getir
    price1 = 1.08432
    price2 = 1.08567

    # Pip büyüklüğünü belirlemek için basamak sayısını getir
    digits = await sugar.get_symbol_digits(symbol)

    # Farkı hesapla
    diff = abs(price2 - price1)

    # Basamak sayısına göre pip değerine dönüştür
    if digits == 5 or digits == 3:
        # 5 basamaklı fiyatlama: 1 pip = 10 point
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4 basamaklı fiyatlama: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} basamak):")
    print(f"Fiyat 1: {price1:.{digits}f}")
    print(f"Fiyat 2: {price2:.{digits}f}")
    print(f"Fark: {pips:.1f} pip")

# Çıktı:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## Sık Yapılan Hatalar

**Hata 1: Basamak sayısını kodda sabit tanımlamak**
```python
# ERROR: Basamak sayısı brokera göre değişebilir
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# Bazı brokerlarda çalışır, bazılarında çalışmaz
```

**Çözüm:** Değeri her zaman dinamik olarak alın
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Hata 2: Basamak sayısını point ile karıştırmak**
```python
# ERROR: digits, point değerine eşit değildir
digits = await sugar.get_symbol_digits("EURUSD")  # 5 döndürür

# Bu, point (0.00001) ile AYNI şey değildir
point = 10 ** -digits  # 0.00001 ✓
```

**Çözüm:** Point bilgisi için SymbolInfo kullanın
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Hata 3: Yanlış ondalık ayırıcı kullanmak**
```python
# Sistem yerel ayarı virgül kullanıyor olabilir
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 virgül değil, nokta bekler
```

**Çözüm:** Ondalık ayırıcı olarak noktayı kullanın
```python
# MT5 için her zaman nokta kullan
formatted = f"{price:.{digits}f}".replace(',', '.')

# Ya da biçimi açıkça belirt
formatted = "{:.{}f}".format(price, digits)
```

---

## İpuçları

**İpucu 1: Fiyat biçimlendirme yardımcı işlevi**
```python
async def format_price(sugar, symbol, price):
    """Sembol için fiyatı doğru hassasiyetle biçimlendirir."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Kullanım
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**İpucu 2: Fiyat doğrulayıcı**
```python
async def validate_price_precision(sugar, symbol, price):
    """Fiyatın hassasiyetinin geçerli olup olmadığını kontrol eder."""
    digits = await sugar.get_symbol_digits(symbol)

    # Geçerli hassasiyete yuvarla
    rounded = round(price, digits)

    # Değişip değişmediğini kontrol et
    if rounded != price:
        print(f"Uyarı: {price} fiyatı {rounded:.{digits}f} değerine yuvarlandı")
        return rounded

    return price

# Kullanım
price = 1.084567890  # Too many decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**İpucu 3: Çok sembollü fiyat tablosu**
```python
async def price_table(sugar, symbols):
    """Birden fazla sembolün biçimlendirilmiş fiyatlarını gösterir."""
    print(f"{'Sembol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Kullanım
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Çıktı:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Ayrıca Bakınız

- [get_symbol_info](get_symbol_info.md) - Sembolün tüm bilgilerini getir (basamak sayısı dahil)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Güncel BID fiyatını getir
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Güncel ASK fiyatını getir
