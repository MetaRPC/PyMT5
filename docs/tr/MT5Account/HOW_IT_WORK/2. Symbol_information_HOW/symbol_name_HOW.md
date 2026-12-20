## symbol_name — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_name()` metoduyla **işlem sembollerinin adlarını indekslerine göre** almayı ve hata yönetimiyle güvenli bir sembol listesi oluşturmayı gösterir.

`symbol_name()` metodu oldukça basittir; verilen indeksteki sembolün adını döndürür. Ancak pratikte neredeyse her zaman **`symbols_total()` ile birlikte** ve bir döngü içinde kullanılır.

---

## Metot imzası

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılır
* `index` — sembol indeksi (numaralandırma `0`’dan başlar)
* `selected`, sembol listesinin nereden alınacağını belirler:

  * `True` — yalnızca Market Watch’taki semboller
  * `False` — kullanılabilir tüm semboller
* Metot, sembol adını içeren bir nesne döndürür

---

## 🧩 Kod örneği — Sembol listesini güvenli şekilde alma

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"{i} indeksindeki sembol alınırken hata oluştu: {e}")
                continue

        print(f"{total} sembolden {len(symbols)} tanesi başarıyla alındı")

    except Exception as e:
        print(f"Sembol sayısı alınırken hata oluştu: {e}")

    return symbols
```

Bu örnek, sembol listesinde hatalara dayanıklı biçimde gezinmeyi gösterir.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Sembol sayısını alma

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Bu adımda:

* Ayrı bir düşük seviyeli çağrı yapılır
* Sunucu toplam sembol sayısını döndürür
* Bu değer döngünün sınırını belirler

Bu adım olmadan `symbol_name()` metodunu doğru kullanmak mümkün değildir.

---

### 2️⃣ İndekslerde gezinme

```python
for i in range(total):
```

Kod, kullanılabilir tüm indekslerde gezinir:

* Her indeks bir sembole karşılık gelir
* Sıralamayı sunucu belirler

İndeksler semboller için kalıcı tanımlayıcılar değildir.

---

### 3️⃣ Sembol adını indeksine göre alma

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Sunucu, belirtilen indeksteki sembolün adını döndürür
* Ad `symbol_data.name` alanında bulunur

Metot sembol hakkında başka bilgi döndürmez.

---

### 4️⃣ Yerel error-handling

```python
except Exception as e:
    print(f"{i} indeksindeki sembol alınırken hata oluştu: {e}")
    continue
```

Burada önemli bir koruma mantığı uygulanır:

* Tek bir sembol alınırken oluşan hata tüm süreci durdurmaz
* Sorunlu indeks atlanır
* Döngü devam eder

Bu, özellikle büyük sembol listeleriyle çalışırken önemlidir.

---

### 5️⃣ Sembol sayısı alınırken oluşan hatayı ele alma

```python
except Exception as e:
    print(f"Sembol sayısı alınırken hata oluştu: {e}")
```

Toplam sembol sayısı alınamazsa:

* Döngüye devam etmek mümkün olmaz
* Fonksiyon boş bir liste döndürür

---

## Düşük seviyeli metodun rolü

Sorumluluk sınırı nettir:

**`symbol_name()`**:

* Sembol adını indekse göre döndürür
* Toplam sembol sayısını bilmez
* Liste üzerinde gezinmeyi yönetmez
* Gezinme sırasında oluşan hataları ele almaz

**`get_symbols_safe()`**:

* Sembol sayısını alır
* Döngüyü yönetir
* Hataları ele alır
* Son listeyi oluşturur

---

## Özet

Bu örnek, indeks kullanan düşük seviyeli metotlarla çalışmanın standart yaklaşımını gösterir:

> **sayısını al → gezin → hataları ele al → sonucu topla**

`symbol_name()` metodu yalnızca temel veri erişimi sağlar; gezinme ve hatalara dayanıklılık mantığının tamamı uygulama kodunda uygulanır.
