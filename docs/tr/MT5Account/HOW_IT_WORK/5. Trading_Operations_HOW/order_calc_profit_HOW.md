## order_calc_profit — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `order_calc_profit()` yöntemini kullanarak **işlem gerçekleşmeden önce olası kâr veya zararı hesaplamayı** gösterir.

Önemli: Bu örnekte **herhangi bir işlem yapılmaz**. Yöntem yalnızca hesaplama amacıyla, bir işlem başlatmak için değil hesap makinesi gibi kullanılır.

Örneğin temel amacı:

> pozisyon açmadan önce işlemin uygunluğunu değerlendirmek için risk/getiri oranını hesaplamak.

---

## Yöntem İmzası

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Önemli noktalar:

* yöntem asenkrondur
* işlem açmaz
* fon ayırmaz
* hesap durumunu değiştirmez
* yalnızca hesaplanan kâr/zarar değerini döndürür

---

## 🧩 Kod Örneği — Risk/Getiri Oranını Hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pip SL
        take_profit = 1.10100  # 100 pip TP

        # Olası zararı hesapla (SL seviyesine ulaşılması)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Olası kârı hesapla (TP seviyesine ulaşılması)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Giriş fiyatı: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Getiri: ${reward:.2f})")
        print(f"  R:R Oranı: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Bağlantı Kurma ve Ayarlar

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Bu adımda:

* bağlantı bilgileriyle bir MT5Account örneği oluşturulur
* MetaTrader 5 terminaline gRPC üzerinden bağlantı kurulur
* başlatma için temel grafik sembolü belirtilir

Bu, herhangi bir işlemden önce gereken standart bağlantı adımıdır.

---

### 2️⃣ İşlem Parametrelerini Belirleme

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pip SL
take_profit = 1.10100  # 100 pip TP
```

Burada:

* giriş fiyatı (planlanan açılış fiyatı) belirlenir
* stop loss seviyesi giriş fiyatının 50 pip altına ayarlanır
* take profit seviyesi giriş fiyatının 100 pip üstüne ayarlanır

Bunlar planlama amacıyla kullanılan **varsayımsal değerlerdir**. Henüz işlem açılmaz.

---

### 3️⃣ Olası Zararı Hesaplama (Risk)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Şu noktaları anlamak önemlidir:

* işlem **açılmaz**
* stop loss seviyesine ulaşılması durumunda oluşacak sonucu hesaplarız
* `open_price=entry` ve `close_price=stop_loss`, en kötü senaryoyu simüle eder
* zarar negatif değer döndürdüğü için `abs()` kullanılır

İstek gerçek bir işlemi değil, *planlanan* bir işlemi tanımlar.

---

### 4️⃣ Olası Kârı Hesaplama (Getiri)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Bu adımda:

* sunucu, take profit seviyesine ulaşılması durumundaki kârı hesaplar
* aynı işlem parametreleri (sembol, hacim, emir türü)
* yalnızca `close_price` farklıdır; bu kez take profit seviyesidir
* sonuç, olası kazancı gösteren pozitif bir değerdir

Bu sırada hesap durumu değişmez.

---

### 5️⃣ Risk/Getiri Oranını Hesaplama

```python
rr_ratio = reward / risk
```

Burada kullanıcı kodu:

* olası getiriyi olası riske böler
* Risk/Getiri oranını hesaplar
* örneğin getiri=$100 ve risk=$50 ise R:R = 2.0 (veya 1:2) olur

API bu adıma katılmaz; bu tamamen iş mantığıdır.

---

### 6️⃣ Sonuçları Görüntüleme

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Giriş fiyatı: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Getiri: ${reward:.2f})")
print(f"  R:R Oranı: 1:{rr_ratio:.2f}")
```

Örnek çıktı:

```
[RISK/REWARD ANALYSIS]
  Giriş fiyatı: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Getiri: $100.00)
  R:R Oranı: 1:2.00
```

Bu çıktı, yatırımcıya riske edilen her 1 $ karşılığında 2 $ kazanma olasılığını, yani avantajlı bir 1:2 risk/getiri oranını gösterir.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`order_calc_profit()`**:

* kârı sunucu tarafında hesaplar
* sembol özelliklerini, lot büyüklüğünü ve fiyat hareketini dikkate alır
* herhangi bir şey açmaz
* hesabı etkilemez

**Kullanıcı kodu**:

* giriş, stop loss ve take profit seviyelerini belirler
* iki hesaplama yapar (risk ve getiri)
* sonucu yorumlar
* R:R oranına göre işlem kararı verir

---

## Özet

Bu örnek, profesyonel bir işlem akışını gösterir:

> **işlemi planla → riski hesapla → getiriyi hesapla → oranı değerlendir → karar ver**

`order_calc_profit()` yöntemi özellikle planlama aşaması içindir ve işlem açıldıktan sonra değil, **işlem açılmadan önce** kullanılmalıdır.

Hesap durumunu riske atmadan bilinçli kararlar vermeyi sağlar.

**Yaygın kullanım alanları:**

* İşleme girmeden önce risk/getiri oranını hesaplama
* İşlem kurulumunun işlem kurallarınıza uyup uymadığını belirleme (ör. en az 1:2 R:R)
* Farklı lot büyüklükleri için pip değerini hesaplama
* Farklı sembollerin kârlılığını karşılaştırma
* Beklenen kâr/zarara göre çıkış stratejilerini planlama
