# SELL LIMIT Emri Verme (`sell_limit`)

> **Sugar yöntemi:** Güncel fiyatın üzerinden satış yapmak için SELL LIMIT bekleyen emrini verir.

**API Bilgileri:**

* **Yöntem:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Döndürür:** Emir ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def sell_limit(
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
| `price` | `float` | Evet | `0.0` | Limit fiyatı (güncel BID değerinin ÜZERİNDE olmalıdır) |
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

- Bekleyen SELL LIMIT emri oluşturur
- BID fiyatı belirtilen seviyeye yükseldiğinde emir tetiklenir
- Tetiklendiğinde otomatik olarak SELL pozisyonuna dönüşür
- Tetiklenene veya iptal edilene kadar emir beklemede kalır

**Temel davranışlar:**

- SELL LIMIT fiyatı güncel BID değerinin ÜZERİNDE olmalıdır
- Emir yalnızca belirtilen fiyattan veya daha iyi bir fiyattan gerçekleşir
- Daha yüksek fiyattan satış (yükselişte satış) için kullanılır
- Slippage uygulanmaz (limit emir belirtilen fiyattan gerçekleşir)

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.sell_limit()
    ↓ OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, TMT5_ORDER_TYPE_SELL_LIMIT ile OrderSendRequest oluşturur
2. Sugar, Service.place_order() yöntemini istekle çağırır
3. Service, isteği Account.order_send() yöntemine iletir
4. Account, terminale gRPC isteği gönderir
5. Sugar, returned_code == 10009 (TRADE_RETCODE_DONE) olduğunu doğrular
6. result.order içindeki emir ticket numarasını döndürür
7. Fiyata ulaşılana kadar emir terminalde beklemede kalır

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`sell_limit()` yöntemini şu durumlarda kullanın:**

- Yükselişi bekleyip daha yüksek fiyattan satış yapmak istiyorsanız
- Fiyat seviyeye ulaşmadan giriş planlıyorsanız
- Fiyatın yükselip ardından düşmesini bekliyorsanız (zirvede satış)
- Yükselişte satış stratejisi uyguluyorsanız

**Şu durumlarda kullanmayın:**

- Pozisyonu hemen açmanız gerekiyorsa (`sell_market()` kullanın)
- Güncel fiyatın altından satış istiyorsanız (`sell_stop()` kullanın)
- Fiyat limit seviyesine hiç ulaşmayabilir; piyasa emrini değerlendirin

---

## 🔗 Örnekler

### Örnek 1: Temel SELL LIMIT Emri

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel BID: 1.0850
    # Güncel fiyatın üzerindeki 1.0860 seviyesine SELL LIMIT emri ver
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT emri verildi: #{ticket}")

# Çıktı:
# SELL LIMIT order placed: #123456792
```

### Örnek 2: Take Profit Hedefleri

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Önce BUY pozisyonu aç
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY pozisyonu: #{buy_ticket}")

    # Kâr hedefleri olarak SELL LIMIT emirleri belirle
    # Güncel fiyat: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Kâr al 30 pip: 0.1 lot
        (0.1, bid + 0.0050),  # Kâr al 50 pip: 0.1 lot
        (0.1, bid + 0.0100)   # Kâr al 100 pip: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Kâr hedefi #{ticket}, {price} seviyesinde")
```

### Örnek 3: Direnç Seviyesinde Satış

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bilinen direnç seviyesi
    resistance = 1.0900

    # Güncel fiyat
    bid = await sugar.get_bid()

    # Emri yalnızca direnç seviyesinin altındaysa ver
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"Direnç {resistance} seviyesinde SELL LIMIT: #{ticket}")

        # Dirence olan mesafe
        pips_away = (resistance - bid) / 0.0001
        print(f"Dirence {pips_away:.1f} pip kaldı")
    else:
        print("Fiyat zaten direnç seviyesinin üzerinde")
```

---

## Sık Yapılan Hatalar

**Hata 1: Fiyatın güncel BID değerinin altında olması**
```python
# HATA: SELL LIMIT güncel fiyatın ÜZERİNDE olmalıdır
# Güncel BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Güncel fiyatın altında
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Çözüm:** Limit fiyatının güncel BID değerinin üzerinde olduğundan emin olun
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (güncel fiyatın üzerinde)
ticket = await sugar.sell_limit(price=limit_price)
```

**Hata 2: BUY pozisyonunu kapatmakla karıştırmak**
```python
# YANLIŞ: SELL LIMIT emrinin BUY pozisyonunu kapatacağını sanmak
buy_ticket = await sugar.buy_market()

# Bu, BUY pozisyonunu KAPATMAZ
# Yeni bir bekleyen SELL LIMIT emri oluşturur
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY pozisyonunu kapatmak için şunu kullanın:
await sugar.close_position(buy_ticket)
```

**Hata 3: Güncel fiyattan çok uzakta olması**
```python
# Fiyat çok uzaktaysa emir hiç gerçekleşmeyebilir
bid = await sugar.get_bid()  # 1.0850

# 500 pip yukarıya emir vermek (fiyata hiç ulaşılmayabilir)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Emir süresiz olarak beklemede kalır
```

**Çözüm:** Gerçekçi fiyat hedefleri kullanın
```python
bid = await sugar.get_bid()

# Makul hedef: 20-50 pip yukarısı
realistic_target = bid + 0.0030  # 30 pip
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Uzman İpuçları

**İpucu 1: Grid satış stratejisi**
```python
# Güncel fiyatın üzerine birden fazla SELL LIMIT emri ver
bid = await sugar.get_bid()

# Her 10 pipte bir grid oluştur
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pip
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid seviyesi {i}: {price}")
```

**İpucu 2: Destek/direnç seviyeleriyle birlikte kullanın**
```python
# Teknik analize göre direnç seviyesine emir ver
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Üstteki en yakın direnç seviyesine SELL LIMIT emri ver
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Direnç seviyesinde emir verildi: {level}")
        break
```

---

## 📚 Ayrıca Bakınız

- [buy_limit](buy_limit.md) - BUY LIMIT bekleyen emri verme
- [sell_stop](sell_stop.md) - SELL STOP bekleyen emri verme
- [sell_market](sell_market.md) - Hemen SELL pozisyonu açma
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SL/TP içeren SELL LIMIT
