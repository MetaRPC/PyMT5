## order_close — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `order_close()` yöntemini kullanarak **açık bir işlem pozisyonunu gerçekten kapatmayı** gösterir.

Hesaplama ve doğrulama yöntemlerinden farklı olarak `order_close()`, şu sonuçları doğuran **gerçek bir işlem** başlatır:

* hesap durumunu değiştirir
* pozisyonu kapatır
* finansal sonucu kesinleştirir

Bu yöntem, pozisyon zaten açık olduğunda ve `ticket` değeri bilindiğinde kullanılır.

---

## Yöntem İmzası

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Önemli noktalar:

* yöntem asenkrondur
* bir işlem gerçekleştirir
* belirli bir ticket ile çalışır
* gerçekleştirme sonucunu döndürür

---

## 🧩 Kod Örneği — Pozisyonun Tamamını Kapatma

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = pozisyonun tamamını kapat
    slippage=20      # kabul edilebilir azami fiyat kayması
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Pozisyon kapatıldı")
else:
    print(f"[FAILED] Kod: {result.returned_code}")
    print(f"Açıklama: {result.returned_code_description}")
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Pozisyon Ticket Değerini Belirtme

```python
ticket=123456
```

Ticket, pozisyonu benzersiz şekilde tanımlar:

* yöntem pozisyonu otomatik olarak aramaz
* önceden var olup olmadığını kontrol etmez
* ticket değerinin doğruluğundan kullanıcı sorumludur

Ticket değeri yanlışsa sunucu hata döndürür.

---

### 2️⃣ `volume = 0` ile Pozisyonun Tamamını Kapatma

```python
volume=0
```

Parametrenin özelliği:

* `0`, **pozisyonun tamamını kapat** anlamına gelir
* sunucu güncel pozisyon hacmini kendisi belirler
* gerçek hacmi bilmek gerekmez

`volume > 0` belirtirseniz **kısmi kapatma** yapılır.

---

### 3️⃣ Fiyat Kaymasını Kontrol Etme

```python
slippage=20
```

Bu parametre şunları belirler:

* kabul edilebilir azami fiyat sapmasını
* olumsuz gerçekleştirmeye karşı korumayı
* API mantığını değil, işlem kısıtlamasını

Fiyat kabul edilebilir aralığın dışına çıkarsa kapatma isteği reddedilebilir.

---

### 4️⃣ İşlemi Gerçekleştirme

```python
result = await account.order_close(request)
```

Bu aşamada:

* sunucuya işlem komutu gönderilir
* pozisyon piyasa fiyatından kapatılmaya çalışılır
* hesap durumu değişebilir

İşlem sonucunu etkilediği için bu **risk taşıyan bir işlemdir**.

---

### 5️⃣ Gerçekleştirme Sonucunu Kontrol Etme

```python
result.returned_code
```

Dönüş kodu, işlemin sonucunu belirler:

* `10009` — işlem başarıyla gerçekleştirildi
* diğer tüm değerler — istek reddedildi

Ayrıca ret nedenini açıklayan bir metin döndürülür.

Sonucu kontrol etmek, yöntemin doğru kullanımının zorunlu bir parçasıdır.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_close()`**:

* pozisyonu kapatma komutunu gönderir
* komutu sunucuda gerçekleştirmeye çalışır
* teknik sonucu döndürür

**Kullanıcı kodu**:

* kapatılacak pozisyonu seçer
* kapatılacak hacmi belirler
* kabul edilebilir fiyat kaymasını belirler
* sonucu analiz eder
* sonraki kararları verir

---

## Özet

`order_close()` yöntemi, **pozisyonu açıkça ve kontrollü biçimde kapatmak** için kullanılır.

Doğru kullanım akışı:

> **isteği oluştur → gönder → sonucu kontrol et → sonraki adımı uygula**

Bu yöntem; otomatik işlem sistemleri, risk yönetimi ve piyasadan çıkış stratejileri için temel yapı taşlarından biridir.
