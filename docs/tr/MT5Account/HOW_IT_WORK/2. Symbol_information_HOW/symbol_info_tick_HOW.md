## symbol_info_tick — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_tick()` metoduyla sembolün güncel tick verisini almayı ve **işlemden önce piyasa verilerini özel kurallarla doğrulamayı** gösterir.

Tick, erişilebilen en güncel piyasa bilgisidir (Bid, Ask, saat vb.). Tick verisi tek başına işlem yapmaya uygun olduğunu garanti etmez; bu nedenle örnekte verilerin uygulama tarafında nasıl doğrulanacağı gösterilir.

---

## Metot imzası

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `symbol` — işlem sembolünün adı
* Metot, bilinen son tick verisini içeren bir nesne döndürür
* Metot verilerin doğruluğunu kontrol etmez

---

## 🧩 Kod örneği — İşlem öncesinde tick verisini doğrulama

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Geçersiz fiyatlar: Bid={tick.bid}, Ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Geçersiz spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick verisi çok eski: {age} saniye")
                return False

        print("Tick doğrulaması başarılı")
        return True

    except Exception as e:
        print(f"Doğrulama hatası: {e}")
        return False
```

Bu örnek, **işlem isteği göndermeden önce** yapılan tipik bir güvenlik kontrolünü gösterir.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Son tick verisini alma

```python
tick = await account.symbol_info_tick(symbol)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Terminal, sembol için bilinen son tick verisini döndürür
* `tick` nesnesi fiyatları ve saati içerir

Metot verileri yorumlamadan, "olduğu gibi" döndürür.

---

### 2️⃣ Bid ve Ask fiyatlarını kontrol etme

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Fiyatların geçerli olup olmadığı kontrol edilir:

* `<= 0` değerleri geçerli kotasyon bulunmadığını gösterir
* bu tür veriler işlem yapmak için kullanılamaz

---

### 3️⃣ Spread değerini kontrol etme

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Burada fiyatların mantıksal tutarlılığı kontrol edilir:

* Ask, Bid değerinden büyük olmalıdır
* spread pozitif olmalıdır

---

### 4️⃣ Tick verisinin güncelliğini kontrol etme

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tick zamanı geçerli saatle karşılaştırılır:

* `tick.time_utc` — Unix zaman damgası
* tick verisinin yaşı saniye cinsinden hesaplanır

---

```python
if age > 10:
```

Örnekte özel bir kural uygulanır:

* 10 saniyeden eski tick verisinin işlem yapmaya uygun olmadığı kabul edilir

Bu bir API kuralı değil, uygulama kodunda verilmiş bir karardır.

---

### 5️⃣ Doğrulamanın başarılı olması

```python
print("Tick doğrulaması başarılı")
return True
```

Tüm kontroller başarılı olursa tick verisi geçerli kabul edilir.

---

### 6️⃣ Hata yönetimi

```python
except Exception:
    return False
```

Tick verisini alırken veya kontrol ederken hata oluşursa işlem yapmaya izin verilmez.

---

## Düşük seviyeli metodun rolü

Sorumluluk sınırı nettir:

**`symbol_info_tick()`**:

* Son tick verisini döndürür
* Verinin doğruluğunu kontrol etmez
* Verinin güncelliğini değerlendirmez

**`validate_tick()`**:

* Fiyatları kontrol eder
* Spread değerini kontrol eder
* Tick verisinin yaşını kontrol eder
* İşlem yapılıp yapılamayacağına karar verir

---

## Özet

Bu örnek, düşük seviyeli API ile çalışmanın temel yaklaşımını gösterir:

> **düşük seviyeli veri → özel doğrulama → işlem kararı**

`symbol_info_tick()` metodu ham piyasa verilerini sağlar; bu verileri yorumlama ve doğrulama mantığının tamamı uygulama tarafındadır.
