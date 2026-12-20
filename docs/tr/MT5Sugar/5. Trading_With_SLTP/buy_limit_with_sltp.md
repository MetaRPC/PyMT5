# SL/TP ile BUY LIMIT Emri Verme (`buy_limit_with_sltp`)

> **Sugar yöntemi:** Stop Loss ve Take Profit içeren BUY LIMIT bekleyen emrini verir.

**API Bilgileri:**

* **Yöntem:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Döndürür:** Emir ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `price` | `float` | Evet | `0.0` | Limit fiyatı (güncel ASK değerinin ALTINDA olmalıdır) |
| `sl` | `Optional[float]` | Hayır | `None` | Stop Loss fiyatı (mutlak fiyat) |
| `tp` | `Optional[float]` | Hayır | `None` | Take Profit fiyatı (mutlak fiyat) |
| `sl_pips` | `Optional[float]` | Hayır | `None` | Giriş fiyatından pip cinsinden Stop Loss (sl alternatifi) |
| `tp_pips` | `Optional[float]` | Hayır | `None` | Giriş fiyatından pip cinsinden Take Profit (tp alternatifi) |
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

- Güncel fiyatın altına BUY LIMIT emri verir
- Bekleyen emre SL/TP değerlerini ekler
- Emir gerçekleştiğinde SL/TP otomatik olarak etkinleşir
- Hem mutlak fiyatları hem de giriş fiyatına göre pip değerlerini destekler

**Temel davranışlar:**

- BUY LIMIT fiyatı güncel ASK değerinin ALTINDA olmalıdır
- SL/TP güncel fiyata göre değil, giriş fiyatına göre hesaplanır
- BUY için: SL giriş fiyatının altında, TP üzerindedir
- Pip hesabında referans olarak giriş fiyatı kullanılır
- Fiyat seviyesine ulaşılana kadar emir beklemede kalır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.buy_limit_with_sltp()
    ↓ pip değerleri verilmişse, sembol bilgisini alır
MT5Sugar.get_symbol_info()
    ↓ giriş fiyatına göre SL/TP hesaplar
    ↓ SL/TP içeren OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, giriş fiyatı parametresini doğrular
2. sl_pips veya tp_pips sağlanmışsa point değerini almak için sembol bilgilerini getirir
3. SL/TP değerlerini giriş fiyatına göre hesaplar: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. TMT5_ORDER_TYPE_BUY_LIMIT ve SL/TP ile OrderSendRequest oluşturur
5. Emri Service → Account → gRPC üzerinden gönderir
6. Emir ticket numarasını döndürür; emir beklemede kalır

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`buy_limit_with_sltp()` yöntemini şu durumlarda kullanın:**

- Otomatik risk yönetimiyle daha düşük fiyattan alım yapmak istiyorsanız
- Önceden belirlenmiş SL/TP ile giriş planlıyorsanız
- Koruma içeren düşüşte alım stratejisi uyguluyorsanız
- Piyasa hareket etmeden önce emirleri hazırlıyorsanız

**Şu durumlarda kullanmayın:**

- Hemen giriş yapmanız gerekiyorsa (`buy_market_with_sltp()` kullanın)
- Emir gerçekleştikten sonra SL/TP değerlerini değiştirmek istiyorsanız
- Fiyat limit seviyesine hiç ulaşmayabilir

---

## 🔗 Örnekler

### Örnek 1: Pip ile Korumalı Düşüşte Alım

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel ASK: 1.0850
    # SL/TP ile 1.0840 seviyesine BUY LIMIT emri ver
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 1.0840 giriş fiyatının 50 pip altında
        tp_pips=100,  # 1.0840 giriş fiyatının 100 pip üzerinde
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT emri: #{ticket}, 1.0840 seviyesinde")
    print(f"Gerçekleştiğinde: SL=1.0790, TP=1.0940")
```

### Örnek 2: Destek Seviyesinden Giriş

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Destek seviyesi: 1.0820
    support = 1.0820

    # Destek seviyesine mutlak SL/TP değerleriyle BUY LIMIT emri ver
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL destek seviyesinin 30 pip altında
        tp=support + 0.0100,  # TP 100 pip yukarıda
        comment="Support bounce"
    )

    print(f"Destek {support} seviyesindeki emir: #{ticket}")
```

### Örnek 3: Korumalı Grid İşlemi

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel ASK: 1.0850
    # Aşağıya BUY LIMIT emirlerinden oluşan bir grid yerleştir
    base_price = 1.0840
    grid_step = 0.0010  # 10 pip

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid emri #{ticket}, {entry_price} seviyesinde")

    print(f"Toplam grid emri: {len(tickets)}")
```

---

## Sık Yapılan Hatalar

**Hata 1: SL/TP hesabında güncel fiyatı kullanmak**
```python
# YANLIŞ: SL/TP değerlerini güncel fiyata göre hesaplamak
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# HATA: SL/TP güncel fiyata (1.0850) değil, giriş fiyatına (1.0840) göre belirlenmelidir
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # YANLIŞ: Güncel fiyata göre hesaplanmış
    tp=ask + 0.0100   # YANLIŞ: Güncel fiyata göre hesaplanmış
)
```

**Çözüm:** SL/TP değerlerini giriş fiyatına göre hesaplayın veya pip kullanın
```python
entry_price = 1.0840

# Seçenek 1: Pip kullan (giriş fiyatına göre otomatik hesaplanır)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Seçenek 2: Giriş fiyatına göre hesapla
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Giriş fiyatına göre
    tp=entry_price + 0.0100   # Giriş fiyatına göre
)
```

**Hata 2: Giriş fiyatının güncel ASK değerinin üzerinde olması**
```python
# HATA: BUY LIMIT güncel fiyatın ALTINDA olmalıdır
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Güncel ASK değerinin üzerinde
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Çözüm:** Limit fiyatının güncel ASK değerinin altında olduğundan emin olun
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 seviyesinin altında

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Hata 3: SL/TP yönünü unutmak**
```python
# HATA: SL girişin üzerinde, TP altında (ters yönde!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # YANLIŞ: Giriş fiyatının üzerinde
    tp=1.0830   # YANLIŞ: Giriş fiyatının altında
)
```

**Çözüm:** BUY için SL girişin altında, TP üzerindedir
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Giriş fiyatının altında
    tp=entry + 0.0100   # Giriş fiyatının üzerinde
)
```

---

## Uzman İpuçları

**İpucu 1: Daha anlaşılır emirler için pip kullanın**
```python
# Pip değerleri SL/TP seviyelerini giriş fiyatına göre otomatik hesaplar
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 1.0790 olur
    tp_pips=100,  # 1.0940 olur
    comment="Clean setup"
)
```

**İpucu 2: Emirleri bilinen seviyelere önceden yerleştirin**
```python
# Ekonomik takvim: 1.0820 seviyesinde destek
# Piyasa seviyeye ulaşmadan önce emir ver
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Fiyat 1.0820 seviyesine düşene kadar emir bekler
```

**İpucu 3: Emir durumunu daha sonra kontrol edin**
```python
# Emri ver
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Daha sonra gerçekleşip gerçekleşmediğini kontrol et
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"#{ticket} numaralı emir gerçekleşti ve artık bir pozisyon")
        break

if not filled:
    print(f"#{ticket} numaralı emir hâlâ beklemede")
```

---

## 📚 Ayrıca Bakınız

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP içeren SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP ile piyasadan BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - SL/TP içermeyen BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Emir gerçekleştikten sonra SL/TP değerlerini değiştirme
