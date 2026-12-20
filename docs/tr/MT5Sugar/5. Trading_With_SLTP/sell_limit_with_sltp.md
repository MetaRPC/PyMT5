# SL/TP ile SELL LIMIT Emri Verme (`sell_limit_with_sltp`)

> **Sugar yöntemi:** Stop Loss ve Take Profit içeren SELL LIMIT bekleyen emrini verir.

**API Bilgileri:**

* **Yöntem:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Döndürür:** Emir ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Evet | `0.0` | Limit fiyatı (güncel BID değerinin ÜZERİNDE olmalıdır) |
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

- Güncel fiyatın üzerine SELL LIMIT emri verir
- Bekleyen emre SL/TP değerlerini ekler
- Emir gerçekleştiğinde SL/TP otomatik olarak etkinleşir
- Hem mutlak fiyatları hem de giriş fiyatına göre pip değerlerini destekler

**Temel davranışlar:**

- SELL LIMIT fiyatı güncel BID değerinin ÜZERİNDE olmalıdır
- SL/TP güncel fiyata göre değil, giriş fiyatına göre hesaplanır
- SELL için: SL giriş fiyatının üzerinde, TP altındadır
- Pip hesabında referans olarak giriş fiyatı kullanılır
- Fiyat seviyesine ulaşılana kadar emir beklemede kalır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.sell_limit_with_sltp()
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
3. SL/TP değerlerini giriş fiyatına göre hesaplar: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. TMT5_ORDER_TYPE_SELL_LIMIT ve SL/TP ile OrderSendRequest oluşturur
5. Emri Service → Account → gRPC üzerinden gönderir
6. Emir ticket numarasını döndürür; emir beklemede kalır

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`sell_limit_with_sltp()` yöntemini şu durumlarda kullanın:**

- Otomatik risk yönetimiyle daha yüksek fiyattan satış yapmak istiyorsanız
- Önceden belirlenmiş SL/TP ile giriş planlıyorsanız
- Koruma içeren yükselişte satış stratejisi uyguluyorsanız
- Piyasa hareket etmeden önce emirleri hazırlıyorsanız

**Şu durumlarda kullanmayın:**

- Hemen giriş yapmanız gerekiyorsa (`sell_market_with_sltp()` kullanın)
- Emir gerçekleştikten sonra SL/TP değerlerini değiştirmek istiyorsanız
- Fiyat limit seviyesine hiç ulaşmayabilir

---

## 🔗 Örnekler

### Örnek 1: Pip ile Korumalı Yükselişte Satış

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel BID: 1.0850
    # SL/TP ile 1.0870 seviyesine SELL LIMIT emri ver
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 1.0870 giriş fiyatının 50 pip üzerinde
        tp_pips=100,  # 1.0870 giriş fiyatının 100 pip altında
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT emri: #{ticket}, 1.0870 seviyesinde")
    print(f"Gerçekleştiğinde: SL=1.0920, TP=1.0770")
```

### Örnek 2: Direnç Seviyesinden Giriş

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

    # Direnç seviyesi: 1.0900
    resistance = 1.0900

    # Direnç seviyesine mutlak SL/TP değerleriyle SELL LIMIT emri ver
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL direnç seviyesinin 30 pip üzerinde
        tp=resistance - 0.0100,  # TP 100 pip aşağıda
        comment="Resistance rejection"
    )

    print(f"Direnç {resistance} seviyesindeki emir: #{ticket}")
```

### Örnek 3: Kademeli Kâr Hedefleri

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Önce SELL pozisyonu aç
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Ardından kâr hedefleri olarak SELL LIMIT emirleri ver
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pip: 0.1 lot kapat, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pip: 0.1 lot kapat, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pip: 0.1 lot kapat, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Kâr hedefi #{ticket}, {entry} seviyesinde")
```

---

## Sık Yapılan Hatalar

**Hata 1: Giriş fiyatının güncel BID değerinin altında olması**
```python
# HATA: SELL LIMIT güncel fiyatın ÜZERİNDE olmalıdır
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Güncel BID değerinin altında
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Çözüm:** Limit fiyatının güncel BID değerinin üzerinde olduğundan emin olun
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 seviyesinin üzerinde

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Hata 2: SELL için SL/TP yönünün yanlış olması**
```python
# HATA: SL girişin altında, TP üzerinde (ters yönde!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # YANLIŞ: Giriş fiyatının altında
    tp=1.0900   # YANLIŞ: Giriş fiyatının üzerinde
)
```

**Çözüm:** SELL için SL girişin üzerinde, TP altındadır
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Giriş fiyatının üzerinde (1.0920)
    tp=entry - 0.0100   # Giriş fiyatının altında (1.0770)
)
```

**Hata 3: Hesabı giriş fiyatı yerine güncel fiyattan yapmak**
```python
# YANLIŞ: SL/TP değerleri giriş fiyatına değil, güncel fiyata göre belirleniyor
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # YANLIŞ: Güncel fiyata göre (1.0900)
    tp=bid - 0.0100   # YANLIŞ: Güncel fiyata göre (1.0750)
)
# Emir 1.0870 seviyesinde gerçekleştiğinde SL yalnızca 30 pip uzakta olur!
```

**Çözüm:** Pip kullanın veya hesabı giriş fiyatına göre yapın
```python
entry = 1.0870

# Seçenek 1: Pip kullan (otomatik hesaplama)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # Giriş fiyatından 50 pip
    tp_pips=100   # Giriş fiyatından 100 pip
)

# Seçenek 2: Giriş fiyatına göre hesapla
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Giriş fiyatına göre
    tp=entry - 0.0100   # Giriş fiyatına göre
)
```

---

## Uzman İpuçları

**İpucu 1: Emirleri önemli seviyelere önceden yerleştirin**
```python
# Piyasa dirence ulaşmadan önce emirleri ver
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} direnç emri verildi")
```

**İpucu 2: Giriş mesafesine göre dinamik SL**
```python
# Yakın hedefler için daha dar SL kullan
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Yakın hedef = dar SL
    (1.0880, 40),  # Orta mesafeli hedef = orta genişlikte SL
    (1.0900, 50)   # Uzak hedef = daha geniş SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**İpucu 3: Pozisyonu kademeli artırmayla birlikte kullanın**
```python
# Küçük bir pozisyon aç, limit emirleriyle ekleme yap
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Fiyat dirence yükselirse pozisyona ekleme yap
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pip yukarıda
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"İlk pozisyon: #{initial}, ek pozisyon: #{add_on}")
```

---

## 📚 Ayrıca Bakınız

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP içeren BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP ile piyasadan SELL pozisyonu açma
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SL/TP içermeyen SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Emir gerçekleştikten sonra SL/TP değerlerini değiştirme
