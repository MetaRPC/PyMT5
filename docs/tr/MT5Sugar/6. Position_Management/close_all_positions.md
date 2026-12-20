# Tüm Pozisyonları Kapatma (`close_all_positions`)

> **Sugar yöntemi:** İsteğe bağlı olarak sembole göre filtreleyip tüm açık pozisyonları kapatır.

**API Bilgileri:**

* **Yöntem:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Döndürür:** Kapatılan pozisyon sayısı (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | Belirtilirse yalnızca bu sembole ait pozisyonları kapatır |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `int` | Başarıyla kapatılan pozisyon sayısı |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Terminaldeki tüm açık pozisyonları alır
- Pozisyonları teker teker kapatır
- İsteğe bağlı olarak sembole göre filtreler
- Bazı kapatma işlemleri başarısız olsa bile devam eder

**Temel davranışlar:**

- Başarıyla kapatılan pozisyonların sayısını döndürür
- Sembol belirtilmişse ona göre filtreler
- Tekil başarısızlıklarda devam eder (error kaydı tutulur)
- Pozisyon listesi boş olduğunda güvenlidir (`0` döndürür)

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.close_all_positions()
    ↓ tüm pozisyonları alır
MT5Service.get_opened_orders()
    ↓ her birini dolaşır ve kapatır
MT5Sugar.close_position() (for each)
    ↓ çağırır
MT5Service.close_order()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, tüm pozisyonları almak için Service.get_opened_orders() yöntemini çağırır
2. Sugar, position_infos listesi üzerinde döngü kurar
3. Sembol filtresi belirtilmişse eşleşmeyen pozisyonları atlar
4. Her pozisyon için dahili olarak close_position() çağırır
5. Başarılı kapatma sayısını hesaplar (close_position True döndürdüğünde)
6. Bazı kapatmalar başarısız olsa bile devam eder (error kaydı tutar)
7. Başarıyla kapatılan pozisyonların toplam sayısını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Dahili kapatma: `src/pymt5/mt5_sugar.py:1141`

---

## Ne Zaman Kullanılır

**`close_all_positions()` yöntemini şu durumlarda kullanın:**

- İşlem günü veya seansı sonunda temizlik yapmak için
- Acil durumda tüm pozisyonlardan çıkmak için
- Stratejiyi sıfırlamak veya yeniden başlatmak için
- Hesap genelinde risk yönetimi için

**Şu durumlarda kullanmayın:**

- Belirli bir pozisyonu kapatmak istiyorsanız (`close_position()` kullanın)
- Pozisyonun bir bölümünü kapatmanız gerekiyorsa (`close_position_partial()` kullanın)
- Bazı pozisyonları açık tutmak istiyorsanız

---

## 🔗 Örnekler

### Örnek 1: Tüm Pozisyonları Kapatma (Filtre Yok)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Birkaç pozisyon aç
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Açılan pozisyonlar: #{ticket1}, #{ticket2}, #{ticket3}")

    # Tüm pozisyonları kapat
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} pozisyon kapatıldı")

# Çıktı:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### Örnek 2: Belirli Bir Sembolün Pozisyonlarını Kapatma

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Farklı sembollerde pozisyon aç
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Yalnızca EURUSD pozisyonlarını kapat
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} EURUSD pozisyonu kapatıldı")
    print("GBPUSD pozisyonu hâlâ açık")

# Çıktı:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### Örnek 3: Gün Sonu Temizliği

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gün içindeki işlem mantığı...
    # (pozisyon açma, izleme vb.)

    # Saat 17.00’de tüm pozisyonları kapat
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # Saat 17.00

        if now >= close_time:
            print("Gün sonu - tüm pozisyonlar kapatılıyor")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} pozisyon kapatıldı")

            # Son bakiyeyi göster
            balance = await sugar.get_balance()
            print(f"Son bakiye: ${balance}")

            break

        await asyncio.sleep(60)  # Her dakika kontrol et
```

---

## Sık Yapılan Hatalar

**Hata 1: Tüm pozisyonların kapanacağını varsaymak**
```python
# Bazı pozisyonlar kapatılamayabilir
closed = await sugar.close_all_positions()

# 5 pozisyon varsa bunların yalnızca 4 veya 3’ü kapanmış olabilir
# (bazıları piyasa koşulları vb. nedeniyle kapanmayabilir)
```

**Çözüm:** Dönen değeri kontrol edip sonucu doğrulayın
```python
# Kapatmadan önce sayıyı al
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Tümünü kapat
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Uyarı: Yalnızca {closed_count}/{initial_count} pozisyon kapandı")
    # Yeniden dene veya sorunu araştır
```

**Hata 2: Pozisyonları bekleyen emirlerle karıştırmak**
```python
# close_all_positions() yalnızca POZİSYONLARI kapatır, BEKLEYEN EMİRLERİ kapatmaz
await sugar.buy_limit(price=1.0840)  # Bekleyen emir
await sugar.buy_market()              # Pozisyon aç

closed = await sugar.close_all_positions()  # Yalnızca pozisyonu kapatır
# Bekleyen emir hâlâ etkin!
```

**Çözüm:** Bekleyen emirleri ayrıca iptal edin
```python
# Pozisyonları kapat
await sugar.close_all_positions()

# Not: close_all_positions() yalnızca açık pozisyonları kapatır; bekleyen emirler
# etkilenmez ve Service/Account katmanı üzerinden iptal edilmelidir.
```

**Hata 3: Kısmi başarısızlıkları ele almamak**
```python
# 5 pozisyondan 1’i kapanmazsa bunu fark etmeyebilirsiniz
closed = await sugar.close_all_positions()
# Sessizce devam eder ve 5 yerine 4 döndürür
```

**Çözüm:** Log kaydı tutup kontrol edin
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed} pozisyon kapatılamadı")

    # Hangi pozisyonların açık kaldığını kontrol et
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"#{pos.ticket} numaralı pozisyon hâlâ açık")
```

---

## Uzman İpuçları

**İpucu 1: Kapatmadan önce toplam kârı alın**
```python
# Tümünü kapatmadan önce toplam kâr/zararı kontrol et
total_profit = await sugar.get_floating_profit()

print(f"Toplam P&L: ${total_profit:.2f}")

# Tüm pozisyonları kapat
closed = await sugar.close_all_positions()

print(f"{closed} pozisyon kapatıldı; P&L: ${total_profit:.2f}")
```

**İpucu 2: Sembollere göre sırayla kapatın**
```python
# Daha iyi kontrol için pozisyonları sembol sembol kapat
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} pozisyon kapatıldı")
    total_closed += count

print(f"Toplam kapatılan: {total_closed}")
```

**İpucu 3: Kısmi başarısızlıkta yeniden deneyin**
```python
# Kalan pozisyonları kapatmayı yeniden dene
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Tüm pozisyonlar kapatıldı")
        break

    print(f"Deneme {attempt + 1}: {remaining} pozisyon kapatılıyor")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Tüm pozisyonlar kapatıldı")
        break

    await asyncio.sleep(2)  # Yeniden denemeden önce bekle
```

---

## 📚 Ayrıca Bakınız

- [close_position](close_position.md) - Ticket numarasıyla belirli bir pozisyonu kapatma
- [close_position_partial](close_position_partial.md) - Pozisyonun bir bölümünü kapatma
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Toplam gerçekleşmemiş kârı alma
