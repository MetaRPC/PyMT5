## account_summary — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `account_summary()` metoduyla **işlem hesabı özetinin** nasıl alınacağını gösterir.

Tek bir değer döndüren `account_info_*` metotlarının aksine `account_summary()`, **birbiriyle ilişkili birden fazla hesap parametresine aynı anda** ihtiyaç duyulduğunda kullanılır.

Metot **tek bir istek** gönderir ve önceden bir araya getirilmiş hesap durumu verilerini içeren bir nesne döndürür.

---

## Metot imzası

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `deadline` ve `cancellation_event` parametreleri çağrının çalışma süresini kontrol eder
* Metot `property_id` kabul etmez; çünkü tek bir alan yerine **birden fazla değer** döndürür

---

## 🧩 Kod örneği — İşlem riskini değerlendirme

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Risk etkenlerini hesapla
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risk düzeyini belirle
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Mevcut zararı kontrol et
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk değerlendirmesi: {risk}")
    print(f"  Kaldıraç: 1:{leverage}")
    print(f"  Bakiye: ${balance:.2f}")
    print(f"  Özkaynak: ${equity:.2f}")

    return risk
```

Bu örnekte `account_summary()`, hesabın güncel durumunu almak ve işlem risk düzeyini değerlendirmek için kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Hesap özeti verilerini alma

```python
summary = await account.account_summary()
```

Bu adımda tek bir asenkron çağrı yapılır.

* Metot hesap durumunun tamamını ister
* Sonuç bir `summary` nesnesidir
* Tek tek alanları okumak için API’ye tekrar tekrar çağrı yapmak gerekmez

Bu satırdan sonra gerekli tüm veriler yerel olarak kullanılabilir.

---

### 2️⃣ Özetteki değerleri çıkarma

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Bu aşamada sunucuyla iletişim kurulmaz.

* `summary`, standart bir Python nesnesidir
* Değerlere özellikler üzerinden erişilir
* Alanları okumak yerel bir işlemdir

Her satır, önceden alınmış hesap durumu anlık görüntüsünden gereken parametreyi çıkarır.

---

### 3️⃣ Kaldıraç oranına göre ilk risk değerlendirmesi

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Risk değerlendirmesine yönelik uygulama mantığı burada başlar.

* Yalnızca kaldıraç değeri kullanılır
* Eşik değerler belirlenir
* Başlangıç risk düzeyi seçilir

Bu eşikler kullanıcının uygulama mantığına aittir ve API’nin çalışmasıyla ilgili değildir.

---

### 4️⃣ Mevcut zarar için ek kontrol

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

İkinci kontrol, ilk değerlendirmeyi tamamlar.

* Güncel özkaynak bakiyeyle karşılaştırılır
* Zarar belirtilen eşiği aşarsa risk düzeyi yükseltilir

Burada özel bir kural olmadan standart aritmetik karşılaştırma yapılır.

---

### 5️⃣ Sonucu yazdırma ve döndürme

```python
print(f"Risk değerlendirmesi: {risk}")
...
return risk
```

Fonksiyonun sonunda:

* Son risk değerlendirmesi yazdırılır
* Risk düzeyini belirten bir metin değeri döndürülür

Bu sonuçla daha sonra ne yapılacağına metodu çağıran kod karar verir.

---

## Özet

Bu örnekte `account_summary()`, **hesap durumu anlık görüntüsünün** kaynağı olarak kullanılır.

Tek bir API çağrısı birbiriyle ilişkili bir dizi parametre döndürür. Ardından analiz ve karar verme mantığının tamamı, sunucuya ek istek göndermeden yerel olarak çalışır.
