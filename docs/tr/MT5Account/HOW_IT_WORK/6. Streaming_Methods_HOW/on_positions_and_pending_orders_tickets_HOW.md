## on_positions_and_pending_orders_tickets — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, hesap işlem durumundaki değişiklikleri izlemek ve bunları kullanıcı tanımlı olaylara dönüştürmek için düşük seviyeli akış yöntemi `on_positions_and_pending_orders_tickets()` kullanımını **baştan sona** gösterir.

Örneğin temel fikri:

> Sunucu **tam olarak ne olduğunu bildirmez**; yalnızca güncel durumu döndürür.
> Yorumlamanın tamamı istemci tarafında yapılır.

---

## Yöntem İmzası

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Kod Örneği — Ticket Değişikliklerini Dosyaya Kaydetme

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Kullanıcı Durumunu Başlatma

```python
prev_positions = set()
prev_orders = set()
```

Kullanıcı kodu, karşılaştırmada kullanılmak üzere önceden **yerel bir durum** oluşturur.

API yöntemi **geçmişi saklamaz** ve önceki çağrılar hakkında bilgi tutmaz.

---

### 2️⃣ Günlük Dosyasını Açma

```python
with open('ticket_changes.log', 'w') as logfile:
```

Bunlar tamamen kullanıcının sorumluluğundadır:

* dosya biçimi
* saklama yöntemi
* yazma yöntemi

API bu sürece katılmaz.

---

### 3️⃣ Akış Güncellemelerine Abone Olma

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Bu aşamada:

* uzun süreli bir akış başlatılır
* sunucu düzenli aralıklarla **tam bir anlık görüntü** gönderir
* döngü iptal edilene kadar sürer

---

### 4️⃣ Güncel Anlık Görüntüyü Alma

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Her güncelleme şunları içerir:

* pozisyon ticket ID’lerinin tam listesini
* bekleyen emir ticket ID’lerinin tam listesini

Bu bir olay değil, **durum bilgisidir**.

---

### 5️⃣ Kullanıcı Tarafındaki Fark Hesaplama Mantığı

```python
current_positions - prev_positions
prev_positions - current_positions
```

Kullanıcının temel işlemleri burada yapılır:

* nelerin eklendiğini belirlemek
* nelerin kaybolduğunu belirlemek

API, bunu kullanıcı adına **özellikle yapmaz**.

---

### 6️⃣ Farkları Olay Olarak Yorumlama

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Bu aşamada kullanıcı:

* değişikliklere anlam yükler
* özel olay türleri tanımlar
* neyin önemli olduğuna karar verir

---

### 7️⃣ Sonucu Kaydetme

```python
logfile.write(...)
logfile.flush()
```

İşlenen sonuç:

* kaydedilir
* başka bir yere aktarılabilir
* denetim amacıyla kullanılabilir

---

### 8️⃣ Temel Durumu Güncelleme

```python
prev_positions = current_positions
prev_orders = current_orders
```

Bu adım, işleme döngüsünü tamamlar ve kodu sonraki anlık görüntüye hazırlar.

---

## Düşük Seviyeli Yöntemin Rolü

**`on_positions_and_pending_orders_tickets()`**:

* ticket ID’lerinin güncel durumunu döndürür
* değişiklikleri analiz etmez
* olayları sınıflandırmaz

**Kullanıcı Mantığı**:

* durumu saklar
* farkı hesaplar
* olayları yorumlar
* bunlarla ne yapılacağına karar verir

---

## Özet

Bu yöntem, **durum temelli mantık** oluşturmanın temelidir:

* günlük tutucular
* denetim
* uyarılar
* harici sistemlerle senkronizasyon

Bu yöntem bilinçli olarak düşük seviyede kalır ve olaylara anlam verme işini tamamen kullanıcıya bırakır.
