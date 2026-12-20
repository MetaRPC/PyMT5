## symbol_exist — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_exist()` metoduyla **işlem sembolünün terminalde kayıtlı olup olmadığının** nasıl kontrol edileceğini gösterir.

Bu metot, temel girdi doğrulaması için kullanılır: abonelik başlatmadan, işlem yapmadan veya sembol parametrelerini yüklemeden önce.

Yalnızca şu soruyu yanıtlar:

> *Terminal bu ada sahip sembolü tanıyor mu?*

---

## Metot imzası

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `symbol` — metin türündeki sembol adı (ör. `"EURUSD"`)
* `deadline` ve `cancellation_event`, çağrının çalışma süresini kontrol eder
* Metot, sembolün varlığına ilişkin bilgi içeren bir nesne döndürür

---

## 🧩 Kod örneği — Birden fazla sembolü kontrol etme

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'mevcut' if exists else 'bulunamadı'}")

    return results
```

Bu örnekte `symbol_exist()`, sembol listesini sırayla kontrol etmek için kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Sembol listesinde gezinme

```python
for symbol in symbols:
```

Fonksiyon, her bir öğesi işlem sembolünün adı olan bir metin listesinde gezinir.

Kontroller her sembol için ayrı ayrı ve **sırayla** yapılır.

---

### 2️⃣ Sembolün varlığını kontrol etme

```python
data = await account.symbol_exist(symbol=symbol)
```

Bu adımda tek bir asenkron çağrı yapılır.

* Sembol adı metoda gönderilir
* Terminal, bu adda bir sembolün kayıtlı olup olmadığını kontrol eder
* Sonuç bir yanıt nesnesi olarak döndürülür

Sembol bulunamadığında metot hata oluşturmaz; bu bilgi yanıt verisinde döndürülür.

---

### 3️⃣ Kontrol sonucunu alma

```python
results[symbol] = data.exists
```

Yanıt nesnesinde `exists` alanı bulunur.

* `True` — sembol mevcut
* `False` — sembol bulunamadı

Sözlüğe, sembole ilişkin başka bilgi eklenmeden yalnızca bu durum kaydedilir.

---

### 4️⃣ Sonuçları işleme

```python
for symbol, exists in results.items():
```

Tüm kontroller tamamlandıktan sonra sonuçlar ayrıca işlenir.

Bu sayede:

* Önce veriler toplanır
* Ardından karar verilir veya bilgiler görüntülenir

---

### 5️⃣ Bilgileri görüntüleme

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'mevcut' if exists else 'bulunamadı'}")
```

Burada standart uygulama mantığı kullanılır:

* Kullanıcının anlayabileceği bir durum mesajı oluşturulur
* Sembol adı ve kontrol sonucu görüntülenir

Bu kod kontrolün kendisini etkilemez; yalnızca kullanım kolaylığı sağlar.

---

## Özet

Bu örnekte `symbol_exist()`, sembol adlarının doğruluğunu kontrol etmenin basit bir yolu olarak kullanılır.

Metot her sembol için ayrı ayrı çağrılır ve sembolün varlığına ilişkin bilgi döndürür; sonuçları işleme mantığının tamamı metodu çağıran koddadır.
