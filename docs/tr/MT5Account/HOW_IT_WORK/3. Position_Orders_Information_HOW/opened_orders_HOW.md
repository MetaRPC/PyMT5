## opened_orders — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `opened_orders()` yöntemini kullanarak **işlem hesabının güncel durumunun anlık görüntüsünü** almayı gösterir:

* bekleyen emirlerin listesi
* açık pozisyonların listesi

Yöntem; hesabı izlemek, işlem durumunu görüntülemek ve sonraki kararları vermek için kullanılır.

---

## Yöntem İmzası

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkrondur; `await` ile çağrılmalıdır
* `sort_mode`, **yalnızca bekleyen emirlerin sırasını** etkiler
* pozisyonlar sıralanmadan döndürülür
* Yöntem, birleştirilmiş tek bir durum nesnesi döndürür

---

## 🧩 Kod Örneği — Açık Emir ve Pozisyonları Alma

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Bekleyen emirler: {len(data.opened_orders)}")
print(f"Açık pozisyonlar: {len(data.position_infos)}")

# Pozisyonları göster
for pos in data.position_infos:
    print(
        f"Pozisyon #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lot @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Emirleri göster
for order in data.opened_orders:
    print(
        f"Emir #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lot @ {order.price_open}"
    )
```

Bu örnek, sonuçla ek filtreleme veya dönüştürme yapmadan çalışmayı gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ opened_orders Yöntemini Çağırma

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Bu adımda:

* tek bir asenkron istek gönderilir
* sunucu hesabın güncel işlem durumunu oluşturur
* veriler tek bir nesne olarak döndürülür

Bu nesne, **belirli bir andaki durumun anlık görüntüsünü** temsil eder.

---

### 2️⃣ Sonuç Yapısı

Yanıt, birbirinden bağımsız iki liste içerir:

```python
data.opened_orders     # bekleyen emirler
data.position_infos    # açık pozisyonlar
```

Bunlar, temelde birbirinden farklı öğelerdir:

* pozisyonlar — açılmış işlemlerdir
* emirler — gerçekleşmeyi bekleyen talimatlardır

Aynı hesap durumunu yansıttıkları için birlikte döndürülürler.

---

### 3️⃣ Emirleri ve Pozisyonları Sayma

```python
len(data.opened_orders)
len(data.position_infos)
```

Burada:

* listeler sunucu tarafından önceden oluşturulur
* istemci yalnızca öğeleri sayar

Yöntem verileri filtrelemez veya gizlemez.

---

### 4️⃣ Açık Pozisyonlarda Gezinme

```python
for pos in data.position_infos:
```

Pozisyon listesindeki her öğe şu tür alanları içerir:

* `ticket` — pozisyon kimliği
* `symbol` — işlem enstrümanı
* `volume` — pozisyon hacmi
* `price_open` — açılış fiyatı
* `profit` — güncel kâr veya zarar

Kullanıcı kodu:

* gerekli alanları seçer
* çıktıyı biçimlendirir
* neyin önemli olduğuna karar verir

---

### 5️⃣ Bekleyen Emirlerde Gezinme

```python
for order in data.opened_orders:
```

Bekleyen emirler:

* güncel kâr bilgisi taşımaz
* `volume` yerine `volume_initial` kullanır
* pozisyonlardan ayrı tutulur

Bu durum, yöntemin neden iki ayrı liste döndürdüğünü açıklar.

---

### 6️⃣ sort_mode Parametresinin Rolü

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Önemli:

* sıralama **yalnızca bekleyen emirlere** uygulanır
* pozisyonlar sıralanmaz
* sıralama sunucu tarafında yapılır

İstemci, sıralanmış emir listesini alır.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`opened_orders()`**:

* emirlerin ve pozisyonların güncel durumunu döndürür
* verileri sunucu tarafında birleştirir
* bunları filtrelemez veya analiz etmez
* işlem kararı vermez

**Kullanıcı kodu**:

* hangi alanların kullanılacağına karar verir
* verilerin nasıl görüntüleneceğini belirler
* sonraki adımlarda hangi işlemlerin yapılacağını belirler

---

## Özet

Bu örnek, verileri birleştiren düşük seviyeli yöntemlerle çalışmanın temel akışını gösterir:

> **durumun anlık görüntüsünü al → verileri ayrıştır → karar ver**

`opened_orders()` yöntemi güncel işlem durumunu sağlar; analiz mantığı ve sonraki işlemlerin tamamı kullanıcı kodunda yürütülür.
