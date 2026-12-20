## symbols_total — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbols_total()` metoduyla **işlem sembollerinin sayısını** almayı ve bu sayıya göre Market Watch kullanımını hesaplamayı gösterir.

`symbols_total()` metodu yalnızca sayısal bir değer, yani toplam sembol sayısını döndürür. Analiz ve yorumlama işlemlerinin tamamı uygulama kodunda yapılır.

---

## Metot imzası

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `selected_only=True` — yalnızca Market Watch’taki sembolleri say
* `selected_only=False` — sunucuda bulunan tüm sembolleri say
* Metot, `total` sayısal değerini içeren bir nesne döndürür

---

## 🧩 Kod örneği — Market Watch kullanımını hesaplama

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch kullanımı:")
    print(f"  {total} sembolün {used} tanesi kullanılıyor ({usage_pct:.1f}%)")

    return result
```

Bu örnekte toplam sembol sayısını ve Market Watch’a eklenmiş sembol sayısını karşılaştırmak için metot farklı parametrelerle iki kez çağrılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Toplam sembol sayısını alma

```python
all_data = await account.symbols_total(selected_only=False)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Sunucu, platformda bulunan tüm sembollerin sayısını döndürür
* Değer `all_data.total` alanında bulunur

---

### 2️⃣ Market Watch’taki sembol sayısını alma

```python
mw_data = await account.symbols_total(selected_only=True)
```

Metot burada farklı bir veri kümesi için yeniden kullanılır:

* Yalnızca Market Watch’a eklenmiş semboller sayılır
* Sonuç `mw_data.total` alanında döndürülür

---

### 3️⃣ Sayısal değeri almas

```python
total = all_data.total
used = mw_data.total
```

Bu aşamada:

* API artık kullanılmaz
* Python’da sayılarla standart işlemler yapılır

---

### 4️⃣ Kullanım yüzdesini hesaplama

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Uygulama kodu:

* Sıfıra bölme hatasını önler
* Market Watch’a eklenmiş sembollerin yüzdesini hesaplar

---

### 5️⃣ Sonucu oluşturma

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` metodu yalnızca sayı döndürür; sonuç yapısının tamamı uygulama tarafında oluşturulur.

---

## Düşük seviyeli metodun rolü

Sorumluluk sınırı nettir:

**`symbols_total()`**:

* Sembol sayısını döndürür
* Değerleri karşılaştırmaz
* Yüzde hesaplamaz
* Sonuç çıkarmaz

**`calculate_mw_usage()`**:

* Metodu farklı parametrelerle çağırır
* Sonuçları karşılaştırır
* Hesaplamaları yapar
* İstatistikleri oluşturur

---

## Özet

Bu örnek, düşük seviyeli API ile çalışırken kullanılan basit ama önemli bir yaklaşımı gösterir:

> **sayısal değerleri al → hesapla → sonucu yorumla**

`symbols_total()` metodu temel verileri sağlar; analiz ve sonuç çıkarma işlemlerinin tamamı uygulama kodunda kalır.
