## account_info_integer — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `account_info_integer()` metodunu kullanarak **tamsayı türündeki hesap özelliklerinin** nasıl alınacağını gösterir.

Bu metot, MetaTrader’da tamsayı olarak gösterilen değerleri almak için kullanılır: işlem izni, kaldıraç oranı, hesap giriş numarası, işlem modu ve diğer bayraklar ya da parametreler.

`account_info_double()` metodundan farklı olarak bu metot her zaman **tamsayı (`int`)** döndürür.

---

## Metot imzası

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Önemli noktalar:**

* Metot asenkron çalışır ve `await` ile çağrılır.
* `property_id`, hesapta bulunan **hangi tamsayı özelliğinin** isteneceğini belirtir.
* `deadline` ve `cancellation_event`, çağrının çalışma süresini kontrol eder.
* Sonuç standart bir Python `int` değeri olarak döndürülür.

---

## 🧩 Kod örneği — İşlem öncesinde hesabı doğrulama

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hesapta işlem yapma izninin olup olmadığını kontrol et
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Bu hesapta işlem yapma izni kapalı")
        return False

    # Kaldıraç ayarının doğru olup olmadığını kontrol et
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Kaldıraç ayarı geçersiz")
        return False

    print(f"[OK] Hesap işlem yapmaya hazır (Kaldıraç: 1:{leverage})")
    return True
```

Bu örnekte `account_info_integer()`, hesabın işlem yapmaya hazır olup olmadığını temel düzeyde doğrulamak için gereken **bayrakları ve parametreleri** sağlar.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ İşlem iznini kontrol etme

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Burada işlem yapmaya izin verilip verilmediğini gösteren bir bayrak olan tamsayı türündeki tek bir hesap özelliği istenir.

* metot asenkron bir çağrı yapar
* dönen değer tamsayı (`int`) türündedir

Uygulamada bu değer, mantıksal bir bayrak gibi kullanılır:

* `0` — işlem yapma izni kapalıdır
* sıfırdan farklı değer — işlem yapmaya izin vardır

Metodun kendisi bu değeri **yorumlamaz**; yalnızca sayıyı döndürür.

---

### 2️⃣ Değeri uygulama mantığında kullanma

```python
if not trade_allowed:
    print("[ERROR] Bu hesapta işlem yapma izni kapalı")
    return False
```

Bu aşamada uygulamanın kendi mantığı devreye girer:

* `account_info_integer()` metodundan alınan değer bir koşulda kullanılır
* işlem yapma izni kapalıysa fonksiyonun çalışması sonlandırılır

Bu karar tamamen **düşük seviyeli API’nin sorumluluğu dışındadır**.

---

### 3️⃣ Kaldıracı kontrol etme

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Burada aynı metot, farklı bir `property_id` ile ikinci kez çağrılır.

Dikkat edilmesi gerekenler:

* her çağrıda **tam olarak tek bir özellik** istenir
* metot değerleri önbelleğe almaz
* her değer ayrı ayrı alınır

---

### 4️⃣ Kontrolü uygulama

```python
if leverage < 1:
    print("[ERROR] Kaldıraç ayarı geçersiz")
    return False
```

Alınan değer doğrudan kullanılır:

* beklenen eşikle karşılaştırılır
* değer beklenen aralıkta değilse yürütme durdurulur

Önceki örnekte olduğu gibi:

* metot hangi kaldıraç oranının kabul edilebilir olduğunu bilmez
* değeri yorumlamak, metodu çağıran kodun sorumluluğundadır

---

## Özet

Bu örnekte `account_info_integer()`, tamsayı türündeki hesap parametreleri için basit bir veri kaynağı olarak kullanılır.

Metot farklı `property_id` değerleriyle birden çok kez çağrılır; karar verme mantığının tamamı döndürülen değerler üzerine kurulur.

Bu yaklaşım şunları sağlar:

* veri almayı yorumlamadan ayırma
* düşük seviyeli API’yi farklı stratejilerde yeniden kullanma
* işlem mantığının davranışını açıkça kontrol etme
