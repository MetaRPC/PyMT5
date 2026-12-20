## account_info_double — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `account_info_double()` metodunu kullanarak **hesaba ait belirli bir sayısal özelliğin** nasıl alınacağını gösterir.

Bu metot; bakiye, özkaynak veya teminat seviyesi gibi kayan noktalı sayı olarak tutulan **tek bir hesap değerini** almak için kullanılır.

Metot **tek bir istek** gönderir ve **`float` türünde tek bir değer** döndürür.

Metot verileri birleştirmez, doğrulama yapmaz ve işlem mantığı yürütmez.

Kısacası:

> Metot yalnızca *"bu sayısal hesap özelliğini getir"* isteğinde bulunur
> ve sonucu standart bir Python `float` değeri olarak döndürür.

---

## Metot imzası

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Önemli noktalar:**

* Metot **asenkron** çalışır ve `await` ile çağrılmalıdır.
* `property_id`, hesap özelliklerinden **hangisinin** isteneceğini belirtir.
* `deadline` ve `cancellation_event`, **çağrının ne kadar süreceğini** kontrol eder.
* Döndürülen değer standart bir Python `float` değeridir.

---

## 🧩 Kod örneği — İşlem öncesinde teminat seviyesini kontrol etme

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Teminat seviyesi: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Teminat seviyesi {margin_level:.2f}%, gereken en düşük seviye olan {min_level:.2f}% değerinin altında"
        )

    return True
```

Bu örnekte `account_info_double()`, işlem açmadan önce yapılan basit bir güvenlik kontrolünün **temel bileşeni** olarak kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Metodun çağrılması

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Bu satır, tek bir sayısal hesap özelliği için **bir istek** gönderir.

* `ACCOUNT_MARGIN_LEVEL`, **hangi değerin alınacağını** belirtir
* metot terminalin yanıtını asenkron olarak bekler
* işlem başarılı olursa `float` türünde bir değer döndürülür

Bu aşamada:

* doğrulama yapılmaz
* değer yorumlanmaz
* sayı, terminalden geldiği şekliyle döndürülür

---

### 2️⃣ Dönen değerle çalışma

```python
print(f"Teminat seviyesi: {margin_level:.2f}%")
```

Dönen değer standart bir **Python sayısıdır**.

* protobuf nesnesi içermez
* iç içe yapılar içermez
* ek veri ayrıştırması gerektirmez

Bu değer hesaplamalarda, kayıtlarda veya koşullarda hemen kullanılabilir.

---

### 3️⃣ İş mantığını uygulama

```python
if margin_level < min_level:
    raise ValueError(...)
```

Sayısal değer alındıktan sonra **uygulamanın kendi iş mantığı** devreye girer.

Bu örnekte:

* `margin_level`, `account_info_double()` metodunun döndürdüğü değerdir
* `min_level`, strateji veya risk yönetimi mantığında belirlenen eşik değerdir

Kod iki sayıyı karşılaştırıp karar verir:

* teminat seviyesi kabul edilebilir eşiğin altındaysa yürütme durdurulur
* koşul sağlanırsa fonksiyon başarıyla tamamlanır

Sorumluluk sınırını doğru anlamak önemlidir:

* `account_info_double()` **yalnızca bir sayı döndürür**
* değeri karşılaştırmak, yorumlamak ve sonuca göre hareket etmek **API’nin kapsamına girmez**

Düşük seviyeli metotlar tam da bu şekilde kullanılmalıdır: kendi strateji mantığınızı üzerine kurabileceğiniz bir veri kaynağı olarak.

---

## Bu metot ne yapar

* **Tek bir sayısal hesap özelliği** ister
* **Tek bir asenkron çağrı** yapar
* **`float` türünde tek bir değer** döndürür

Yaygın kullanım alanları:

* bakiyeyi kontrol etme
* özkaynağı izleme
* teminatı ve kullanılabilir teminatı kontrol etme
* risk yönetimi koşulları


---

## Özet

* `account_info_double()`, sayısal hesap özelliklerini alan **düşük seviyeli bir getter** metodudur.
* Her çağrıda **tam olarak tek bir özellik** alır.
* Metot kullanıma hazır, standart bir Python `float` değeri döndürür.
* Karar verme mantığının tamamı metodu çağıran koddadır.
