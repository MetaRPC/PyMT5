# SL/TP ile SELL Pozisyonu Açma (`sell_market_with_sltp`)

> **Sugar yöntemi:** Tek çağrıda Stop Loss ve Take Profit ile piyasa fiyatından SELL pozisyonu açar.

**API Bilgileri:**

* **Yöntem:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Döndürür:** Pozisyon ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Hayır | `0.01` | Lot cinsinden pozisyon hacmi |
| `sl` | `Optional[float]` | Hayır | `None` | Stop Loss fiyatı (mutlak fiyat) |
| `tp` | `Optional[float]` | Hayır | `None` | Take Profit fiyatı (mutlak fiyat) |
| `sl_pips` | `Optional[float]` | Hayır | `None` | Pip cinsinden Stop Loss (sl alternatifi) |
| `tp_pips` | `Optional[float]` | Hayır | `None` | Pip cinsinden Take Profit (tp alternatifi) |
| `comment` | `str` | Hayır | `""` | Emir yorumu (terminalde görünür) |
| `magic` | `int` | Hayır | `0` | Emirleri tanımlamak için magic number |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `int` | Pozisyon ticket numarası (benzersiz tanımlayıcı) |

**Şu hatalar oluşabilir:**

- Sembol belirtilmemişse ve varsayılan sembol ayarlanmamışsa `ValueError`
- Emir yürütme başarısız olursa `RuntimeError` (`returned_code != 10009`)

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Güncel BID fiyatından SELL pozisyonu açar
- Stop Loss ve Take Profit değerlerini otomatik ayarlar
- Hem mutlak fiyatları hem de pip gösterimini destekler
- Pip değerlerinden SL/TP hesaplamak için sembolün point değerini kullanır

**Temel davranışlar:**

- SELL için: SL giriş fiyatının üzerinde, TP altındadır
- Mutlak fiyatlar (sl, tp) VEYA pip değerleri (sl_pips, tp_pips) kullanılabilir
- Pip hesabı: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Pip kullanıldığında sembol bilgilerini alır
- Varsayılan slippage: 10 point

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.sell_market_with_sltp()
    ↓ fiyatı alır
MT5Service.get_symbol_tick()
    ↓ pip değerleri verilmişse, sembol bilgisini alır
MT5Sugar.get_symbol_info()
    ↓ SL/TP fiyatlarını hesaplar
    ↓ SL/TP içeren OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar güncel tick verisini (BID fiyatı) alır
2. sl_pips veya tp_pips sağlanmışsa point değerini almak için sembol bilgilerini getirir
3. SL/TP fiyatlarını hesaplar: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. stop_loss ve take_profit alanlarını içeren OrderSendRequest oluşturur
5. Emri Service → Account → gRPC üzerinden gönderir
6. Başarılı olursa ticket numarasını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`sell_market_with_sltp()` yöntemini şu durumlarda kullanın:**

- Girişten itibaren risk yönetimi gerekiyorsa (SL/TP zorunluysa)
- Fiyat hesaplamak yerine SL/TP değerlerini pip olarak ayarlamak istiyorsanız
- Sabit risk/getiri oranlı otomatik stratejiler uyguluyorsanız
- Tanımlı riskle fiyatın düşmesini bekliyorsanız

**Şu durumlarda kullanmayın:**

- SL/TP değerlerini sonradan eklemek istiyorsanız (`sell_market()` ardından `modify_position_sltp()` kullanın)
- Karmaşık emir değiştirme mantığı gerekiyorsa
- Başlangıçta SL/TP gerekmiyorsa

---

## 🔗 Örnekler

### Örnek 1: Pip Kullanımı (Önerilen)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL ve 100 pip TP ile SELL pozisyonu aç
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss giriş fiyatının 50 pip üzerinde
        tp_pips=100,  # Take Profit giriş fiyatının 100 pip altında
        comment="1:2 risk/reward"
    )

    print(f"SELL pozisyonu açıldı: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (1:2 risk/getiri)")

