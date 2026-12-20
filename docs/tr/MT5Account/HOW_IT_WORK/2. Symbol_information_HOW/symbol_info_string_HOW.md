## symbol_info_string — nasıl çalışır (SYMBOL_PATH)

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_string()` metoduyla sembolün metin özelliğini almayı ve bunu uygulama kodunda ayrıştırmayı gösterir.

Örnekte, sembolün MetaTrader terminalindeki Market Watch hiyerarşisindeki konumunu belirten `SYMBOL_PATH` özelliği kullanılır.

---

## Metot imzası

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `symbol` — işlem sembolünün adı
* `property`, sembole ait hangi metin özelliğinin alınacağını belirtir
* Metot, metin türündeki özellik değerini içeren bir nesne döndürür

---

## 🧩 Kod örneği — Sembol yolunu alma ve ayrıştırma

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Sembol yolu: {path}")
print(f"Hiyerarşi: {' > '.join(folders)}")
```

Bu örnekte `symbol_info_string()` metodu sembol yolunu almak için kullanılır; ardından metin ayrı düzeylere ayrıştırılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Sembolün metin özelliğini isteme

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Sembol adı ve metin özelliğinin türü terminale gönderilir
* Bir yanıt nesnesi döndürülür

Metot değeri yorumlamaz; yalnızca sembolle ilişkili metni döndürür.

---

### 2️⃣ Değeri alma

```python
path = result.value
```

Burada:

* `result.value` — standart Python metni
* Örnek değer:

```
Forex\\Majors\\EURUSD
```

Bu satırdan sonra API ile iş tamamlanır; devamında yalnızca yerel değer kullanılır.

---

### 3️⃣ Metni düzeylere ayırma

```python
folders = path.split("\\")
```

Düzeyleri ayıran karakter `\` karakteridir.

Sonuç bir metin listesidir:

```python
["Forex", "Majors", "EURUSD"]
```

Metnin ayrıştırılması tamamen uygulama kodunda yapılır.

---

### 4️⃣ Kullanıcıya uygun gösterim

```python
print(f"Hiyerarşi: {' > '.join(folders)}")
```

Bu adım API ile ilgili değildir.

Yalnızca şu amaçlara hizmet eder:

* hiyerarşiyi görsel olarak sunma
* hata ayıklama
* arayüzde gösterim

---

## SYMBOL_PATH ne anlama gelir

`SYMBOL_PATH`, MetaTrader terminalinin Market Watch ağacında **sembolün nerede bulunduğunu açıklayan metin değeridir**.

Yoldaki son öğe her zaman sembolün kendisidir; önceki öğeler ise sembolün görüntülendiği grupları belirtir.

Örneğin:

```
Forex\\Majors\\EURUSD
```

anlamına gelir:

> `EURUSD` sembolü, `Forex` grubunun içindeki `Majors` grubunda bulunur

---

## Önemli not

`SYMBOL_PATH` yapısı:

* standartlaştırılmamıştır
* aracı kurumlara göre değişebilir
* farklı sayıda iç içe düzey içerebilir

Bu nedenle yol, katı bir biçim olarak değil, **açıklayıcı metadata** olarak değerlendirilmelidir.

---

## Özet

Bu örnekte `symbol_info_string()`, sembolün metin özelliğini almak ve uygulama kodunda ayrıştırmak için kullanılır.

Metot metni yorumlamadan döndürür; değeri analiz etme ve kullanma mantığının tamamı uygulama tarafındadır.
