# Pozisyonun Yalnızca Take Profit Değerini Değiştirme (`modify_position_tp`)

> **Sugar yöntemi:** Pozisyonun yalnızca Take Profit değerini değiştirmeye yarayan pratik bir yöntemdir.

**API Bilgileri:**

* **Yöntem:** `sugar.modify_position_tp(ticket, tp)`
* **Döndürür:** Değişiklik başarılıysa `True`, değilse `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Evet | - | Pozisyon ticket numarası |
| `tp` | `float` | Evet | - | Yeni Take Profit fiyatı |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | Değişiklik başarılıysa (return_code == 10009) `True`, değilse `False` |

**Şu hata oluşabilir:**
- Verilen ticket numarasına sahip pozisyon bulunamazsa `ValueError`

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Yalnızca Take Profit fiyatını değiştirir
- Stop Loss değerini değiştirmez
- `modify_position_sltp()` için daha pratik bir wrapper sağlar
- Yalnızca TP değişiklikleri için daha sade bir kullanım sunar

**Temel davranışlar:**

- Stop Loss değişmeden kalır
- Aracı kurumun minimum stop seviyesine uyulmalıdır
- TP, pozisyon yönü için geçerli olmalıdır
- Dahili olarak `modify_position_sltp(ticket, sl=None, tp=tp)` çağrılır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.modify_position_tp()
    ↓ çağırır
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ pozisyonu getirir
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest oluşturur
MT5Service.modify_order()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, tp parametresi ve sl=None ile modify_position_sltp() çağırır
2. Çağrı zincirinin tamamı için [modify_position_sltp](modify_position_sltp.md) sayfasına bakın
3. Mevcut pozisyondaki Stop Loss değeri korunur

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Dahili çağrı: `src/pymt5/mt5_sugar.py:1196`

---

## Ne Zaman Kullanılır

**`modify_position_tp()` yöntemini şu durumlarda kullanın:**

- Yalnızca Take Profit değerini değiştirmeniz gerekiyorsa
- Kâr hedefini ileri taşımak için
- TP bulunmayan pozisyona TP eklemek için
- Stop Loss değerinin değişmeden kalması gerekiyorsa

**Şu durumlarda kullanmayın:**

- Hem SL hem TP değerini değiştirmek istiyorsanız (`modify_position_sltp()` kullanın)
- Yalnızca SL değerini değiştirmek istiyorsanız (`modify_position_sl()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: Pozisyona TP Ekleme

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyonu TP olmadan aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Başlangıçta TP yok
    )

    print(f"Pozisyon açıldı: #{ticket}, yalnızca SL ayarlı")

    # Daha sonra Take Profit ekle
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pip TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP şu seviyeye eklendi: {tp_price}")

```

### Örnek 2: Kâr Hedefini İleri Taşıma

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Daha temkinli bir TP ile pozisyon aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Temkinli 1:1 risk/getiri oranı
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"İlk TP: {initial_tp} (50 pip)")

    # Trend sürerse TP hedefini ileri taşı
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP hedefini 100 pip ileri taşı
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP hedefi {new_tp} seviyesine taşındı (100 pip)")

```

### Örnek 3: Volatiliteye Göre Dinamik TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyonu aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # TP değerini son fiyat hareketine göre hesapla (basitleştirilmiş)
    # Gerçek kullanımda ATR veya başka bir volatilite ölçüsü kullan
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP değerini mevcut spread’in 3 katına ayarla
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dinamik TP {tp_price} seviyesine ayarlandı")
        print(f"TP mesafesi: {tp_distance:.5f}")

```

---

## Sık Yapılan Hatalar

**Hata 1: SL değerinin değişmeden kaldığını unutmak**
```python
# Pozisyonun SL değeri 1.0800 ise aynı kalır
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL kaldırılmaz, 1.0800 olarak kalır
```

**Çözüm:** SL değerini de değiştirmek için modify_position_sltp() kullanın
```python
# İkisini de değiştir
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Hata 2: TP yönünün yanlış olması**
```python
# BUY pozisyonu 1.0850 seviyesinde
ticket = await sugar.buy_market()

# HATA: TP giriş fiyatının altında
await sugar.modify_position_tp(ticket, tp=1.0800)  # Yanlış yön
```

**Çözüm:** BUY için TP giriş fiyatının üzerinde olmalıdır
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Doğru
```

**Hata 3: TP değerini çok yakına ayarlamak**
```python
# Aracı kurum minimum mesafe gerektirir
bid = await sugar.get_bid()  # 1.0850

# HATA: TP yalnızca 2 pip uzakta (aracı kurum minimumu 10 pip)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False döndürür
```

**Çözüm:** Aracı kurumun minimum stop seviyesine uyun
```python
bid = await sugar.get_bid()

# En az aracı kurumun minimum mesafesini kullan (ör. 10 pip)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Uzman İpuçları

**İpucu 1: 0 vererek TP değerini kaldırın**
```python
# Take Profit değerini kaldır (SL kalsın)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**İpucu 2: TP değerini pozisyon büyüklüğüne göre ayarlayın**
```python
# Daha büyük pozisyon = daha yakın TP (daha düşük risk)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Büyük pozisyon: daha temkinli TP (50 pip)
        tp = pos.price_open + 0.0050
    else:
        # Küçük pozisyon: daha iddialı TP (100 pip)
        tp = pos.price_open + 0.0100

    # BUY pozisyonları için
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**İpucu 3: TP değerini kademeli olarak ayarlayın**
```python
# Pozisyon kâra geçtikçe TP hedefini ileri taşı
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive targets

for new_tp in tps:
    # Fiyatın mevcut TP seviyesine yaklaşmasını bekle
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP hedefi {new_tp} seviyesine taşındı")
```

---

## 📚 Ayrıca Bakınız

- [modify_position_sl](modify_position_sl.md) - Yalnızca Stop Loss değerini değiştirme
- [modify_position_sltp](modify_position_sltp.md) - SL ve TP değerlerini birlikte değiştirme
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP ile pozisyon açma
- [close_position](close_position.md) - Pozisyonu kapatma
