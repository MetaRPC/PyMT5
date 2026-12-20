## order_history — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `order_history()` yöntemini kullanarak **belirli bir zaman aralığına ait geçmiş işlem verilerini** almayı ve istemci tarafında **özel işlem analizi** yapmayı gösterir.

Bu senaryoda yöntem, aşağıdakileri hesaplamak için ham bir veri kaynağı olarak kullanılır:

* kârlı işlem sayısı
* zarar eden işlem sayısı
* kârlı işlem oranı
* toplam kâr ve zarar

Analiz mantığının tamamı kullanıcı kodunda uygulanır.

---

## Yöntem İmzası

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* Metot asenkrondur; `await` ile çağrılmalıdır
* `from_dt` / `to_dt`, geçmiş verilerin alınacağı zaman aralığını belirler
* `items_per_page=0`, sayfalamayı devre dışı bırakır ve tüm verileri tek seferde döndürür
* Yöntem, herhangi bir analiz yapmadan geçmiş kayıtları döndürür

---

## 🧩 Kod Örneği — Kârlı ve Zarar Eden İşlemleri Analiz Etme

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Kârlı ve zararlı işlemleri analiz et"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("İşlem İstatistikleri:")
    print(f"  Toplam işlem: {total_trades}")
    print(f"  Kârlı işlemler: {wins} ({win_rate:.1f}%)")
    print(f"  Zarar eden işlemler: {losses}")
    print(f"  Kârlı işlemlerden elde edilen tutar: ${total_win_profit:.2f}")
    print(f"  Zarar eden işlemlerin tutarı: ${total_loss_profit:.2f}")
    print(f"  Net kâr: ${result['net_profit']:+.2f}")

    return result
```

Bu örnek, ham geçmiş veriler üzerine kurulu, kullanıcı tarafında yürütülen eksiksiz bir analiz akışını gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ order_history Yöntemini Çağırma

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Bu adımda:

* tek bir asenkron istek gönderilir
* sunucu belirtilen zaman aralığındaki tüm geçmiş kayıtları döndürür
* filtreleme, toplulaştırma veya sınıflandırma uygulanmaz

Sonuç, **ham geçmiş işlem verilerini** içerir.

---

### 2️⃣ Sayaçları ve Toplayıcıları Başlatma

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Bu değişkenler kullanıcı mantığının parçasıdır:

* API, kâr/zarar istatistiklerini takip etmez
* tüm sayaçlar elle başlatılır

---

### 3️⃣ Geçmiş Kayıtlar Üzerinde Gezinme

```python
for item in data.history_data:
```

`history_data`, geçmiş kayıtlarından oluşan bir listedir.

Her kayıt farklı öğeleri (emirler, gerçekleşme kayıtları vb.) temsil edebilir; bu nedenle neyin işleneceğine kullanıcı kodu karar vermelidir.

---

### 4️⃣ Yalnızca Gerçekleşen Gerçekleşmeleri Filtreleme

```python
if item.history_deal:
```

Bu örnekte:

* yalnızca gerçekleşme kayıtları analiz edilir
* gerçekleşme içermeyen kayıtlar atlanır

Bu filtreleme kuralını tamamen kullanıcı belirler.

---

### 5️⃣ İşlemleri Kâra Göre Sınıflandırma

```python
profit = item.history_deal.profit
```

Ardından kâr değeri sınıflandırılır:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

Kâr veya zararın ne anlama geldiğini API belirlemez.

---

### 6️⃣ Nihai İstatistikleri Hesaplama

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Uç durumların ele alınması da dâhil olmak üzere tüm istatistiksel hesaplamalar kullanıcı kodunda yapılır.

---

### 7️⃣ Sonuç Nesnesini Oluşturma

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Son analiz sonucu tamamen istemci tarafında oluşturulur.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_history()`**:

* geçmiş işlem kayıtlarını alır
* zaman aralığına göre filtreler
* sıralamayı ve sayfalamayı destekler
* verileri analiz etmez veya toplulaştırmaz

**Kullanıcı kodu**:

* hangi kayıtların işleneceğini seçer
* kâr/zarar ölçütünü belirler
* istatistikleri hesaplar
* analiz çıktısını oluşturur

---

## Özet

Bu örnek, geçmiş verilerle çalışmanın standart akışını gösterir:

> **ham geçmiş verileri al → kayıtları filtrele → sonuçları analiz et → istatistikleri oluştur**

`order_history()` yöntemi geçmiş verilere erişim sağlar; analiz ve karar verme mantığının tamamı kullanıcı tarafında kalır.
