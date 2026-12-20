## positions_history — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `positions_history()` yöntemini kullanarak **belirli bir dönemde kapanan pozisyonların geçmişini** almayı ve bu verileri **CSV gibi harici bir biçime aktarmayı** gösterir.

Bu senaryoda yöntem geçmiş veriler için kaynak görevi görür; biçimlendirme, hesaplama ve sonuçları kaydetme işlemlerinin tamamı kullanıcı kodunda yapılır.

---

## Yöntem İmzası

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* metot asenkrondur; `await` ile çağrılmalıdır
* `open_from` / `open_to`, pozisyonların açılış zaman aralığını belirler
* `size=0`, tüm kayıtların tek yanıtta döndürüleceği anlamına gelir
* yöntem yalnızca geçmiş verileri döndürür, toplulaştırma yapmaz

---

## 🧩 Kod Örneği — Pozisyon Geçmişini CSV Dosyasına Aktarma

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Kapanan pozisyonları CSV dosyasına aktar"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Sembol', 'Açılış Zamanı', 'Kapanış Zamanı',
            'Hacim', 'Açılış Fiyatı', 'Kapanış Fiyatı',
            'Kâr', 'Komisyon', 'Swap', 'Toplam'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} pozisyon {filename} dosyasına aktarıldı")
```

Bu örnek, düşük seviyeli bir yöntem üzerine kurulu, kullanıcı tarafında yürütülen eksiksiz bir veri dışa aktarma sürecini gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ positions_history Yöntemini Çağırma

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Bu adımda:

* sunucuya tek bir asenkron istek gönderilir
* sunucu geçmiş pozisyonları açılış zamanına göre filtreler
* veriler `history_positions` listesi olarak döndürülür

Yöntem herhangi bir hesaplama yapmaz ve verileri değiştirmez.

---

### 2️⃣ CSV Dosyasını Hazırlama

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Bunların tamamı kullanıcı kodunun sorumluluğundadır:

* biçim seçimi (CSV)
* kodlama
* veri yazma yöntemi

API bu sürece dâhil olmaz.

---

### 3️⃣ Başlık Satırını Yazma

```python
writer.writerow([
    'Ticket', 'Sembol', 'Açılış Zamanı', 'Kapanış Zamanı',
    'Hacim', 'Açılış Fiyatı', 'Kapanış Fiyatı',
    'Kâr', 'Komisyon', 'Swap', 'Toplam'
])
```

Sütun başlıkları:

* kullanıcı tarafından belirlenir
* seçilen alanları yansıtır

---

### 4️⃣ Geçmiş Pozisyonlarda Gezinme

```python
for pos in data.history_positions:
```

Her `pos` öğesi kapanmış bir pozisyonu temsil eder ve şunları içerir:

* kimlikler
* açılış ve kapanış fiyatları
* finansal ölçümler

---

### 5️⃣ Zamanı Dönüştürme

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Zaman değerleri:

* protobuf biçiminde gelir
* kolay biçimlendirme için `datetime` biçimine dönüştürülür

---

### 6️⃣ Kullanıcı Tarafındaki Hesaplamalar

```python
total = pos.profit - pos.commission + pos.swap
```

Pozisyonun nihai sonucunu hesaplama:

* istemci tarafında yapılır
* API toplu değerleri hesaplamaz

---

### 7️⃣ CSV Dosyasına Satır Yazma

```python
writer.writerow([...])
```

Bu adımda:

* gerekli pozisyon alanları seçilir
* veriler metin biçimine dönüştürülür
* CSV dosyasında bir satır oluşturulur

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`positions_history()`**:

* belirtilen filtrelere göre pozisyon geçmişini döndürür
* sıralama ve zaman filtrelemesi yapar
* verileri analiz etmez veya biçimlendirmez

**Kullanıcı kodu**:

* dışa aktarma biçimini belirler
* hesaplamaları yapar
* veri çıktısını yönetir

---

## Özet

Bu örnek, geçmiş verilerle çalışmanın standart akışını gösterir:

> **geçmişi al → verileri dönüştür → harici biçimde kaydet**

`positions_history()` yöntemi geçmiş pozisyonlara erişim sağlar; dışa aktarma ve veri işleme mantığının tamamı kullanıcı tarafında uygulanır.
