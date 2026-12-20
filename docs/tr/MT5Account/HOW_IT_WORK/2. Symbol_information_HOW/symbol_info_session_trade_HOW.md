## symbol_info_session_trade — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_session_trade()` metoduyla **şu anda sembolde işlem yapmaya izin olup olmadığının** nasıl belirleneceğini gösterir.

Kotasyon seanslarından farklı olarak işlem seansları şu soruyu yanıtlar:

> *Şu anda bu sembolde **işlem açıp kapatabilir misiniz**?*

Bu, emir göndermeden önce yapılan tipik bir güvenlik kontrolüdür.

---

## Metot imzası

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `symbol` — işlem sembolünün adı
* `day_of_week` — işlem seansının kontrol edileceği haftanın günü
* `session_index` — gün içindeki işlem seansının indeksi (`0`’dan başlar)
* Metot, işlem seansının başlangıç ve bitiş saatlerini içeren bir nesne döndürür

---

## 🧩 Kod örneği — Şu anda işlem yapılmasına izin olup olmadığını kontrol etme

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Pazar
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

Bu örnekte metot, şu anda **tek bir işlem seansını** kontrol etmek için kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Haftanın gününü belirleme

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Burada API çağrısı için gerekli veriler hazırlanır.

* `datetime.weekday()`, `0` (Pazartesi) ile `6` (Pazar) arasında bir sayı döndürür
* MT5’teki `DayOfWeek` enum’u şu değerleri kullanır:

  * `0` — Pazar
  * `1` — Pazartesi
  * …

Kod, değeri `symbol_info_session_trade()` metodunun beklediği biçime dönüştürür.

---

### 2️⃣ İşlem seansı isteme

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Bu adımda tek bir asenkron çağrı yapılır.

Metot şu soruyu yanıtlar:

> *Bu gün bu sembol için 0 indeksli bir işlem seansı var mı?*

Seans varsa:

* İşlem seansının başlangıç ve bitiş saatlerini içeren bir nesne döndürülür

Seans yoksa:

* Sunucu hata döndürür
* denetim `except` bloğuna geçer

---

### 3️⃣ Geçerli saati API biçimine dönüştürme

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

İşlem seansı saati **günün başlangıcından itibaren geçen saniye sayısı** olarak döndürülür.

Geçerli saati seans sınırlarıyla doğru karşılaştırmak için aynı biçime dönüştürülür.

---

### 4️⃣ Saat aralığının eşleşip eşleşmediğini kontrol etme

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Örnekteki temel kontrol budur.

* Geçerli saat işlem seansının içindeyse
* işlem yapılmasına izin olduğu kabul edilir

Geçerli saat bu aralığın dışındaysa işlem yapılamaz.

---

### 5️⃣ İşlem seansının bulunmamasını ele alma

```python
except Exception:
    return False
```

Aşağıdaki durumlardan biri gerçekleşirse:

* işlem seansı yoksa
* o gün işlem yapılmıyorsa
* belirtilen seans indeksi bulunmuyorsa

Fonksiyon `False` döndürür.

İşlem seansı bulunmaması normal bir durum olarak ele alınır.

---

## Özet

Bu örnekte `symbol_info_session_trade()`, şu anda sembolde işlem yapılmasına izin olup olmadığını kontrol etmek için kullanılır.

Metot tek bir işlem seansının saat sınırlarını döndürür. Geçerli saati belirleme, karşılaştırma ve sonucu yorumlama mantığının tamamı uygulama kodunda yürütülür.
