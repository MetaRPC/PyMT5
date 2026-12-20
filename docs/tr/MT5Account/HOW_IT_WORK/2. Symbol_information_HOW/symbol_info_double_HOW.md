## symbol_info_double — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_double()` metoduyla **işlem sembolüne ait sayısal bir özelliğin** nasıl alınacağını gösterir.

Bu metot, MetaTrader’da kayan noktalı sayılarla gösterilen sembol parametrelerini okumak için kullanılır: swap, spread, fiyat adımı, minimum mesafeler ve diğer işlem özellikleri.

Her metot çağrısı, bir sembole ait **tek bir sayısal özelliği** ister.

---

## Metot imzası

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `symbol` — işlem sembolünün adı (ör. `"GBPUSD"`)
* `property`, sembole ait **hangi sayısal özelliğin** alınacağını belirtir
* `deadline` ve `cancellation_event`, çağrının çalışma süresini kontrol eder
* Metot, sayısal özellik değerini içeren bir nesne döndürür

---

## 🧩 Kod örneği — Sembolün swap oranlarını alma

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Long pozisyonun swap değerini al
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short pozisyonun swap değerini al
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} için swap değerleri:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Bu örnekte `symbol_info_double()`, bir semboldeki long ve short pozisyonların swap değerlerini almak için kullanılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ Sembolün sayısal özelliğini isteme

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Bu adımda tek bir asenkron çağrı yapılır.

* Sembol adı metoda gönderilir
* * İkinci bağımsız değişken, sayısal özellik türünü belirtir
* * Terminale istek gönderilir

Sonuç, özellik değerini içeren bir yanıt nesnesidir.

---

### 2️⃣ Başka bir özellik için yeniden çağırma

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metot bu kez farklı bir `property` değeriyle yeniden çağrılır.

Dikkat edilmesi gerekenler:

* Her çağrıda **tam olarak tek bir özellik** istenir
* Değerler önbelleğe alınmaz
* Her parametre ayrı bir istekle alınır

---

### 3️⃣ Sayısal değeri alma

```python
long_swap_data.value
short_swap_data.value
```

Döndürülen nesnede `value` alanı bulunur.

* Bu alan sayısal özellik değerini içerir
* Değerin türü `float` olur

`.value` alanını aldıktan sonra sayıyla standart bir Python değeri gibi çalışabilirsiniz.

---

### 4️⃣ Alınan veriyi kullanma

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Alınan değerler bir sözlükte birleştirilir.

Bu işlem yalnızca çağıran kodun kullanımını kolaylaştırmak içindir. `symbol_info_double()` metodu:

* Özellikleri birleştirmez
* Değerleri yorumlamaz
* Değerlerin nasıl kullanılacağını bilmez

---

## Özet

Bu örnekte `symbol_info_double()`, işlem sembolünün sayısal parametrelerini sağlayan bir kaynak olarak kullanılır.

Alınması gereken özellik sayısı kadar metot çağrısı yapılır; verileri işleme ve birleştirme mantığının tamamı uygulama tarafında yürütülür.
