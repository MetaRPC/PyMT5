# SL/TP ile BUY Pozisyonu Açma (`buy_market_with_sltp`)

> **Sugar yöntemi:** Tek çağrıda Stop Loss ve Take Profit ile piyasa fiyatından BUY pozisyonu açar.

**API Bilgileri:**

* **Yöntem:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Döndürür:** Pozisyon ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def buy_market_with_sltp(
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

- Güncel ASK fiyatından BUY pozisyonu açar
- Stop Loss ve Take Profit değerlerini otomatik ayarlar
- Hem mutlak fiyatları hem de pip gösterimini destekler
- Pip değerlerinden SL/TP hesaplamak için sembolün point değerini kullanır

**Temel davranışlar:**

- BUY için: SL giriş fiyatının altında, TP üzerindedir
- Mutlak fiyatlar (sl, tp) VEYA pip değerleri (sl_pips, tp_pips) kullanılabilir
- Pip hesabı: `price ± (pips × point × 10)`
- Pip kullanıldığında sembol bilgilerini alır
- Varsayılan slippage: 10 point

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar güncel tick verisini (ASK fiyatı) alır
2. sl_pips veya tp_pips sağlanmışsa point değerini almak için sembol bilgilerini getirir
3. SL/TP fiyatlarını hesaplar: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. stop_loss ve take_profit alanlarını içeren OrderSendRequest oluşturur
5. Emri Service → Account → gRPC üzerinden gönderir
6. Başarılı olursa ticket numarasını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`buy_market_with_sltp()` yöntemini şu durumlarda kullanın:**

- Girişten itibaren risk yönetimi gerekiyorsa (SL/TP zorunluysa)
- Fiyat hesaplamak yerine SL/TP değerlerini pip olarak ayarlamak istiyorsanız
- Sabit risk/getiri oranlı otomatik stratejiler uyguluyorsanız
- Pozisyonun en baştan korumalı olarak açılması gerekiyorsa

**Şu durumlarda kullanmayın:**

- SL/TP değerlerini sonradan eklemek istiyorsanız (`buy_market()` ardından `modify_position_sltp()` kullanın)
- Karmaşık emir değiştirme mantığı gerekiyorsa
- Başlangıçta SL/TP gerekmiyorsa

---

## 🔗 Örnekler

### Örnek 1: Pip Kullanımı (Önerilen)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL ve 100 pip TP ile BUY pozisyonu aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss giriş fiyatının 50 pip altında
        tp_pips=100,  # Take Profit giriş fiyatının 100 pip üzerinde
        comment="1:2 risk/reward"
    )

    print(f"BUY pozisyonu açıldı: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (1:2 risk/getiri)")

# Çıktı:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Örnek 2: Mutlak Fiyat Kullanımı

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel fiyatı al
    ask = await sugar.get_ask()  # 1.0850

    # Belirli SL/TP fiyatlarıyla BUY pozisyonu aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss: 1.0800 seviyesinde
        tp=1.0950,  # Take Profit: 1.0950 seviyesinde
        comment="Support/Resistance levels"
    )

    print(f"BUY fiyatı: {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Örnek 3: Risk Yönetimi Stratejisi

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Sabit risk: hesap bakiyesinin %1’i
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # %1 risk

    # Hacmi 50 pip SL değerine göre hesapla
    # EURUSD için: 0.1 lot başına 1 pip = $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Basitleştirilmiş

    # 1:2 risk/getiri oranıyla pozisyon aç
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2 kat getiri
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Pozisyon: #{ticket}")
    print(f"Risk: ${risk_amount:.2f} (bakiye ${balance} değerinin %1’i)")
    print(f"Hacim: {volume:.2f} lot")
```

---

## Sık Yapılan Hatalar

**Hata 1: Pip ile fiyatı karıştırmak**
```python
# HATA: sl/tp ile sl_pips/tp_pips değerlerini karıştırmayın
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Mutlak fiyat
    tp_pips=100     # Pip değeri
)
# İkisi de kullanılır; tp_pips, tp değerinin üzerine yazılır
```

**Çözüm:** Mutlak fiyatı VEYA pip değerini kullanın; ikisini birlikte kullanmayın
```python
# Seçenek 1: Tüm değerleri pip olarak ver
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Seçenek 2: Tüm değerleri mutlak fiyat olarak ver
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Hata 2: BUY için SL/TP yönünün yanlış olması**
```python
# HATA: SL girişin üzerinde, TP altında (ters yönde!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # YANLIŞ: SL giriş fiyatının üzerinde
    tp=1.0800   # YANLIŞ: TP giriş fiyatının altında
)
# Emir muhtemelen başarısız olur veya hemen tetiklenir
```

**Çözüm:** BUY için SL’nin aşağıda, TP’nin yukarıda olması gerektiğini unutmayın
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Doğru: SL giriş fiyatının 50 pip altında
    tp=1.0950   # Doğru: TP giriş fiyatının 100 pip üzerinde
)
```

**Hata 3: SL/TP değerlerinin girişe çok yakın olması**
```python
# HATA: Aracı kurumun minimum stop seviyesi dikkate alınmamış
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Çok yakın (aracı kurumun minimumu 10 pip)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Çözüm:** Aracı kurumun minimum stop seviyesini kontrol edin
```python
# Makul SL/TP mesafeleri kullan
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Aracı kurumun minimum seviyesinin üzerinde
    tp_pips=40
)
```

---

## Uzman İpuçları

**İpucu 1: Hızlı 1:2 risk/getiri oranı**
```python
# 1:2 risk/getiri oranı için TP değerini SL’nin 2 katı olarak ayarla
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pip

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**İpucu 2: Semboller arasında tutarlı risk için pip kullanın**
```python
# Aynı pip değerleri farklı sembollerde de kullanılabilir
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} pozisyonu: #{ticket}")
```

**İpucu 3: Gerçek risk tutarını hesaplayın**
```python
# İşlemden önce gerçek dolar riskini kontrol et
sl_pips = 50
volume = 0.1

# EURUSD için: 0.1 lot başına 1 pip ≈ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"{volume} lot ve {sl_pips} pip SL için risk: ${risk_dollars}")

if risk_dollars <= 100:  # Maksimum risk kontrolü
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Ayrıca Bakınız

- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP ile SELL pozisyonu açma
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP içeren BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - SL/TP içermeyen BUY pozisyonu açma
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Pozisyon açıldıktan sonra SL/TP değerlerini değiştirme
