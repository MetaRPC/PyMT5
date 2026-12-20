# SELL STOP Emri Verme (`sell_stop`)

> **Sugar yöntemi:** Güncel fiyatın altından satış yapmak için SELL STOP bekleyen emrini verir (destek kırılımı girişi).

**API Bilgileri:**

* **Yöntem:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Döndürür:** Emir ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def sell_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | İşlem sembolü (belirtilmezse varsayılan kullanılır) |
| `volume` | `float` | Hayır | `0.01` | Lot cinsinden emir hacmi |
| `price` | `float` | Evet | `0.0` | Stop fiyatı (güncel BID değerinin ALTINDA olmalıdır) |
| `comment` | `str` | Hayır | `""` | Emir yorumu (terminalde görünür) |
| `magic` | `int` | Hayır | `0` | Emirleri tanımlamak için magic number |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `int` | Emir ticket numarası (benzersiz tanımlayıcı) |

**Şu hatalar oluşabilir:**

- Sembol belirtilmemişse ve varsayılan sembol ayarlanmamışsa `ValueError`
- Emir verme başarısız olursa `RuntimeError` (`returned_code != 10009`)

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Bekleyen SELL STOP emri oluşturur
- BID fiyatı belirtilen seviyeye düştüğünde emir tetiklenir
- Tetiklendiğinde otomatik olarak SELL pozisyonuna dönüşür
- Tetiklenene veya iptal edilene kadar emir beklemede kalır

**Temel davranışlar:**

- SELL STOP fiyatı güncel BID değerinin ALTINDA olmalıdır
- Destek kırılımı işlemlerinde kullanılır (fiyat desteğin altına inince satış)
- Stop fiyatına ulaşılınca piyasa fiyatından gerçekleşir (tam stop fiyatından değil)
- Trend takip ve destek kırılımı stratejileri için kullanışlıdır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.sell_stop()
    ↓ OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, TMT5_ORDER_TYPE_SELL_STOP ile OrderSendRequest oluşturur
2. Sugar, Service.place_order() yöntemini istekle çağırır
3. Service, isteği Account.order_send() yöntemine iletir
4. Account, terminale gRPC isteği gönderir
5. Sugar, returned_code == 10009 (TRADE_RETCODE_DONE) olduğunu doğrular
6. result.order içindeki emir ticket numarasını döndürür
7. Fiyat stop seviyesine ulaşana kadar emir beklemede kalır

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`sell_stop()` yöntemini şu durumlarda kullanın:**

- Destek altındaki kırılmalarda işlem yapıyorsanız
- Düşüş trendini takip ediyorsanız (momentumla satış)
- Yalnızca fiyat yönü doğruladığında giriş yapmak istiyorsanız
- Destek kırılımı stratejileri uyguluyorsanız

**Şu durumlarda kullanmayın:**

- Pozisyonu hemen açmanız gerekiyorsa (`sell_market()` kullanın)
- Daha yüksek fiyattan satış istiyorsanız (`sell_limit()` kullanın)
- Fiyat stop seviyesine ulaşmadan tersine dönebilir
- Yatay piyasada işlem yapıyorsanız (sahte kırılımlar)

---

## 🔗 Örnekler

### Örnek 1: Temel Destek Kırılımı Girişi

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel BID: 1.0850
    # Destek seviyesi: 1.0830
    # Desteğin altına SELL STOP emri ver
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP emri verildi: #{ticket}")

# Çıktı:
# SELL STOP order placed: #123456794
```

### Örnek 2: Birden Fazla Destek Seviyesi

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel fiyat: 1.0850
    # Önemli destek seviyeleri
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Her destek seviyesinin biraz altına SELL STOP emri ver
        stop_price = support - 0.0005  # 5 pip altında

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP {stop_price} seviyesinde: #{ticket}")

    print(f"Toplam destek kırılımı emri: {len(tickets)}")
```

### Örnek 3: SELL STOP ile Trend Takibi

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel dip değerini al
    bid = await sugar.get_bid()

    # Güncel fiyatın 20 pip altına SELL STOP emri ver
    # (yalnızca düşüş trendi sürerse pozisyon açar)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pip altında

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP {stop_price} seviyesinde (düşüş trendini doğrular)")
    print(f"Emir: #{ticket}")
```

---

## Sık Yapılan Hatalar

**Hata 1: Fiyatın güncel BID değerinin üzerinde olması**
```python
# HATA: SELL STOP güncel fiyatın ALTINDA olmalıdır
# Güncel BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Güncel fiyatın üzerinde
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Çözüm:** Stop fiyatının güncel BID değerinin altında olduğundan emin olun
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (güncel fiyatın altında)
ticket = await sugar.sell_stop(price=stop_price)
```

**Hata 2: SELL STOP ile SELL LIMIT emirlerini karıştırmak**
```python
# SELL LIMIT: Güncel fiyatın ÜZERİNDEN satış (daha iyi fiyat)
# SELL STOP: Güncel fiyatın ALTINDAN satış (destek kırılımı)

# Güncel fiyat: 1.0850

# LIMIT: Fiyat 1.0870 seviyesine yükselirse satış yap
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Fiyat 1.0830 seviyesine düşerse satış yap
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Hata 3: Sahte destek kırılımları**
```python
# Fiyat stop seviyesine dokunup tersine dönüyor
# Emir 1.0830 seviyesinde tetikleniyor, ardından fiyat 1.0850 seviyesine yükseliyor
# Sonuç: Anında zarar

# 1.0830 seviyesine stop emri verildi
ticket = await sugar.sell_stop(price=1.0830)
# Fiyat 1.0829 seviyesine düşüyor (emri tetikler)
# Fiyat yeniden 1.0850 seviyesine yükseliyor (zarar)
```

**Çözüm:** Stop emrini önemli seviyenin ötesinde bir tampon bırakarak verin
```python
# Desteğin ötesinde tampon mesafe bırak
support = 1.0830
buffer = 0.0005  # 5 pip tampon mesafesi

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Uzman İpuçları

**İpucu 1: Günlük dip seviyesiyle birlikte kullanın**
```python
# Destek kırılımı stratejisi: dünkü dibin altında satış yap
yesterday_low = 1.0835

# 5 pip altına SELL STOP emri ver
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**İpucu 2: Birden fazla zaman dilimiyle birlikte kullanın**
```python
# Birden fazla zaman dilimindeki destek seviyelerinin altına SELL STOP emri ver
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# En güçlü (en düşük) destek seviyesini kullan
main_support = min(h4_support, h1_support, m15_support)

# En güçlü desteğin altına emir ver
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Ayrıca Bakınız

- [buy_stop](buy_stop.md) - BUY STOP bekleyen emri verme
- [sell_limit](sell_limit.md) - SELL LIMIT bekleyen emri verme
- [sell_market](sell_market.md) - Hemen SELL pozisyonu açma

