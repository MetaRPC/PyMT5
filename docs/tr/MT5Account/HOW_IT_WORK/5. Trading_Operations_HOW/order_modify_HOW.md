## order_modify — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `order_modify()` yöntemini kullanarak **mevcut bir emrin parametrelerini değiştirmeyi**, özellikle de **bekleyen emrin giriş fiyatını güncellemeyi** gösterir.

Şu noktaları anlamak önemlidir:

* emir **zaten vardır**
* bir `ticket` değeri vardır
* yöntem **yeni emir oluşturmaz**
* yöntem **pozisyon açmaz**

Daha önce verilen bir emri güncel piyasa koşullarına uyarlamak gerektiğinde kullanılır.

---

## Yöntem İmzası

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Önemli noktalar:

* yöntem asenkrondur
* gerçek bir işlem gerçekleştirir
* `ticket` üzerinden mevcut bir emirle çalışır
* **yalnızca açıkça belirtilen parametreleri** değiştirir

---

## 🧩 Kod Örneği — Bekleyen Emrin Fiyatını Değiştirme

```python
# Enstrümanın güncel fiyatını al
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Yeni fiyatı hesapla (piyasa fiyatının 15 pip altı)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Emir değişikliği isteğini oluştur
request = OrderModifyRequest(
    ticket=789012,      # mevcut bekleyen emrin ticket değeri
    stop_loss=0,        # SL değiştirilmeyecek
    take_profit=0,      # TP değiştirilmeyecek
    price=new_price     # yeni giriş fiyatı
)

result = await account.order_modify(request)
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Güncel Piyasa Fiyatını Alma

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Bu adımda:

* sembolün son tick verisi istenir
* güncel Bid fiyatı kullanılır
* API işlem mantığı olmadan yalnızca piyasa verilerini döndürür

Yeni emir fiyatı bu fiyat temel alınarak hesaplanır.

---

### 2️⃣ Bekleyen Emir İçin Yeni Fiyatı Hesaplama

```python
new_price = current_bid - (15 * pip_size)
```

Bu, kullanıcı tarafındaki işlem mantığıdır:

* emir, güncel fiyatın altına taşınır
* BUY LIMIT için tipik bir senaryodur
* kaydırma miktarı (15 pip) strateji tarafından belirlenir

API bu adıma katılmaz.

---

### 3️⃣ OrderModifyRequest Oluşturma

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Önemli noktalar:

* `ticket` — değiştirilen emrin kimliği
* **yalnızca `price` parametresi değiştiriliyor**
* SL ve TP parametrelerinin değiştirilmeyeceği açıkça belirtilir

`order_modify()` yöntemi varsayımda bulunmaz ve gönderilmeyen parametreleri değiştirmez.

---

### 4️⃣ Değişiklik Komutunu Gönderme

```python
result = await account.order_modify(request)
```

Bu aşamada:

* sunucuya işlem komutu gönderilir
* sunucu yeni fiyatın geçerliliğini kontrol eder
* aracı kurum kısıtlamaları ve işlem kuralları dikkate alınır

Emir değiştirilir veya işlem isteği reddedilir.

---

### 5️⃣ İşlem Sonucu

Yanıt şunları içerir:

* işlemin gerçekleştirme kodunu
* sonuç açıklamasını
* güncellenmiş emir bilgilerini

Sonuç, kullanıcı kodunda **mutlaka kontrol edilmelidir**.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_modify()`**:

* emir değişikliği isteğini kabul eder
* değişiklikleri sunucuda uygulamaya çalışır
* teknik sonucu döndürür
* işlem mantığını hesaplamaz

**Kullanıcı kodu**:

* emrin ne zaman ve neden değiştirileceğine karar verir
* yeni fiyatı hesaplar
* değiştirilecek parametreleri seçer
* işlem sonucunu analiz eder

---

## Özet

`order_modify()` yöntemi, **mevcut emir parametrelerini hassas biçimde değiştirmek** için kullanılır.

Doğru kullanım akışı:

> **piyasa verilerini al → yeni parametreleri hesapla → değişiklik isteğini gönder → sonucu kontrol et**

Otomatik işlem stratejilerinde bekleyen emirleri dinamik olarak yönetmek için temel bir araçtır.
