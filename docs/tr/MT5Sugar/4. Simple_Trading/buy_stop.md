# BUY STOP Emri Verme (`buy_stop`)

> **Sugar yöntemi:** Güncel fiyatın üzerinden alım yapmak için BUY STOP bekleyen emrini verir (kırılma girişi).

**API Bilgileri:**

* **Yöntem:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Döndürür:** Emir ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def buy_stop(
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
| `price` | `float` | Evet | `0.0` | Stop fiyatı (güncel ASK değerinin ÜZERİNDE olmalıdır) |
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

- Bekleyen BUY STOP emri oluşturur
- ASK fiyatı belirtilen seviyeye yükseldiğinde emir tetiklenir
- Tetiklendiğinde otomatik olarak BUY pozisyonuna dönüşür
- Tetiklenene veya iptal edilene kadar emir beklemede kalır

**Temel davranışlar:**

- BUY STOP fiyatı güncel ASK değerinin ÜZERİNDE olmalıdır
- Kırılma işlemlerinde kullanılır (fiyat direnci aştığında alım)
- Stop fiyatına ulaşılınca piyasa fiyatından gerçekleşir (tam stop fiyatından değil)
- Trend takip stratejileri için kullanışlıdır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.buy_stop()
    ↓ OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, TMT5_ORDER_TYPE_BUY_STOP ile OrderSendRequest oluşturur
2. Sugar, Service.place_order() yöntemini istekle çağırır
3. Service, isteği Account.order_send() yöntemine iletir
4. Account, terminale gRPC isteği gönderir
5. Sugar, returned_code == 10009 (TRADE_RETCODE_DONE) olduğunu doğrular
6. result.order içindeki emir ticket numarasını döndürür
7. Fiyat stop seviyesine ulaşana kadar emir beklemede kalır

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`buy_stop()` yöntemini şu durumlarda kullanın:**

- Direnç üzerindeki kırılmalarda işlem yapıyorsanız
- Yükseliş trendini takip ediyorsanız (momentumla alım)
- Yalnızca fiyat yönü doğruladığında giriş yapmak istiyorsanız
- Kırılma stratejileri uyguluyorsanız

**Şu durumlarda kullanmayın:**

- Pozisyonu hemen açmanız gerekiyorsa (`buy_market()` kullanın)
- Daha düşük fiyattan alım istiyorsanız (`buy_limit()` kullanın)
- Fiyat stop seviyesine ulaşmadan tersine dönebilir
- Yatay piyasada işlem yapıyorsanız (sahte kırılmalar)

---

## 🔗 Örnekler

### Örnek 1: Temel Kırılma Girişi

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel ASK: 1.0850
    # Direnç seviyesi: 1.0870
    # Direncin üzerine BUY STOP emri ver
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP emri verildi: #{ticket}")

# Çıktı:
# BUY STOP order placed: #123456793
```

### Örnek 2: Birden Fazla Kırılma Seviyesi

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel fiyat: 1.0850
    # Önemli direnç seviyeleri
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Her direnç seviyesinin biraz üzerine BUY STOP emri ver
        stop_price = resistance + 0.0005  # 5 pip üzerinde

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP {stop_price} seviyesinde: #{ticket}")

    print(f"Toplam kırılma emri: {len(tickets)}")
```

### Örnek 3: BUY STOP ile Trend Takibi

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel tepe değerini al
    ask = await sugar.get_ask()

    # Güncel fiyatın 20 pip üzerine BUY STOP emri ver
    # (yalnızca yükseliş trendi sürerse pozisyon açar)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pip üzerinde

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP {stop_price} seviyesinde (yükseliş trendini doğrular)")
    print(f"Emir: #{ticket}")
```

---

## Sık Yapılan Hatalar

**Hata 1: Fiyatın güncel ASK değerinin altında olması**
```python
# HATA: BUY STOP güncel fiyatın ÜZERİNDE olmalıdır
# Güncel ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Güncel fiyatın altında
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Çözüm:** Stop fiyatının güncel ASK değerinin üzerinde olduğundan emin olun
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (güncel fiyatın üzerinde)
ticket = await sugar.buy_stop(price=stop_price)
```

**Hata 2: BUY STOP ile BUY LIMIT emirlerini karıştırmak**
```python
# BUY LIMIT: Güncel fiyatın ALTINDAN alım (daha iyi fiyat)
# BUY STOP: Güncel fiyatın ÜZERİNDEN alım (kırılma)

# Güncel fiyat: 1.0850

# LIMIT: Fiyat 1.0840 seviyesine düşerse alım yap
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Fiyat 1.0870 seviyesine yükselirse alım yap
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Hata 3: Sahte kırılmalar**
```python
# Fiyat stop seviyesine dokunup tersine dönüyor
# Emir 1.0870 seviyesinde tetikleniyor, ardından fiyat 1.0850 seviyesine düşüyor
# Sonuç: Anında zarar

# 1.0870 seviyesine stop emri verildi
ticket = await sugar.buy_stop(price=1.0870)
# Fiyat 1.0871 seviyesine sıçrıyor (emri tetikler)
# Fiyat yeniden 1.0850 seviyesine düşüyor (zarar)
```

**Çözüm:** Stop emrini önemli seviyenin ötesinde bir tampon bırakarak verin
```python
# Direncin ötesinde tampon mesafe bırak
resistance = 1.0870
buffer = 0.0005  # 5 pip tampon mesafesi

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Uzman İpuçları

**İpucu 1: Stop Loss ile birlikte kullanın**
```python
# BUY STOP emrini, pozisyon açılınca SL ekleme planıyla ver
stop_price = 1.0870
stop_loss = 1.0850  # giriş fiyatının 20 pip altında

# Emri ver
ticket = await sugar.buy_stop(price=stop_price)

# Emir gerçekleşip pozisyona dönüştükten sonra SL ekle
# Pozisyon açılınca izleyip gerekli değişikliği yap
```

**İpucu 2: Günlük tepe seviyesiyle birlikte kullanın**
```python
# Kırılma stratejisi: dünkü tepenin üzerinden alım yap
yesterday_high = 1.0865

# 5 pip üzerine BUY STOP emri ver
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Ayrıca Bakınız

- [sell_stop](sell_stop.md) - SELL STOP bekleyen emri verme
- [buy_limit](buy_limit.md) - BUY LIMIT bekleyen emri verme
- [buy_market](buy_market.md) - Hemen BUY pozisyonu açma