# Çıktı:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Örnek 2: Mutlak Fiyat Kullanımı

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel fiyatı al
    bid = await sugar.get_bid()  # 1.0850

    # Belirli SL/TP fiyatlarıyla SELL pozisyonu aç
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss: 1.0900 (giriş fiyatının üzerinde)
        tp=1.0750,  # Take Profit: 1.0750 (giriş fiyatının altında)
        comment="Resistance/Support levels"
    )

    print(f"SELL fiyatı: {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Örnek 3: Düşüş Trendi Stratejisi

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Düşüş trendi olup olmadığını kontrol et (basitleştirilmiş)
    bid = await sugar.get_bid()

   # Düşüşün sürmesini bekleyerek SELL pozisyonu aç
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Dar stop seviyesi
        tp_pips=120,  # 3 kat getiri
        comment="Downtrend continuation"
    )

    print(f"SELL pozisyonu: #{ticket}")
    print(f"Risk/getiri: 1:3")

    # Pozisyonu izle
    floating_profit = await sugar.get_floating_profit()
    print(f"Güncel P&L: ${floating_profit:.2f}")
```

---

## Sık Yapılan Hatalar

**Hata 1: SELL için SL/TP yönünün yanlış olması**
```python
# HATA: SL girişin altında, TP üzerinde (ters yönde!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # YANLIŞ: SL giriş fiyatının altında
    tp=1.0900   # YANLIŞ: TP giriş fiyatının üzerinde
)
# Emir muhtemelen başarısız olur veya hemen tetiklenir
```

**Çözüm:** SELL için SL’nin yukarıda, TP’nin aşağıda olması gerektiğini unutmayın
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Doğru: SL giriş fiyatının 50 pip üzerinde
    tp=1.0750   # Doğru: TP giriş fiyatının 100 pip altında
)
```

**Hata 2: BUY ve SELL için SL/TP mantığını karıştırmak**
```python
# BUY için SL girişin altında, TP üzerindedir
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # Giriş fiyatının 50 pip ALTINDA
    tp_pips=100  # Giriş fiyatının 100 pip ÜZERİNDE
)

# SELL için SL girişin üzerinde, TP altındadır (tam tersi!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # Giriş fiyatının 50 pip ÜZERİNDE
    tp_pips=100  # Giriş fiyatının 100 pip ALTINDA
)
```

**Hata 3: Birden fazla işlemde aynı mutlak fiyatları kullanmak**
```python
# HATA: Piyasa hareket etti; eski SL/TP fiyatları artık geçersiz
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# Bir saat sonra fiyat 1.0800 seviyesinde
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Hâlâ geçerli ancak çok uzakta (100 pip!)
    tp=1.0750   # Seviyeye çoktan ulaşıldı! Emir başarısız olur
)
```

**Çözüm:** Tutarlı sonuç için pip kullanın
```python
# Güncel fiyattan bağımsız olarak çalışır
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Daha sonra da doğru şekilde çalışır
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Uzman İpuçları

**İpucu 1: Daha iyi giriş fiyatıyla kademeli SELL**
```python
# Fiyat düşüyorsa daha iyi bir giriş için bekle
initial_bid = await sugar.get_bid()  # 1.0850

# 60 saniye bekle
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Daha iyi giriş (fiyat düştü)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**İpucu 2: Direnç seviyeleriyle birlikte kullanın**
```python
# Dirençte, SL direnç seviyesinin üzerinde olacak şekilde satış yap
resistance = 1.0900
bid = await sugar.get_bid()

# Yalnızca direnç yakınında işlem yap
if abs(bid - resistance) < 0.0010:  # 10 pip mesafede
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL direnç seviyesinin 10 pip üzerinde
        tp=resistance - 0.0100,  # TP 100 pip aşağıda
        comment="Sell at resistance"
    )
```

**İpucu 3: Birden fazla pozisyonla kademeli giriş yapın**
```python
# Farklı TP seviyeleriyle birden fazla SELL pozisyonu aç
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75 ve 100 pip TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} kademeli pozisyon açıldı")
```

---

## 📚 Ayrıca Bakınız

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP ile BUY pozisyonu açma
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP içeren SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SL/TP içermeyen SELL pozisyonu açma
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Pozisyon açıldıktan sonra SL/TP değerlerini değiştirme
