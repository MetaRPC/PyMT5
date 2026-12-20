# Minimum Stop Seviyesini Getirme (`get_min_stop_level`)

> **Sugar yöntemi:** Stop Loss ve Take Profit için izin verilen en düşük mesafeyi point cinsinden döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_min_stop_level(symbol)`
* **Döndürdüğü değer:** Point cinsinden minimum stop seviyesi (tam sayı)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Point cinsinden minimum stop seviyesi (0 = kısıtlama yok) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Fiyat ile SL/TP arasındaki izin verilen minimum mesafeyi getirir
- Değeri pip değil, point cinsinden döndürür
- SL/TP seviyelerini doğrulamak için kullanılır
- Broker tarafından belirlenen kısıtlama

**Temel davranışlar:**

- Minimum mesafe kısıtlaması yoksa 0 döndürür
- Değer point cinsindendir (EURUSD: 1 point = 0.00001)
- Aynı minimum mesafe hem SL hem TP için geçerlidir
- Açılış fiyatından değil, güncel fiyattan ölçülür
- Bu kısıtlamanın ihlali işlemin reddedilmesine neden olur

---

## ⚡ Arka Planda

```
MT5Sugar.get_min_stop_level()
    ↓ çağırır
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ çağırır
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ minimum stop seviyesini döndürür
```

**Çağrı sırası:**

1. Sugar, SYMBOL_TRADE_STOPS_LEVEL özelliğiyle Service.get_symbol_integer() yöntemini çağırır
2. Service, isteği Account.symbol_info_integer() yöntemine iletir
3. Account, özellik enum değeriyle gRPC request gönderir
4. Terminal, sembol için minimum stop seviyesini getirir
5. Point cinsinden tam sayı döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Ne Zaman Kullanılır

**`get_min_stop_level()` yöntemini şu durumlarda kullanın:**

- Emir göndermeden önce SL/TP değerlerini doğrularken
- Güvenli SL/TP mesafelerini hesaplarken
- Emir doğrulama mantığı oluştururken
- Otomatik işlemlerde hataları önlerken
- SL/TP değerlerini broker gereksinimlerine göre ayarlarken

**Şu durumlarda kullanmayın:**

- Brokerın kısıtlaması yoksa (yine de 0 döndürür)
- Minimum seviyeyi zaten biliyorsanız
- Emirlerde SL/TP kullanmıyorsanız
- Yalnızca SL/TP olmadan market emirleri veriyorsanız

---

## 🔗 Örnekler

### Örnek 1: Minimum stop seviyesini kontrol etme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Minimum stop seviyesini getir
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Minimum stop seviyesi kısıtlaması yok")
    else:
        print(f"{symbol}: Minimum stop seviyesi = {min_level} point")

        # Point değerini fiyata çevirmek için sembol bilgilerini getir
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimum SL/TP mesafesi: {min_distance:.{info.digits}f}")

# Çıktı:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### Örnek 2: Emirden önce SL/TP değerlerini doğrulama

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Güncel fiyatı ve minimum seviyeyi getir
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # İstenen SL, fiyattan 10 point uzakta olsun
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Doğrula
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL fiyata çok yakın")
        print(f"İstenen: {desired_sl_points} point")
        print(f"Minimum: {min_level} point")

        # Minimum değere ayarla
        adjusted_sl = bid - (min_level * info.point)
        print(f"Ayarlanmış SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL doğrulaması başarılı")

        # Emir göndermek güvenli
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Çıktı:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### Örnek 3: Güvenli SL/TP hesaplayıcısı

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Gereksinimleri getir
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Kullanıcı 50 pip SL/TP istiyor
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Minimum değerle karşılaştır
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Broker minimumu nedeniyle {desired_pips} pip yerine {actual_points/10} pip olarak ayarlandı")

    # BUY emri için SL/TP hesapla
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Giriş: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} point)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} point)")

    # Emir gönder
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Emir gönderildi: {ticket}")
```

---

## Sık Yapılan Hatalar

**Hata 1: Point ile pip değerlerini karıştırmak**
```python
# ERROR: min_level pip değil, point cinsindendir
min_level = await sugar.get_min_stop_level("EURUSD")
# 2 pip değil, 20 point döndürür

# SL değerini 20 point yerine 20 pip uzağa ayarlamak
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**Çözüm:** Değeri doğrudan point cinsinden kullanın
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Doğru: min_level zaten point cinsindendir
sl = bid - (min_level * info.point)
```

**Hata 2: Sıfır değerini kontrol etmemek**
```python
# Minimum seviyenin her zaman mevcut olduğunu varsaymak
min_level = await sugar.get_min_stop_level("EURUSD")

# 0 dönerse minimum mesafe şartı yoktur
# Doğrulama mantığınız hatalı çalışabilir
if desired_points < min_level:  # Always False if min_level=0
    print("Çok yakın")
```

**Çözüm:** Sıfır değerini özellikle kontrol edin
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Çok yakın; minimum mesafe {min_level} point")
```

**Hata 3: Güncel fiyat yerine açılış fiyatını kullanmak**
```python
# ERROR: Minimum mesafe açılış fiyatından değil, GÜNCEL fiyattan ölçülür
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Güncel fiyat değiştiyse bu SL minimum mesafeyi ihlal edebilir
```

**Çözüm:** Her zaman güncel piyasa fiyatını kullanın
```python
# BUY pozisyonu için (BID fiyatına göre kontrol edin)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL pozisyonu için (ASK fiyatına göre kontrol edin)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## İpuçları

**İpucu 1: SL/TP doğrulama yardımcı işlevi**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP değerlerinin minimum mesafe şartını karşılayıp karşılamadığını doğrular."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Hayır restriction

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL değerini kontrol et
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL çok yakın: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP değerini kontrol et
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP çok yakın: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Kullanım
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**İpucu 2: Minimum değere otomatik ayarlama**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP değerlerinin minimum şartı karşıladığından emin olur."""
    min_level = await sugar.get_min_stop_level(symbol)

    # İstenen değer ile minimum değerden büyük olanı kullan
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Broker minimumu nedeniyle {desired_points} point yerine {actual_points} point olarak ayarlandı")

    return actual_points

# Kullanım
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**İpucu 3: Point değerini fiyata çeviren yardımcı işlev**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Minimum mesafeyi sağlayacak SL/TP fiyatlarını hesaplar."""
    # Minimum değeri getir ve ayarla
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Kullanım
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Giriş: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Ayrıca Bakınız

- [get_symbol_info](get_symbol_info.md) - Point değeri dahil sembol parametrelerini getir
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP içeren BUY emri aç
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Pozisyonun SL/TP seviyelerini değiştir
