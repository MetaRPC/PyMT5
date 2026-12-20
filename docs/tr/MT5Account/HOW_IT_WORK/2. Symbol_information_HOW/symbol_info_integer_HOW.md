## symbol_info_integer — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_integer()` metoduyla **işlem sembolüne ait tamsayı özelliklerin** nasıl alınacağını gösterir.

Bu metot, MetaTrader’da tamsayı olarak gösterilen sembol parametrelerini okumak için kullanılır: ondalık basamak sayısı, spread, işlem modları ve diğer sayısal özellikler.

Her metot çağrısı, bir sembole ait **tek bir tamsayı özelliği** ister.

---

## Metot imzası

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `symbol` — işlem sembolünün adı (ör. `"EURUSD"`)
* `property`, sembole ait **hangi tamsayı özelliğinin** alınacağını belirtir
* `deadline` ve `cancellation_event`, çağrının çalışma süresini kontrol eder
* Metot, tamsayı türündeki özellik değerini içeren bir nesne döndürür

---

## 🧩 Kod örneği — Basamak sayısı ve spread değerini alma

```python
# Ondalık basamak sayısını al
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Ondalık basamak sayısı: {result.value}")

# Spread değerini point cinsinden al
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} point")
```

Bu örnekte `symbol_info_integer()`, fiyat hesaplamalarını ve sembolün işlem koşullarını doğrudan etkileyen parametreleri almak için kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Ondalık basamak sayısını isteme

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Bu adımda tek bir asenkron çağrı yapılır.

* Sembol adı metoda gönderilir
* İkinci bağımsız değişken tamsayı özellik türünü (`SYMBOL_DIGITS`) belirtir
* Terminal, sonucu içeren bir yanıt nesnesi döndürür

Sayısal değer `result.value` alanında bulunur.

---

### 2️⃣ Alınan değeri kullanma

```python
print(f"Ondalık basamak sayısı: {result.value}")
```

* `result.value` — ondalık basamak sayısı
* Değer türü — `int`
* Değer, fiyat hesaplamalarında doğrudan kullanılabilir

Bu aşamada ek API çağrısı yapılmaz.

---

### 3️⃣ Spread değerini isteme

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metot aynı sembol için bu kez farklı bir özellikle yeniden çağrılır.

Dikkat edilmesi gerekenler:

* Her çağrıda **tam olarak tek bir özellik** alınır
* Değerler önbelleğe alınmaz automatically
* Her özellik ayrı bir çağrıyla istenir

---

### 4️⃣ Spread değeriyle çalışma

```python
print(f"Spread: {spread_result.value} point")
```

* `spread_result.value` — point cinsinden spread değeri
* Değer tamsayıdır
* Dönüştürülmeden doğrudan kullanılır

---

## Özet

Bu örnekte `symbol_info_integer()`, işlem sembolünün tamsayı parametrelerini sağlayan bir kaynak olarak kullanılır.

Metot gereken her özellik için ayrı ayrı çağrılır; alınan değerleri kullanma mantığının tamamı metodu çağıran koddadır.
