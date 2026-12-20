## tick_value_with_size — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `tick_value_with_size()` yöntemini kullanarak **bir enstrümanın tick değerini ve tick boyutunu** almayı ve belirlenen azami zarara göre **uygun Stop Loss mesafesini hesaplamak için** bu verileri kullanmayı gösterir.

Yöntem, enstrümanın piyasa parametrelerini sağlar; tüm risk hesaplamaları ise kullanıcı kodunda yapılır.

---

## Yöntem İmzası

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* metot asenkrondur; `await` ile çağrılmalıdır
* sembol listesini kabul eder (tek sembol gerekse bile)
* tick değeri ve tick boyutu parametrelerini döndürür
* herhangi bir risk veya SL hesaplaması yapmaz

---

## 🧩 Kod Örneği — Stop Loss Mesafesini Hesaplama

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Belirlenen azami zarara göre en büyük SL mesafesini hesapla"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Sembol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # İzin verilen pip mesafesini hesapla
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} için Stop Loss Hesaplaması:")
    print(f"  Hacim: {lots} lot")
    print(f"  Azami Zarar: ${max_loss:.2f}")
    print(f"  Pip başına kâr: ${profit_per_pip:.2f}")
    print(f"  Azami SL mesafesi: {max_pips:.1f} pip")

    return max_pips
```

Bu örnek, piyasa verilerine dayanarak kullanıcı tarafında Stop Loss parametresinin nasıl hesaplandığını gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Enstrümanın Tick Parametrelerini Alma

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Bu adımda:

* tek bir asenkron istek gönderilir
* sunucu enstrüman parametrelerini döndürür
* veriler `symbol_tick_size_infos` listesi olarak gelir

Yöntem, bu değerlerin nasıl kullanılacağını bilmez.

---

### 2️⃣ Sembol Verilerinin Mevcut Olduğunu Kontrol Etme

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Sembol {symbol} not found")
```

Bu, kullanıcı tarafında uygulanan bir korumadır:

* sunucudan veri gelip gelmediğini kontrol eder
* veri yoksa hesaplamayı durdurur

---

### 3️⃣ Sembol Verilerini Alma

```python
info = data.symbol_tick_size_infos[0]
```

Her öğe şunları içerir:

* `TradeTickValue` — bir tickin değerini
* tick boyutunu ve kontrat parametrelerini

Hangi alanların kullanılacağını kullanıcı seçer.

---

### 4️⃣ Pip Değerini Hesaplama

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

İş mantığı bu noktada başlar:

* tick değeri ölçeklendirilir
* lot cinsinden pozisyon hacmi hesaba katılır
* pip boyutuna ilişkin bir varsayım kullanılır

API bu hesaplamayı yapmaz.

---

### 5️⃣ Uygun Stop Loss Mesafesini Hesaplama

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Bu adımda:

* kabul edilebilir azami zarar pip cinsine dönüştürülür
* sıfıra bölmeye karşı koruma eklenir

Bu tamamen kullanıcı tarafında verilen bir karardır.

---

### 6️⃣ Çıktı ve Sonucu Döndürme

```python
return max_pips
```

Fonksiyon, işlem kararlarında kullanılmaya hazır, yorumlanmış bir değer döndürür.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`tick_value_with_size()`**:

* tick değeri ve boyutu parametrelerini döndürür
* pozisyon hacmini bilmez
* kabul edilebilir riski bilmez
* Stop Loss hesaplamaz

**Kullanıcı kodu**:

* hacmi ve riski belirler
* tüm hesaplamaları yapar
* işlem kararlarını verir

---

## Özet

Bu örnek, temel bir risk yönetimi akışını gösterir:

> **piyasa parametrelerini al → riski hesapla → işlem seviyelerini belirle**

`tick_value_with_size()` yöntemi kaynak verileri sağlar; risk yönetimi mantığının tamamı kullanıcı tarafında uygulanır.
