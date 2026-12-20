## symbol_select — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_select()` metoduyla sembol ekleyip kaldırarak **Market Watch içeriğini yönetmeyi** gösterir.

Örnekte, önceden belirlenmiş bir liste dışındaki tüm sembolleri Market Watch’tan kaldırma işlemi uygulanır.

---

## Metot imzası

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `symbol` — işlem sembolünün adı
* `select=True`, sembolü Market Watch’a ekler
* `select=False`, sembolü Market Watch’tan kaldırır
* Metot işlemin sonucunu döndürür

---

## 🧩 Kod örneği — Market Watch listesini temizleme

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Kaldırıldı: {symbol}")

    print(f"{len(removed)} sembol Market Watch listesinden kaldırıldı")
    return removed
```

Bu örnek, görüntülenen sembol listesini yönetmek için `symbol_select()` metodunun pratik kullanımını gösterir.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Seçilmiş sembollerin sayısını alma

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Bu adımda:

* Market Watch’taki sembol sayısı istenir
* Bu değer, gezinme döngüsünün sınırını belirler

---

### 2️⃣ Sembollerde indekslerine göre gezinme

```python
for i in range(total):
```

Kod, şu anda Market Watch’a eklenmiş tüm sembollerde sırayla gezinir.

---

### 3️⃣ Sembol adını alma

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Bu adımda:

* Sembol adı indeksine göre alınır
* Ad, sembolün kaldırılıp kaldırılmayacağına karar vermek için kullanılır

---

### 4️⃣ Sembolü Market Watch’tan kaldırma

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Sembol `keep_symbols` listesinde yoksa:

* `symbol_select()`, `select=False` parametresiyle çağrılır
* Sembolü Market Watch’tan kaldırması için terminale komut gönderilir

---

### 5️⃣ İşlem sonucunu kontrol etme

```python
if data.success:
```

Metot, `success` bayrağı içeren bir nesne döndürür:

* `True` — işlem başarıyla tamamlandı
* `False` — işlem tamamlanmadı

Sonucun nasıl yorumlanacağına uygulama kodu karar verir.

---

## Düşük seviyeli metodun rolü

Sorumluluk sınırı nettir:

**`symbol_select()`**:

* Market Watch’a sembol ekler veya Market Watch’tan sembol kaldırır
* Tek bir belirli işlemi gerçekleştirir
* İşlem sonucunu döndürür

**`cleanup_market_watch()`**:

* Hangi sembollerin tutulacağını belirler
* Liste üzerinde gezinmeyi yönetir
* Kaldırma kararını verir
* Sonuçları birleştirir

---

## Özet

Bu örnek, düşük seviyeli API aracılığıyla durum yönetimi yaklaşımını gösterir:

> **mevcut durumu al → karar ver → durumu değiştir → sonucu kontrol et**

`symbol_select()` metodu sembol ekleme veya kaldırma işlemini tek adımda gerçekleştirir; Market Watch yönetimi mantığının tamamı uygulama kodundadır.
