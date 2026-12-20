## symbol_info_session_quote — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_session_quote()` metoduyla işlem sembolüne ait **kotasyon seanslarının** nasıl alınacağını gösterir.

Bu metot, terminalin haftanın belirli bir gününde seçilen sembol için **hangi saatlerde kotasyon yayımladığını** belirlemek için kullanılır.

Dikkat edilmesi gerekenler:

* Bu bilgi *kotasyonlarla* ilgilidir; işlem yapılabilirliği göstermez
* Seans saatleri haftanın günlerine göre değişebilir
* Bir günde birden fazla seans olabilir

---

## Metot imzası

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `symbol` — işlem sembolünün adı (ör. `"EURUSD"`)
* `day_of_week` — haftanın belirli bir günü
* `session_index` — gün içindeki seansın indeksi (numaralandırma `0`’dan başlar)
* Metot, seansın başlangıç ve bitiş saatlerini içeren bir nesne döndürür

---

## 🧩 Kod örneği — Haftalık tüm kotasyon seanslarını alma

```python
days = {
    market_info_pb2.SUNDAY: "Pazar",
    market_info_pb2.MONDAY: "Pazartesi",
    market_info_pb2.TUESDAY: "Salı",
    market_info_pb2.WEDNESDAY: "Çarşamba",
    market_info_pb2.THURSDAY: "Perşembe",
    market_info_pb2.FRIDAY: "Cuma",
    market_info_pb2.SATURDAY: "Cumartesi"
}

print("EURUSD kotasyon seansları:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Seans yok")
```

Bu örnekte haftanın her günü için **ilk kotasyon seansı (`session_index = 0`)** istenir.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Haftanın günlerinde gezinme

```python
for day_enum, day_name in days.items():
```

Kod, haftanın tüm günlerinde sırayla gezinir.

* `day_enum`, API çağrısında kullanılır
* `day_name` yalnızca biçimlendirilmiş çıktıda kullanılır

Her gün ayrı ayrı işlenir.

---

### 2️⃣ Kotasyon seansı isteme

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Bu adımda tek bir asenkron çağrı yapılır.

Metot şu soruyu yanıtlar:

> *Bu gün bu sembol için 0 indeksli bir kotasyon seansı var mı?*

Seans varsa:

* Başlangıç ve bitiş saatlerini içeren bir nesne döndürülür

Seans yoksa:

* Sunucu hata döndürür
* Denetim `except` bloğuna geçer

---

### 3️⃣ Seans saatinin biçimi

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Seansın başlangıç ve bitiş saatleri **günün başlangıcından itibaren geçen saniye sayısı** olarak döndürülür.

`HH:MM` biçimine dönüştürme işleminin tamamı uygulama kodunda yapılır.

API yalnızca ham saat değerlerini döndürür.

---

### 4️⃣ Seans bilgilerini görüntüleme

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Seans varsa:

* Haftanın günü görüntülenir
* Kotasyon aralığı görüntülenir

Bu işlem yalnızca verileri görüntülemek içindir.

---

### 5️⃣ Olmayan seansı ele alma

```python
except Exception:
    print(f"  {day_name:10s} Seans yok")
```

Belirtilen gün için `0` indeksli kotasyon seansı yoksa:

* İstisna yakalanır
* `Seans yok` mesajı görüntülenir

Seans bulunmaması normal bir durum olarak ele alınır.

---

## Özet

Bu örnekte `symbol_info_session_quote()`, işlem sembolüne ait kotasyon seanslarını almak için kullanılır.

Metot, haftanın belirtilen günü ve seans indeksi için başlangıç ve bitiş saatlerini döndürür. Günlerde gezinme, saatleri biçimlendirme ve seans bulunmaması durumunu ele alma mantığının tamamı uygulama kodundadır.
