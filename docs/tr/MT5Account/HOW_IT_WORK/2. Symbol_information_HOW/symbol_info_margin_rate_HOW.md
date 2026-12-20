## symbol_info_margin_rate — nasıl çalışır

---

## 📌 Genel bakış

Bu örnek, düşük seviyeli asenkron `symbol_info_margin_rate()` metoduyla **işlem yönüne göre sembolün teminat gereksinimlerinin** nasıl alınacağını gösterir.

Yöne bağlı olmayan sembol parametrelerinin (basamak sayısı, spread, swap vb.) aksine teminat gereksinimleri **BUY ve SELL için farklılık gösterebilir**.

Bu metot şu bilgileri öğrenmeniz gerektiğinde kullanılır:

* Pozisyon açmak için ne kadar teminat gerektiği
* BUY ve SELL işlemlerinin koşullarının aynı olup olmadığı
* Hesap türünün veya enstrümanın teminat hesaplamalarını nasıl etkilediği

---

## Metot imzası

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkron çalışır ve `await` ile çağrılmalıdır
* `symbol` — işlem sembolünün adı (ör. `"XAUUSD"`)
* `order_type`, işlem yönünü (`BUY`, `SELL` vb.) belirtir
* `deadline` ve `cancellation_event`, çağrının çalışma süresini kontrol eder
* Metot, teminat katsayılarını içeren bir nesne döndürür

---

## 🧩 Kod örneği — BUY ve SELL için teminatı karşılaştırma

```python
# BUY için teminat oranlarını al
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL için teminat oranlarını al
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD teminat oranları:")
print(f"  BUY — Başlangıç: {buy_rates.initial_margin_rate}, sürdürme: {buy_rates.maintenance_margin_rate}")
print(f"  SELL — Başlangıç: {sell_rates.initial_margin_rate}, sürdürme: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Her iki yönde de teminat oranları aynı (hedge hesabı)")
else:
    print("  Teminat oranları farklı (hesap türünü kontrol edin)")
```

Bu örnekte metot aynı sembol için iki kez, ancak farklı işlem yönleriyle çağrılır.

---

## 🟢 Ayrıntılı açıklama

---

### 1️⃣ BUY için teminat parametrelerini isteme

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Bu adımda:

* Tek bir asenkron çağrı yapılır
* Sembol adı ve BUY emir türü terminale gönderilir
* Alış yönüne ait teminat parametrelerini içeren bir nesne döndürülür

Döndürülen nesne, terminalin BUY pozisyonu için teminat hesaplarken kullandığı katsayıları içerir.

---

### 2️⃣ SELL için teminat parametrelerini isteme

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metot yeniden çağrılır:

* Aynı sembol
* Aynı metot
* Farklı işlem yönü

Sonuç, bu kez SELL pozisyonuna ait teminat parametrelerini içeren ikinci bir nesnedir.

Her çağrı:

* Bağımsızdır
* Ayrı bir istekle gerçekleştirilir
* Yalnızca belirtilen yöne ait verileri döndürür

---

### 3️⃣ Alınan verilerle çalışma

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Her iki nesne (`buy_rates` ve `sell_rates`) aynı alanları içerir:

* `initial_margin_rate` — başlangıç teminatı katsayısı
* `maintenance_margin_rate` — sürdürme teminatı katsayısı

Bunlar şu amaçlarla kullanılabilecek sayısal değerlerdir:

* Karşılaştırma
* Kayıt tutma
* Kendi hesaplamalarınızda kullanma

---

### 4️⃣ Teminat gereksinimlerini karşılaştırma

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Uygulama mantığı burada devreye girer.

Örnekte BUY ve SELL için **başlangıç teminatı** karşılaştırılır:

* Değerler eşitse teminat koşulları simetriktir
* Değerler farklıysa gereksinimler işlem yönüne bağlıdır

Bu karşılaştırma API’nin parçası değildir; uygulama kodunda verilen bir karardır.

---

### 5️⃣ Sonuçları yorumlama

```python
print("Her iki yönde de teminat oranları aynı (hedge hesabı)")
```

Değerler eşleşiyorsa genellikle şu sonuçlara varabilirsiniz:

* Hesap hedge modunda çalışır
* BUY ve SELL için teminat gereksinimleri aynıdır

---

```python
print("Teminat oranları farklı (hesap türünü kontrol edin)")
```

Değerler farklıysa:

* Teminat pozisyon yönüne bağlıdır
* Bunun nedeni hesap türü veya enstrüman olabilir

Kod herhangi bir varsayımda bulunmaz; yalnızca fark olduğunu kaydeder.

---

## Özet

Bu örnekte `symbol_info_margin_rate()`, tek bir sembol için farklı işlem yönlerindeki teminat gereksinimlerini almak ve karşılaştırmak amacıyla kullanılır.

Metot, belirtilen sembol ve emir türü için teminat katsayılarını döndürür; analiz ve yorumlama mantığının tamamı metodu çağıran koddadır.
