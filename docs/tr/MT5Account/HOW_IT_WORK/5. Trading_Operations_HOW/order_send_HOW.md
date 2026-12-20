## order_send — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `order_send()` yöntemini kullanarak **bir işlem emrini gerçekten sunucuya göndermeyi**, sonucu işlemeyi ve yeniden deneme mantığını gösterir.

`order_send()` yöntemi, tüm işlem zincirinin kilit noktasıdır:

* öncesinde hesaplamalar ve kontroller yapılır
* sonrasında hesap durumu değişebilir

İşlem kararı bu noktada eyleme dönüşür.

---

## Yöntem İmzası

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Önemli noktalar:

* yöntem asenkrondur
* gerçek bir işlem gerçekleştirir
* emri sunucuya gönderir
* gerçekleştirme sonucunu döndürür

---

## 🧩 Kod Örneği — Yeniden Deneme Mantığıyla Emir Gönderme

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Yeniden denemeli emir",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Emir {attempt}. denemede gerçekleştirildi")
        print(f"İşlem (Deal): #{result.deal}, Fiyat: {result.price}")
        break
    else:
        print(f"[FAILED] Kod: {result.returned_code}")
        print(f"Neden: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ İşlem İsteğini Oluşturma

```python
request = OrderSendRequest(...)
```

Bu aşamada:

* eksiksiz bir işlem emri oluşturulur
* gerekli tüm parametreler belirtilir
* istek, planlanan işlemi tümüyle tanımlar

Gerçek işlemlerde de aynı nesne kullanılır.

---

### 2️⃣ Emri Sunucuya Gönderme

```python
result = await account.order_send(request)
```

Her çağrıda:

* istek işlem sunucusuna gönderilir
* sunucu emri gerçekleştirmeye çalışır
* gerçekleştirme sonucu döndürülür

Önemli: istisna oluşmaması, işlemin **başarılı olduğu anlamına gelmez**.

---

### 3️⃣ Gerçekleştirme Sonucunu Kontrol Etme

```python
result.returned_code
```

Dönüş kodu, işlemin sonucunu belirler:

* `10009` — emir başarıyla gerçekleştirildi
* diğer tüm değerler — istek reddedildi

Sunucu ayrıca şunları döndürür:

* gerçekleşme numarasını (`deal`)
* gerçekleştirme fiyatını (`price`)
* ret nedenini açıklayan metni

---

### 4️⃣ Yeniden Deneme Mantığı

```python
for attempt in range(...)
```

Yeniden deneme mantığının **tamamı kullanıcı kodunda uygulanır**:

* API otomatik olarak yeniden deneme yapmaz
* kaç kez deneneceğine kullanıcı karar verir
* denemeler arasında beklenir

Bu, değişen piyasa koşullarına uyum sağlamayı mümkün kılar.

---

### 5️⃣ Döngünün Tamamlanması

Döngü şu durumlarda sona erer:

* emir başarıyla gerçekleştirildiğinde
* veya tüm denemeler tamamlandığında

Her iki durumda da işlem sonucunu kullanıcı kodu kesin olarak öğrenir.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_send()`**:

* işlem emrini gönderir
* emri sunucuda gerçekleştirmeye çalışır
* teknik sonucu döndürür
* başarıyı garanti etmez
* yeniden deneme yapmaz

**Kullanıcı kodu**:

* işlem kararını oluşturur
* yeniden deneme stratejisini belirler
* sonucu analiz eder
* tekrarlanan gönderimlerin riskini yönetir

---

## Özet

`order_send()` yöntemi, işlem zincirinin son adımıdır:

> **hesaplama → doğrulama → gönderim → sonuç**

Doğru kullanım her zaman şunları gerektirir:

* `returned_code` değerini kontrol etmeyi
* ret yanıtlarını işlemeyi
* yeniden denemeleri bilinçli biçimde yönetmeyi

Bu yaklaşım, gerçek piyasa koşullarında işlem sistemlerini sağlam ve öngörülebilir kılar.
