## account_info_string — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `account_info_string()` metoduyla **işlem hesabına ait bir metin özelliğinin** nasıl alınacağını gösterir.

Bu metot, MetaTrader’da metin olarak gösterilen değerleri almak için kullanılır: sunucu adı, hesap adı, hesap para birimi ve diğer metin parametreleri.

Metot **tek bir istek** gönderir ve **`str` türünde tek bir metin değeri** döndürür.

---

## Metot imzası

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `property_id`, **hangi metin özelliğinin** isteneceğini belirtir
* `deadline` ve `cancellation_event`, çağrının çalışma süresini kontrol eder
* Sonuç standart bir Python metni (`str`) olarak döndürülür

---

## 🧩 Kod örneği — Sunucu bağlantısını doğrulama

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server} sunucusuna bağlanıldı; beklenen sunucu: {expected_server}")
        return False

    print(f"[OK] Doğrulandı: {server} sunucusuna bağlanıldı")
    return True
```

Bu örnekte `account_info_string()` sunucu adını almak ve hesabın beklenen işlem ortamına bağlı olduğunu doğrulamak için kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Metin özelliği isteme

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Bu adımda hesaba ait tek bir metin özelliği istenir.

* `ACCOUNT_SERVER`, **hangi değerin alınacağını** belirtir
* Metot yanıtı asenkron olarak bekler
* Sonuç standart bir Python metnidir

Bu adımda yapılmayanlar:

* Metin içeriği doğrulanmaz
* Harf büyüklüğü/küçüklüğü dönüştürülmez
* Değer yorumlanmaz

Metot yalnızca terminalden aldığı metin değerini döndürür.

---

### 2️⃣ Alınan metinle çalışma

```python
if server.lower() != expected_server.lower():
```

Değer alındıktan sonra uygulamanın kendi mantığı devreye girer.

Bu örnekte:

* `server` — terminalden alınan gerçek sunucu adı
* `expected_server` — kullanıcının veya stratejinin beklediği sunucu adı

Karşılaştırmanın büyük/küçük harfe duyarlı olmaması için iki değer de küçük harfe dönüştürülür.

---

### 3️⃣ Doğrulama sonucuna göre hareket etme

```python
print(f"[WARNING] {server} sunucusuna bağlanıldı; beklenen sunucu: {expected_server}")
return False
```

Sunucu adı eşleşmezse:

* Uyarı mesajı yazdırılır
* Fonksiyon `False` döndürür

Bu, uygulama kodunda verilmiş bilinçli bir karardır. `account_info_string()` metodunun kendisi:

* Hangi sunucunun doğru kabul edildiğini bilmez
* Bağlantının geçerli olup olmadığına karar vermez

---

```python
print(f"[OK] Doğrulandı: {server} sunucusuna bağlanıldı")
return True
```

Sunucu adı eşleşirse:

* Onay mesajı yazdırılır
* Fonksiyon `True` döndürür

---

## Özet

Bu örnekte `account_info_string()`, metin türündeki hesap parametreleri için basit bir veri kaynağı olarak kullanılır.

Metot tek bir metin değeri döndürür; doğrulama mantığının ve sonuca göre yapılacakların tamamı metodu çağıran koddadır.
