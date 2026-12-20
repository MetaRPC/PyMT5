## order_calc_margin — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `order_calc_margin()` yöntemini kullanarak **belirlenen riske uygun pozisyon büyüklüğünü tahmin etmeyi** gösterir.

Önemli: Bu örnekte **herhangi bir işlem yapılmaz**. Yöntem yalnızca hesaplama amacıyla, bir işlem başlatmak için değil hesap makinesi gibi kullanılır.

Örneğin temel amacı:

> belirlenen hesap riskini aşmadan ne kadar pozisyon hacmiyle işlem açılabileceğini anlamak.

---

## Yöntem İmzası

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Önemli noktalar:

* yöntem asenkrondur
* işlem açmaz
* fon ayırmaz
* hesap durumunu değiştirmez
* yalnızca hesaplanan teminat değerini döndürür

---

## 🧩 Kod Örneği — Riske Göre Pozisyon Büyüklüğünü Belirleme

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Risk yüzdesine göre pozisyon büyüklüğünü hesapla"""

    # Hesap özeti bilgilerini al
    summary = await account.account_summary()

    # Para cinsinden kabul edilebilir azami risk
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol} için riske göre pozisyon büyüklüğü:")
    print(f"  Hesap bakiyesi: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Birkaç olası hacmi kontrol et
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Hacim':<10} {'Teminat':<15} {'Bakiyenin %’si':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # hesaplamada kullanılan fiyat
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Hesap Bakiyesini Alma

```python
summary = await account.account_summary()
```

Bu adımda:

* hesabın güncel bakiyesi alınır
* risk hesaplamasında temel olarak kullanılır

Bu, işlemle ilgili olmayan kaynak veridir.

---

### 2️⃣ Riski Yüzdeden Para Tutarına Dönüştürme

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Örnek:

* bakiye = $10.000
* risk = %2
* kabul edilebilir risk = $200

Bu, API’nin değil, tamamen kullanıcı tarafındaki iş mantığının parçasıdır.

---

### 3️⃣ Varsayımsal İşlem Oluşturma

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Şu noktaları anlamak önemlidir:

* işlem **açılmaz**
* parametreler yalnızca hesaplama için kullanılır
* `open_price` varsayımsal bir değer olabilir

İstek gerçek bir işlemi değil, *planlanan* bir işlemi tanımlar.

---

### 4️⃣ Gerekli Teminatı Hesaplama

```python
result = await account.order_calc_margin(request)
```

Bu adımda:

* sunucu teminatı hesaplar
* hesap ayarları, sembol ve emir türü dikkate alınır
* tek bir değer döndürülür: `result.margin`

Bu sırada hesap durumu değişmez.

---

### 5️⃣ Kabul Edilebilir Riskle Karşılaştırma

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Burada kullanıcı kodu:

* hesaplanan teminatı kabul edilebilir riskle karşılaştırır
* bu hacmin kabul edilebilir olup olmadığına karar verir

API bu adıma katılmaz.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_calc_margin()`**:

* teminatı sunucu tarafında hesaplar
* herhangi bir şey açmaz
* hesabı etkilemez

**Kullanıcı kodu**:

* riski belirler
* hacimleri seçer
* sonucu yorumlar
* işlem kararlarını verir

---

## Özet

Bu örnek, güvenli ve doğru bir akışı gösterir:

> **işlemi planla → teminatı hesapla → riski değerlendir → karar ver**

`order_calc_margin()` yöntemi özellikle planlama aşaması içindir ve işlem açıldıktan sonra değil, **işlem açılmadan önce** kullanılmalıdır.

Hesap durumunu riske atmadan bilinçli kararlar vermeyi sağlar.
