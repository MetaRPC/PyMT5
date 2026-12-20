# Tüm Fiyat Bilgilerini Alma (`get_price_info`)

> **Sugar yöntemi:** Tüm fiyat verilerini (BID, ASK, spread ve zaman damgası) tek çağrıyla döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Döndürdüğü değer:** bid, ask, spread, time ve symbol alanlarını içeren `PriceInfo` dataclass nesnesi
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | Sembol adı (belirtilmezse varsayılan sembol kullanılır) |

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

- MT5 terminalinden tüm tick verilerini alır
- Spread değerini otomatik hesaplar
- Yapılandırılmış PriceInfo dataclass nesnesi döndürür
- Sembol belirtilmezse varsayılan sembolü kullanır

**Temel davranışlar:**

- Sembol belirtilmemiş ve varsayılan sembol ayarlanmamışsa `ValueError` oluşturur
- Piyasa verilerini gerçek zamanlı döndürür
- Spread değeri terminalin spread alanından alınmaz, hesaplanır

---

## ⚡ Arka Planda Nasıl Çalışır

```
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

1. Sugar sembolü doğrular (varsayılanı kullanır veya hata oluşturur)
2. Service, Account katmanı üzerinden tick verisini alır
3. Account terminale gRPC isteği gönderir
4. Sugar sonucu hesaplanan spread ile birlikte PriceInfo dataclass nesnesine yerleştirir

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Ne Zaman Kullanılır

**`get_price_info()` yöntemini şu durumlarda kullanın:**

- Zaman damgası içeren eksiksiz bir fiyat görüntüsüne ihtiyacınız varsa
- Fiyat izleme sistemi oluşturuyorsanız
- Fiyat verilerini kesin zaman bilgisiyle günlüğe kaydetmeniz gerekiyorsa
- Ayrı çağrılar yerine yapılandırılmış veri istiyorsanız

**Şu durumlarda kullanmayın:**

- Yalnızca BID veya ASK gerekiyorsa (`get_bid()` ya da `get_ask()` kullanın)
- Yalnızca spread gerekiyorsa (`get_spread()` kullanın)
- Akış güncellemelerine ihtiyacınız varsa (onun yerine pozisyon kârı akışını kullanın)

---

## 🔗 Örnekler

### Örnek 1: Temel Fiyat Bilgileri

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Tüm fiyat bilgilerini al
    price = await sugar.get_price_info()

    print(f"Sembol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Zaman: {price.time}")

    await sugar.disconnect()

# Çıktı:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### Örnek 2: Belirli Bir Sembolün Fiyatı

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Birden fazla sembolün fiyatını al
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Örnek 3: Fiyat Günlüğü Sistemi

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Fiyatları her 5 saniyede bir günlüğe kaydet
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Sık Yapılan Hatalar

**Hata 1: Varsayılan sembol ayarlanmamış**
```python
# HATA: Sembol belirtilmemiş
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError oluşturur
```

**Çözüm:** Her zaman sembol belirtin veya varsayılan sembolü ayarlayın
```python
# Seçenek 1: Varsayılan sembolü ayarlayın
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Seçenek 2: Açıkça parametre olarak verin
price = await sugar.get_price_info("EURUSD")
```

**Hata 2: Güncelliğini yitirmiş fiyat verisi kullanmak**
```python
# Fiyat verisi anlık görüntüdür; gerçek zamanlı güncellenmez
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60 saniye önceki eski fiyatı gösterir
```

**Çözüm:** Kullanmadan önce her zaman güncel veriyi alın
```python
# Gerektiğinde yeni anlık görüntü al
price = await sugar.get_price_info()
print(price.bid)  # Güncel fiyat
```

---

## İpuçları

**İpucu 1: Kolay erişim için yapılandırılmış veri kullanın**

```python
price = await sugar.get_price_info()

# Tüm alanlara düzenli şekilde eriş
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**İpucu 2: Fiyat doğrulaması için kullanın**

```python
price = await sugar.get_price_info()

# Spread’in çok geniş olup olmadığını kontrol et
if price.spread > 0.0005:  # EURUSD için 5 pip
    print(f"Uyarı: Geniş spread tespit edildi ({price.spread})")
```

**İpucu 3: Sembol bilgileriyle birlikte kullanın**

```python
# Fiyatı al ve hesap para biriminde hesapla
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Doğru biçimlendirme için fiyatı sembolün basamak sayısıyla birlikte kullan
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Ayrıca Bakınız

- [get_bid](get_bid.md) - Yalnızca BID fiyatını alır
- [get_ask](get_ask.md) - Yalnızca ASK fiyatını alır
- [get_spread](get_spread.md) - Yalnızca spread değerini alır
- [wait_for_price](wait_for_price.md) - Zaman aşımı süresiyle fiyat güncellemesini bekler
