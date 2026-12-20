## on_trade — Nasıl çalışır

---

## 📌 Genel Bakış

`on_trade()`, hesaptaki **tüm işlem olaylarına** gerçek zamanlı abone olmak için kullanılan düşük seviyeli bir akış yöntemidir.

Şunlarla ilgili değişiklikleri tek bir akışta sunar:

* pozisyonlar
* emirler
* gerçekleşme kayıtları

Yöntem olayları farklı akışlara ayırmaz ve iş mantığı yürütmez. Yalnızca **işlem durumundaki değişiklikleri bildirir**; yorumlama ve tepki verme tamamen kullanıcı tarafında kalır.

Bu örnekte `on_trade()`, tüm işlem olayı türlerini izleyip görüntüleyen **genel amaçlı bir işlem günlüğü** olarak kullanılır.

---

## Yöntem İmzası

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Temel özellikler:

* asenkron akış yöntemi (`async for`)
* hesaptaki işlem olaylarının akışını döndürür
* pozisyonları, emirleri ve gerçekleşme kayıtlarını birleştirir
* yerleşik zaman aşımı yoktur
* `cancellation_event` veya harici bir kesintiyle durdurulabilir

---

## 🧩 Kod Örneği — İşlem Olaylarını Kaydetme

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | İndeks: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | İndeks: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | İndeks: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | İndeks: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | İndeks: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | İndeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Kaydedilen toplam olay: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nGünlük kaydı durduruluyor. Toplam olay: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ İşlem Olaylarına Abone Olma

```python
async for trade_data in account.on_trade():
```

İşlem değişiklikleri akışına abonelik başlatılır:

* sunucu her işlem olayında güncelleme gönderir
* akış sürekli çalışır
* her yineleme tek bir olay değil, **bir grup değişikliktir**

---

### 2️⃣ `event_data` Olay Kabı

```python
event = trade_data.event_data
```

`event_data`, türlerine göre gruplanmış değişiklik listelerini içerir:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Her liste boş olabilir veya birden fazla öğe içerebilir.

---

### 3️⃣ Olayları Liste Olarak İşleme

```python
for pos in event.new_positions:
```

Tek bir işlem güncellemesi, **aynı türden birden fazla olay** içerebilir.

Bu nedenle:

* işleme her zaman döngüler aracılığıyla yapılır
* her güncellemede tek bir nesne olduğunu varsayamayız
* kod, yoğun işlem etkinliğinde de çalışabilir

---

### 4️⃣ Olay Bilgilerini Günlüğe Kaydetme

Algılanan her olay için:

* yerel saat kaydedilir
* olay sayacı artırılır
* olay türü ve indeksi görüntülenir

Günlük kaydı örneği:

```
[2026-02-05 12:01:22] NEW_POSITION | İndeks: 123456
```

---

### 5️⃣ Olay Sayacı

```python
event_count += 1
```

Sayaç şu amaçlarla kullanılır:

* akış etkinliğini izlemek
* hata ayıklama istatistiklerini tutmak
* günlük kaydının durumunu düzenli aralıklarla göstermek

```python
if event_count % 10 == 0:
```

Her 10 olayda bir ara özet görüntülenir.

---

### 6️⃣ Akışı Sonlandırma

Bu örnekte akış sonsuz kabul edilir:

* akış elle sonlandırılır (`Ctrl+C`)
* `KeyboardInterrupt` açıkça yakalanır
* bağlantı düzgün şekilde kapatılır

---

## Son Sorumluluk Modeli

**`on_trade()`**:

* işlem olaylarını iletir
* pozisyonları, emirleri ve gerçekleşme kayıtlarını birleştirir
* değişiklikleri yorumlamaz
* işlem kararı vermez

**Kullanıcı kodu**:

* hangi olayların işleneceğini seçer
* tepki verme veya günlük kaydı mantığını uygular
* akışın çalışma süresini yönetir

---

## Özet

Bu örnek, birleşik işlem olayı akışı modelini gösterir:

**abone ol → işlem olaylarını al → türlerine göre sınıflandır → her kategoriyi işle**

Temel noktalar:

* `on_trade()` tüm işlem etkinliğini (pozisyonlar, emirler, gerçekleşme kayıtları) tek bir akışta iletir
* her güncelleme aynı anda birden fazla olay türü içerebilir
* şunlar kullanıcı kodunun sorumluluğundadır:
  * olay listeleri (`new_positions`, `disappeared_positions` vb.) üzerinde gezinmek
  * olay türlerini sınıflandırmak
  * her olay türü için iş mantığını uygulamak
  * değişiklikleri kaydetmek veya bunlara tepki vermek

API; pozisyonları, emirleri ve gerçekleşme kayıtlarını tek akışta birleştiren kapsamlı bir işlem olayı kaynağıdır. Olayların işlenmesi ve iş mantığının tamamı kullanıcı tarafında kalır.
