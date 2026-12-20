# Pozisyonun SL/TP Değerlerini Değiştirme (`modify_position_sltp`)

> **Sugar yöntemi:** Açık pozisyonun Stop Loss ve/veya Take Profit değerlerini değiştirir.

**API Bilgileri:**

* **Yöntem:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Döndürür:** Değişiklik başarılıysa `True`, değilse `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Evet | - | Pozisyon ticket numarası |
| `sl` | `Optional[float]` | Hayır | `None` | Yeni Stop Loss fiyatı (`None` geçerli değeri korur) |
| `tp` | `Optional[float]` | Hayır | `None` | Yeni Take Profit fiyatı (`None` geçerli değeri korur) |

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

- Ticket numarasıyla mevcut pozisyonu bulur
- Stop Loss ve/veya Take Profit değerlerini değiştirir
- Değiştirilmeyen değerleri korur
- Değişikliği terminalde doğrular

**Temel davranışlar:**

- Mevcut SL veya TP değerini korumak için `None` geçin
- Aracı kurumun minimum stop seviyesine uyulmalıdır
- SL/TP, pozisyon yönü için geçerli olmalıdır
- Değişiklik başarısız olursa `False` döndürür

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.modify_position_sltp()
    ↓ pozisyonu getirir
MT5Service.get_opened_orders()
    ↓ pozisyonu bulur, mevcut SL/TP değerlerini korur
    ↓ OrderModifyRequest oluşturur
MT5Service.modify_order()
    ↓ çağırır
MT5Account.order_modify()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, Service.get_opened_orders() üzerinden tüm pozisyonları alır
2. Sugar, eşleşen ticket numarasına sahip pozisyonu arar
3. Bulunamazsa ValueError oluşturur
4. Yeni değerler None ise mevcut SL/TP değerlerini korur
5. Sugar, ticket numarası ve yeni SL/TP değerleriyle OrderModifyRequest oluşturur
6. Sugar, Service.modify_order() yöntemini çağırır
7. Service, isteği Account.order_modify() yöntemine iletir
8. returned_code == 10009 ise True, değilse False döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Ne Zaman Kullanılır

**`modify_position_sltp()` yöntemini şu durumlarda kullanın:**

- Pozisyon kâra geçtikten sonra Stop Loss değerini ayarlamak için
- Pozisyon açıldıktan sonra Take Profit belirlemek için
- Trailing stop stratejileri uygulamak için
- Risk yönetimi ayarlamaları için

**Şu durumlarda kullanmayın:**

- Yalnızca SL değerini değiştirmek istiyorsanız (daha anlaşılır kullanım için `modify_position_sl()` kullanın)
- Yalnızca TP değerini değiştirmek istiyorsanız (daha anlaşılır kullanım için `modify_position_tp()` kullanın)
- Pozisyon zaten kapalıysa

---

## 🔗 Örnekler

### Örnek 1: Mevcut Pozisyona SL/TP Ekleme

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyonu SL/TP olmadan aç
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Pozisyon açıldı: #{ticket}")

    # Açtıktan sonra SL/TP ekle
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss 1.0800 seviyesinde
        tp=1.0950   # Take Profit 1.0950 seviyesinde
    )

    if success:
        print("SL/TP başarıyla eklendi")
    else:
        print("SL/TP eklenemedi")

```

### Örnek 2: Stop Loss Değerini Başabaş Seviyesine Taşıma

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY pozisyonunu 1.0850 seviyesinden aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Başlangıç SL: 50 pip
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Pozisyonu izle
    while True:
        current_price = await sugar.get_bid()

        # 30 pip kâra ulaşınca SL değerini başabaş seviyesine taşı
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL değerini giriş fiyatına taşı (başabaş)
                tp=None          # TP değerini değiştirmeden koru
            )

            if success:
                print("Stop Loss başabaş seviyesine taşındı")
                break

        await asyncio.sleep(5)

```

### Örnek 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY pozisyonu aç
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pip

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Başlangıç SL: 50 pip

    # Başlangıç SL değerini ayarla
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Stop seviyesini takip et
    while True:
        current_price = await sugar.get_bid()

        # En iyi fiyatı güncelle
        if current_price > best_price:
            best_price = current_price

            # Yeni SL değerini hesapla
            new_sl = best_price - trailing_distance

            # SL değerini yalnızca yukarı taşı, aşağı indirme
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL takip edilerek {new_sl:.5f} seviyesine taşındı")

        await asyncio.sleep(5)

```

---

## Sık Yapılan Hatalar

**Hata 1: SL/TP yönünün yanlış olması**
```python
# BUY pozisyonu 1.0850 seviyesinden açıldı
ticket = await sugar.buy_market()

# HATA: SL girişin üzerinde, TP girişin altında (ters yönde!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # YANLIŞ: SL giriş fiyatının üzerinde
    tp=1.0800   # YANLIŞ: TP giriş fiyatının altında
)
# Değişiklik büyük olasılıkla başarısız olur
```

**Çözüm:** BUY için SL aşağıda, TP yukarıda olmalıdır
```python
# BUY pozisyonu 1.0850 seviyesinde
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Doğru: SL giriş fiyatının altında
    tp=1.0950   # Doğru: TP giriş fiyatının üzerinde
)
```

**Hata 2: Pozisyon bulunamadığında durumu ele almamak**
```python
# Pozisyon zaten kapalı veya ticket numarası geçersiz
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Çözüm:** Önce pozisyonun mevcut olduğunu kontrol edin
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"{ticket} numaralı pozisyon bulunamadı")
```

**Hata 3: SL/TP değerlerinin güncel fiyata çok yakın olması**
```python
# Aracı kurum en az 10 pip stop mesafesi gerektirir
bid = await sugar.get_bid()  # 1.0850

# HATA: SL yalnızca 2 pip uzakta (aracı kurum minimumu 10 pip)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Çok yakın!
)
# False döndürür
```

**Çözüm:** Aracı kurumun minimum stop seviyesine uyun
```python
bid = await sugar.get_bid()

# En az aracı kurumun minimum mesafesini kullan (ör. 10 pip)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pip uzakta
)
```

---

## Uzman İpuçları

**İpucu 1: Yalnızca gerekli değerleri değiştirin**
```python
# Yalnızca SL değerini değiştir, TP aynı kalsın
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Yalnızca TP değerini değiştir, SL aynı kalsın
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# İkisini de değiştir
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**İpucu 2: 0 vererek SL/TP değerlerini kaldırın**
```python
# Stop Loss ve Take Profit değerlerini kaldır
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**İpucu 3: Birden fazla pozisyonu toplu değiştirin**
```python
# Tüm pozisyonların SL değerini değiştir
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Tüm kârdaki pozisyonların SL değerini başabaş seviyesine taşı
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Giriş fiyatı
            tp=None
        )
        print(f"#{pos.ticket} numaralı pozisyon başabaş seviyesine taşındı")
```

---

## 📚 Ayrıca Bakınız

- [modify_position_sl](modify_position_sl.md) - Yalnızca Stop Loss değerini değiştirme
- [modify_position_tp](modify_position_tp.md) - Yalnızca Take Profit değerini değiştirme
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP ile pozisyon açma
- [close_position](close_position.md) - Pozisyonu kapatma completely
