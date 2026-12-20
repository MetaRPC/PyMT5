## on_symbol_tick — Nasıl çalışır

---

## 📌 Genel Bakış

`on_symbol_tick()`, bir veya daha fazla sembol için **ham tick verilerini gerçek zamanlı olarak almak** üzere tasarlanmış düşük seviyeli bir akış yöntemidir.

Yöntem her piyasa tick’ine (Bid / Ask) erişim sağlar; ancak **hesaplama yapmaz ve durum bilgisi tutmaz**. Türetilmiş ölçümler, analizler ve işlem mantığı yalnızca kullanıcı tarafında uygulanır.

Bu örnekte tick akışı, belirli bir süre boyunca **Bid-Ask spread istatistiklerini toplamak** için kullanılır.

---

## Yöntem İmzası

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Temel özellikler:

* asenkron akış yöntemi (`async for`)
* tick güncellemelerinden oluşan bir akış döndürür
* yerleşik durdurma mekanizması yoktur
* çalışma süresini tamamen kullanıcı kontrol eder

---

## 🧩 Kod Örneği — Bid-Ask Spread İstatistiklerini İzleme

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread İstatistikleri ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Alınan tick sayısı: {len(values)}")
            print(f"  Ortalama spread: {avg_spread * 10000:.1f} pip")
            print(f"  En düşük spread: {min(values) * 10000:.1f} pip")
            print(f"  En yüksek spread: {max(values) * 10000:.1f} pip")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Veri Depolama Hazırlığı

```python
spreads = defaultdict(list)
```

Kullanıcı verilerini biriktirmek için bir yapı oluşturulur:

* anahtar — işlem sembolünün adı
* değer — kaydedilen spread değerlerinin listesi

`on_symbol_tick()` yöntemi **verileri toplulaştırmaz veya geçmişi saklamaz**; bu nedenle tüm istatistikler elle toplanır.

---

### 2️⃣ Akışın Çalışma Süresini Yönetme

```python
cancel_event = asyncio.Event()
```

Akışta yerleşik bir sonlandırma mekanizması yoktur.

Akışın çalışma süresi tamamen kullanıcı tarafından `cancellation_event` aracılığıyla kontrol edilir.

---

### 3️⃣ Zamanlayıcıyla Asenkron Sonlandırma

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Yardımcı coroutine:

* tick işleme süreciyle paralel çalışır
* belirtilen süre boyunca bekler
* istisna oluşturmadan akışı düzgün şekilde sonlandırır

---

### 4️⃣ Tick Akışına Abone Olma

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Bu aşamada:

* belirtilen semboller için abonelik başlatılır
* sunucu tick güncellemelerini göndermeye başlar
* döngünün her yinelemesi bir piyasa tick’ine karşılık gelir

Yöntem piyasa durumunu değil, bir **olay akışını** döndürür.

---

### 5️⃣ Tick Verilerini Kullanıcı Tarafında İşleme

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Tüm iş mantığı burada yürütülür:

* türetilmiş değerlerin hesaplanması
* verilerin toplulaştırılması
* analiz için hazırlık yapılması

Bu süreçte API yalnızca veri kaynağı görevi görür.

---

### 6️⃣ Akışı Sonlandırma ve Sonraki İşlemler

`cancel_event` ayarlandıktan sonra:

* veri akışı düzgün şekilde sonlanır
* kullanıcı kodu analize geçer
* gerekli hesaplamalar yapılır

---

### 7️⃣ Sonraki İşlemler ve İstatistik Çıktısı

```python
print("\n=== Spread İstatistikleri ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Alınan tick sayısı: {len(values)}")
    print(f"  Ortalama spread: {avg_spread * 10000:.1f} pip")
    print(f"  En düşük spread: {min(values) * 10000:.1f} pip")
    print(f"  En yüksek spread: {max(values) * 10000:.1f} pip")
```

Bu aşamada akış sona ermiştir ve kod **yalnızca biriktirilmiş verilerle** çalışır.

Burada şu işlemler yapılır:

* tick alınan tüm semboller üzerinde yineleme yapılır
* toplanan spread değerleri analiz edilir
* toplu ölçümler hesaplanır

---

#### Alınan Tick Sayısı

```python
len(values)
```

Şunları gösterir:

* kaç piyasa olayı alındığını
* akışın gerçek yoğunluğunu
* seçilen dönemde sembol likiditesinin dolaylı değerlendirmesini

---

#### Ortalama Spread

```python
avg_spread = sum(values) / len(values)
```

Ortalama değer, **akış tamamlandıktan sonra** hesaplanır:

* API hazır toplu değerler sağlamaz
* hesaplamalar kullanıcı tarafında yapılır
* formül ihtiyaca göre değiştirilebilir

Pip cinsine dönüştürme:

```python
avg_spread * 10000
```

— bu, kullanıcı tarafından belirlenen bir yöntemdir; API’nin parçası değildir.

---

#### En Düşük ve En Yüksek Spread

```python
min(values)
max(values)
```

Şunları yapmayı sağlar:

* spread dalgalanma aralığını değerlendirmeyi
* uç değerleri belirlemeyi
* farklı sembollerin davranışını karşılaştırmayı

---

## Son Sorumluluk Modeli

**`on_symbol_tick()`**:

* ham piyasa olaylarını iletir
* verileri yorumlamaz
* çalışma süresini yönetmez
* geçmişi saklamaz

**Kullanıcı kodu**:

* aboneliği yönetir
* işleme süresini belirler
* ölçümleri hesaplar
* analiz veya stratejiler oluşturur

---

## Özet

Bu örnek, ham veri akışı modelini gösterir:

**abone ol → ham tick verilerini al → verileri biriktir → istatistikleri hesapla**

Temel noktalar:

* `on_symbol_tick()` türetilmiş ölçümleri değil, ham piyasa tick verilerini (Bid/Ask) iletir
* her tick, tek ve bölünemez bir piyasa olayıdır
* şunlar kullanıcı kodunun sorumluluğundadır:
  * tick geçmişini saklamak
  * türetilmiş değerleri (spread, ortalama, min/max) hesaplamak
  * akışın çalışma süresini belirlemek
  * biriktirilen verileri işlemek

API yalnızca veri kaynağı görevi görür; analiz, toplulaştırma ve yorumlama işlemlerinin tamamı kullanıcı tarafında kalır.
