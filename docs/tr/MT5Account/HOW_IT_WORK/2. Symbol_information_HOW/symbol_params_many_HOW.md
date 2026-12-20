## symbol_params_many — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_params_many()` metoduyla sayfalama kullanarak **tüm sembollerin parametrelerini** almayı gösterir.

`symbol_params_many()` metodu, birden fazla sembolün bilgilerini tek seferde toplu olarak almak için tasarlanmıştır. Sembol sayısı fazla olabileceğinden API **sayfalama** kullanır.

---

## Metot imzası

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* İstek parametreleri `SymbolParamsManyRequest` nesnesiyle gönderilir
* Sayfalama ayarları istekte belirtilir
* Metot her çağrıda tek bir veri sayfası döndürür

---

## 🧩 Kod örneği — Tüm sayfalarda gezinme

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Sayfa {page_number}: {len(data.symbol_infos)} sembol alındı")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Alınan toplam sembol sayısı: {len(all_symbols)}")
    return all_symbols
```

Bu örnekte `symbol_params_many()` metodu, tüm sayfaları sırayla almak için döngü içinde kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Sayfalama parametrelerini ayarlama

```python
page_number = 0
items_per_page = 100
```

* `page_number` sayfa numarasını belirtir (numaralandırma `0`’dan başlar)
* `items_per_page` sayfa başına alınacak en yüksek sembol sayısını belirler

Sayfa boyutunu kullanıcı, hız ile veri miktarı arasındaki dengeye göre belirler.

---

### 2️⃣ İsteği oluşturma

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Döngünün her adımında:

* Yeni bir istek nesnesi oluşturulur
* Nesneye geçerli sayfanın parametreleri atanır

Metot sayfalama durumunu saklamaz; sayfaların yönetiminin tamamı uygulama kodundadır.

---

### 3️⃣ Tek bir veri sayfasını alma

```python
data = await account.symbol_params_many(request)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Sunucu bir sayfalık sembol verisi döndürür
* Yanıt şunları içerir:

  * Geçerli sayfanın sembol parametrelerinin listesi
  * Sembollerin toplam sayısı (`symbols_total`)

---

### 4️⃣ Sonuçları biriktirme

```python
all_symbols.extend(data.symbol_infos)
```

Alınan veriler genel listeye eklenir.

API sayfaları otomatik olarak birleştirmez; bu işlem uygulama kodunda elle yapılır.

---

### 5️⃣ Döngüden çıkma koşulları

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Döngü şu durumda sona erer:

* Toplanan sembol sayısı toplam sayıya ulaştığında

---

```python
if len(data.symbol_infos) == 0:
    break
```

Ek güvenlik kontrolü:

* Sunucu boş bir sayfa döndürdüyse
* Yeni istek göndermeye gerek yoktur

---

### 6️⃣ Sonraki sayfaya geçme

```python
page_number += 1
```

Geçerli sayfa işlendikten sonra numara artırılır ve döngü devam eder.

---

## Düşük seviyeli metodun rolü

Sorumluluk sınırı nettir:

**`symbol_params_many()`**:

* Sembol parametrelerinin tek bir sayfasını döndürür
* Toplam sembol sayısını bildirir
* Sayfalamayı yönetmez
* Verileri birleştirmez

**`get_all_symbols()`**:

* Sayfa numaralarını yönetir
* Sonuçları biriktirir
* Sonlandırma koşullarını belirler
* Son listeyi oluşturur

---

## Özet

Bu örnek, sayfalı düşük seviyeli metotlarla çalışmanın standart yaklaşımını gösterir:

> **sayfayı iste → veriyi işle → koşulları kontrol et → sonraki sayfayı iste**

`symbol_params_many()` metodu verilere sayfalar hâlinde erişim sağlar; gezinme ve verileri birleştirme mantığının tamamı uygulama kodunda uygulanır.
