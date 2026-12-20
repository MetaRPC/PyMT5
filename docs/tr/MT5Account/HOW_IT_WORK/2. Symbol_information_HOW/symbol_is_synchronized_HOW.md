## symbol_is_synchronized — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_is_synchronized()` metoduyla **sembolün kullanıma hazır olup olmadığını** belirlemeyi ve bu metoda dayanarak sembolün sunucuyla senkronize olmasını beklemeyi gösterir.

Sembol senkronizasyonu şu anlama gelir:

* Terminal enstrümana ait verileri yüklemiştir
* Sembol kotasyon, seans ve tick verilerini almak için kullanılabilir durumdadır

Senkronizasyon tamamlanmadan önce birçok piyasa metodu boş veya hatalı veri döndürebilir.

---

## Metot imzası

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `symbol` — işlem sembolünün adı
* Metot, senkronizasyon durumunu belirten bir nesne döndürür
* Metot senkronizasyonu başlatmaz; yalnızca mevcut durumu bildirir

---

## 🧩 Kod örneği — Sembolün senkronize olmasını bekleme

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} zaten senkronize")
        return True

    print(f"{symbol} seçiliyor...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol}, {attempt + 1} denemeden sonra senkronize oldu")
            return True

        print(f"Deneme {attempt + 1}/{max_retries}: bekleniyor...")

    print(f"{symbol}, {max_retries} denemeden sonra senkronize edilemedi")
    return False
```

Bu örnek tipik bir yaklaşımı gösterir: **kontrol et → başlat → bekle → yeniden kontrol et**.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Mevcut senkronizasyon durumunu kontrol etme

```python
result = await account.symbol_is_synchronized(symbol)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Sunucu, sembolün senkronize olup olmadığını bildirir
* Sonuç `result.synchronized` alanında bulunur

Değer `True` ise başka işlem yapmaya gerek yoktur.

---

### 2️⃣ Sembolü terminalde seçme

```python
await account.symbol_select(symbol, True)
```

Sembol henüz senkronize değilse:

* Sembol zorla seçilir (Market Watch listesine eklenir)
* Böylece sembolün verileri yüklenmeye başlar

Dikkat edilmesi gerekenler: synchronization does not happen instantly.

---

### 3️⃣ Bekleyerek tekrar kontrol etme

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Bekleme süresi kademeli olarak artırılır:

* İlk deneme — 0,5 saniye sonra
* Sonraki denemelerde bekleme süresi giderek artar

Bu, sunucunun veri yüklemesini tamamlamasına zaman tanır.

---

### 4️⃣ Bekledikten sonra sonucu kontrol etme

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Her beklemeden sonra:

* Durum yeniden kontrol edilir
* Senkronizasyon tamamlandıysa fonksiyon `True` döndürür

---

### 5️⃣ Başarısız senkronizasyonu ele alma

```python
print(f"{symbol}, {max_retries} denemeden sonra senkronize edilemedi")
return False
```

Tüm denemelere rağmen sembol senkronize olmazsa:

* Kullanılamaz kabul edilir
* Sembol üzerinde başka işlem yapılmaz

---

## Düşük seviyeli metodun rolü

Sorumluluk sınırı nettir:

**`symbol_is_synchronized()`**:

* Sembolün mevcut senkronizasyon durumunu bildirir
* Veri yüklemeyi başlatmaz
* Senkronizasyonun tamamlanmasını beklemez

**`ensure_symbol_synchronized()`**:

* Senkronizasyon yoksa ne yapılacağına karar verir
* Sembolün seçilmesini başlatır
* Bekleme ve yeniden deneme mantığını uygular
* Son kararı verir

---

## Özet

Bu örnek, düşük seviyeli API’de durumlarla çalışmanın tipik yaklaşımını gösterir:

> **durumu kontrol et → eylemi başlat → yeniden kontrol et → karar ver**

`symbol_is_synchronized()` metodu yalnızca mevcut durum bilgisini sağlar; senkronizasyon sürecini bekleme ve yönetme mantığının tamamı uygulama kodunda gerçekleştirilir.
