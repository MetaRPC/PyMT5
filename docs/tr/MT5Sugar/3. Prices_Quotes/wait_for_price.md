# Fiyat Güncellemesini Bekleme (`wait_for_price`)

> **Sugar yöntemi:** Ayarlanabilir zaman aşımı süresi içinde geçerli bir fiyat güncellemesi bekler.

**API Bilgileri:**

* **Yöntem:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Döndürdüğü değer:** Fiyat alındığında `PriceInfo` dataclass nesnesi
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | Sembol adı (belirtilmezse varsayılan sembol kullanılır) |
| `timeout` | `float` | Hayır | `5.0` | Saniye cinsinden azami bekleme süresi |

---

## Dönen Değer

| Alan | Tür | Açıklama |
|-------|------|-------------|
| `symbol` | `str` | Sembol adı |
| `bid` | `float` | Güncel BID fiyatı (satış fiyatı) |
| `ask` | `float` | Güncel ASK fiyatı (alış fiyatı) |
| `spread` | `float` | Güncel spread (ask - bid) |
| `time` | `datetime` | Fiyat zaman damgası |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Zaman aşımı süresi içinde fiyat almaya çalışır
- Süre sınırlaması için `asyncio.timeout` kullanır
- Süre içinde fiyat alınamazsa `TimeoutError` oluşturur
- Başarılı olursa PriceInfo döndürür

**Temel davranışlar:**

- Sembol belirtilmemiş ve varsayılan sembol ayarlanmamışsa `ValueError` oluşturur
- Fiyat alınmadan zaman aşımı süresi dolarsa `TimeoutError` oluşturur
- Varsayılan zaman aşımı 5 saniyedir
- Dahili olarak `get_price_info()` çağrısını yapar

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.wait_for_price()
    ↓ zaman aşımıyla sınırlandırır
MT5Sugar.get_price_info()
    ↓ çağırır
MT5Service.get_symbol_tick()
    ↓ çağırır
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, `get_price_info()` çağrısını `asyncio.timeout` bağlamıyla sarar
2. Fiyat zaman aşımı süresi içinde alınırsa PriceInfo döndürür
3. Zaman aşımı süresi dolarsa açıklayıcı bir iletiyle TimeoutError oluşturur
4. Zaman aşımı mekanizması işlemin süresiz beklemesini önler

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- `get_price_info` için dahili çağrı: `src/pymt5/mt5_sugar.py:530`

---

## Ne Zaman Kullanılır

**`wait_for_price()` yöntemini şu durumlarda kullanın:**

- Başlangıçta piyasa bağlantısının kurulduğundan emin olmak istediğinizde
- Sembolün canlı kotasyonları olduğunu doğrulamak istediğinizde
- Zaman aşımı garantisiyle fiyat almak istediğinizde
- Sağlam bir başlangıç akışı oluştururken

**Şu durumlarda kullanmayın:**

- Piyasanın açık olduğunu zaten biliyorsanız (`get_price_info()` kullanın)
- Akış güncellemelerine ihtiyaç duyuyorsanız (pozisyon kârı akışını kullanın)
- Zaman aşımı önemli değilse (`get_price_info()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: Güvenli Bağlantı Başlatma

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Geçerli fiyat için 10 saniyeye kadar bekle
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Bağlantı doğrulandı! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Fiyat alınamadı: {e}")
        await sugar.disconnect()
        return

    # İşlem mantığına devam et
    await sugar.disconnect()
```

### Örnek 2: Birden Fazla Sembolü Doğrulama

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Kullanılabilir kotasyon yok")

    await sugar.disconnect()
```

### Örnek 3: Üstel Bekleme Süresiyle Yeniden Deneme

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"{attempt + 1}. denemede başarılı")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"{attempt + 1}. deneme başarısız, yeniden deneniyor...")
            timeout *= 2  # Üstel bekleme aralığı

            if attempt == max_attempts - 1:
                print("Tüm denemeler başarısız oldu")

    await sugar.disconnect()
```

---

## Sık Yapılan Hatalar

**Hata 1: Zaman aşımı süresinin çok kısa olması**
```python
# HATA: Yavaş bağlantılar için zaman aşımı çok kısa
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Bağlantı geçerli olsa bile başarısız olur
    pass
```

**Çözüm:** Makul bir zaman aşımı belirleyin (5-10 saniye)
```python
# Ağ ve terminal için yeterli süre tanıyın
price = await sugar.wait_for_price(timeout=10.0)
```

**Hata 2: Piyasa kapalıyken kullanmak**
```python
# Piyasa kapalı; zaman aşımı her zaman dolacaktır
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Hafta sonları ve tatillerde beklenen bir durumdur
    pass
```

**Çözüm:** Önce piyasa saatlerini kontrol edin veya zaman aşımını uygun şekilde ele alın
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Piyasa kapalı veya sembol kullanılamıyor olabilir")
```

**Hata 3: TimeoutError durumunu ele almamak**
```python
# HATA: Ele alınmayan istisna programın çökmesine neden olur
price = await sugar.wait_for_price(timeout=3.0)  # İstisna oluşturabilir!
```

**Çözüm:** Çağrıyı her zaman try-except bloğuna alın
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Zaman aşımını uygun şekilde ele alın
    logger.error(f"Fiyat zaman aşımı: {e}")
```

---

## İpuçları

**İpucu 1: Bağlandıktan sonra bağlantıyı doğrulayın**
```python
await sugar.quick_connect("YourBroker-Demo")

# Bağlantının tamamen çalışır durumda olduğunu doğrula
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Bağlantı hazır")
except TimeoutError:
    print("Bağlantı kuruldu ancak piyasa verisi yok")
```

**İpucu 2: Piyasa saatlerini belirlemek için kullanın**
```python
# Piyasanın açık olup olmadığını hızlıca kontrol et
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Piyasa {'açık' if market_open else 'kapalı'}")
```

**İpucu 3: Sembol seçimiyle birlikte kullanın**
```python
# Sembolün seçildiğinden ve kotasyonlarının bulunduğundan emin ol
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Seçimin başarılı olduğunu doğrulamak için fiyatı bekle
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} seçildi ve kotasyonlar alınıyor")
except TimeoutError:
    print(f"{symbol} seçilemedi veya kotasyon yok")
```

---

## 📚 Ayrıca Bakınız

- [get_price_info](get_price_info.md) - Zaman aşımı olmadan fiyat alır
- [get_bid](get_bid.md) - Yalnızca BID fiyatını alır
- [get_ask](get_ask.md) - Yalnızca ASK fiyatını alır
- [get_spread](get_spread.md) - Yalnızca spread değerini alır
