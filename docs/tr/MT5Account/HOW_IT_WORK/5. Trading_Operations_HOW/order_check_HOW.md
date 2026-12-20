## order_check — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `order_check()` yöntemini kullanarak işlem isteğini sunucuya gerçekten göndermeden önce **gerçekleştirilebilir olup olmadığını doğrulamayı** gösterir.

Yöntem, *işlem öncesi doğrulama* aşamasında kullanılır ve temel bir soruya yanıt verir:

> "Sunucu, mevcut koşullarda bu işlemi şimdi kabul eder mi?"

Önemli: `order_check()` **işlem açmaz** ve **hesap durumunu değiştirmez**. Yalnızca doğrulama amacıyla kullanılır.

---

## Yöntem İmzası

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Önemli noktalar:

* yöntem asenkrondur
* neredeyse eksiksiz bir işlem isteğini kabul eder
* sunucu tarafında doğrulama yapar
* emir oluşturmaz ve fon ayırmaz

---

## 🧩 Kod Örneği — Birden Fazla Hacmi Kontrol Etme

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD BUY için hacimler kontrol ediliyor:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lot - "
                f"Teminat: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Serbest teminat: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lot - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Olası Hacimler Üzerinde Yineleme

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Burada kullanıcı kodu:

* olası pozisyon büyüklüklerini belirler
* hangilerinin kabul edilebilir olduğunu önceden bilemez
* `order_check()` yöntemini doğrulama aracı olarak kullanır

---

### 2️⃣ İşlem İsteği Oluşturma

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Önemli:

* istek yapısı gerçek bir emirle aynıdır
* kritik öneme sahip tüm parametreler ayarlanır
* bu, gerçek değil *planlanan* bir işlemdir

---

### 3️⃣ Emir Sunucu Tarafında Doğrulama

```python
result = await account.order_check(request)
```

Bu aşamada sunucu şunları kontrol eder:

* parametrelerin doğruluğunu
* fonların yeterliliğini
* aracı kurumun işlem kısıtlamalarını
* güncel piyasa koşullarını
* gerçekleştirme olanağını (doldurma türü, fiyat sapması)

Hesap durumu değişmez.

---

### 4️⃣ Doğrulama Sonucunu Analiz Etme

```python
result.mql_trade_check_result.returned_code
```

Yorumlama:

* `0` — emir gerçekleştirilebilir
* sıfırdan farklı değer — emir reddedilir

Ayrıca şunlar döndürülür:

* hesaplanan teminat
* işlem sonrasındaki serbest teminat
* ret nedenini açıklayan metin

---

### 5️⃣ Kabul Edilebilir Hacim Aralığını Belirleme

Hacimler üzerinde yineleme yapan kullanıcı kodu:

* kabul edilebilir en yüksek hacmi bulur
* ret yanıtının hangi noktada başladığını görür
* kısıtlamanın kesin nedenini öğrenir

Bu, gerçek işlemden önceki son aşamadır.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_check()`**:

* işlem isteğini sunucuda doğrular
* teknik doğrulama sonucunu döndürür
* işlem kararı vermez

**Kullanıcı kodu**:

* işlem parametrelerini oluşturur
* hacimler üzerinde yineleme yapar
* sonucu yorumlar
* emrin gönderilip gönderilmeyeceğine karar verir

---

## Özet

Bu örnek, işlem öncesindeki son güvenli adımı gösterir:

> **gerçekleştirilebilirliği kontrol et → sonucu analiz et → karar ver**

`order_check()` yöntemi, işlem öncesi titiz doğrulama için tasarlanmıştır ve özellikle hacmin dinamik olarak seçildiği otomatik işlemlerde **`order_send()` öncesinde** kullanılmalıdır.
