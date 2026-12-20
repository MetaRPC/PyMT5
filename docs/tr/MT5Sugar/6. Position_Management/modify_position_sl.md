# Pozisyonun Yalnızca Stop Loss Değerini Değiştirme (`modify_position_sl`)

> **Sugar yöntemi:** Pozisyonun yalnızca Stop Loss değerini değiştirmeye yarayan pratik bir yöntemdir.

**API Bilgileri:**

* **Yöntem:** `sugar.modify_position_sl(ticket, sl)`
* **Döndürür:** Değişiklik başarılıysa `True`, değilse `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Evet | - | Pozisyon ticket numarası |
| `sl` | `float` | Evet | - | Yeni Stop Loss fiyatı |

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

- Yalnızca Stop Loss fiyatını değiştirir
- Take Profit değerini değiştirmez
- `modify_position_sltp()` için daha pratik bir wrapper sağlar
- Yalnızca SL değişiklikleri için daha sade bir kullanım sunar

**Temel davranışlar:**

- Take Profit değişmeden kalır
- Aracı kurumun minimum stop seviyesine uyulmalıdır
- SL, pozisyon yönü için geçerli olmalıdır
- Dahili olarak `modify_position_sltp(ticket, sl=sl, tp=None)` çağrılır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.modify_position_sl()
    ↓ çağırır
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ pozisyonu getirir
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest oluşturur
MT5Service.modify_order()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, sl parametresi ve tp=None ile modify_position_sltp() çağırır
2. Çağrı zincirinin tamamı için [modify_position_sltp](modify_position_sltp.md) sayfasına bakın
3. Mevcut pozisyondaki Take Profit değeri korunur

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Dahili çağrı: `src/pymt5/mt5_sugar.py:1196`

---

## Ne Zaman Kullanılır

**`modify_position_sl()` yöntemini şu durumlarda kullanın:**

- Yalnızca Stop Loss değerini değiştirmeniz gerekiyorsa
- Trailing stop uygulamak için
- SL değerini başabaş seviyesine taşımak için
- Take Profit değerinin değişmeden kalması gerekiyorsa

**Şu durumlarda kullanmayın:**

- Hem SL hem TP değerini değiştirmek istiyorsanız (`modify_position_sltp()` kullanın)
- Yalnızca TP değerini değiştirmek istiyorsanız (`modify_position_tp()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: SL Değerini Başabaş Seviyesine Taşıma

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyonu 1.0850 seviyesinden aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pip kâra ulaşılmasını bekle
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL değerini başabaş seviyesine taşı (TP ilk hedefte kalsın)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL başabaş seviyesine taşındı: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Örnek 2: Stop Loss Mesafesini Daraltma

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL ile pozisyon aç
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pip

    print(f"İlk SL: {initial_sl}")

    # Bir süre sonra SL mesafesini 30 pip olacak şekilde daralt
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pip
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL mesafesi daraltıldı: {new_sl}")

```

### Örnek 3: Basit Trailing Stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyonu aç
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pip

    current_sl = entry - 0.0050  # Başlangıç SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Stop seviyesini takip et
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL değerini yalnızca yukarı taşı
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL takip edilerek {new_sl:.5f} seviyesine taşındı")

        await asyncio.sleep(5)

```

---

## Sık Yapılan Hatalar

**Hata 1: TP değerinin değişmeden kaldığını unutmak**
```python
# Pozisyonun TP değeri 1.0950 ise aynı kalır
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP kaldırılmaz, 1.0950 olarak kalır
```

**Çözüm:** TP değerini de değiştirmek için modify_position_sltp() kullanın
```python
# İkisini de değiştir
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Hata 2: SL yönünün yanlış olması**
```python
# BUY pozisyonu 1.0850 seviyesinde
ticket = await sugar.buy_market()

# HATA: SL giriş fiyatının üzerinde
await sugar.modify_position_sl(ticket, sl=1.0900)  # Yanlış yön
```

**Çözüm:** BUY için SL’nin giriş fiyatının altında olması gerektiğini unutmayın
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Doğru
```

**Hata 3: Dönen değeri kontrol etmemek**
```python
# Değişiklik başarısız olabilir (aracı kurum limitleri vb.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# Başarısız olduysa SL değişmemiş olabilir
```

**Çözüm:** Dönen değeri kontrol edin
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL değişikliği başarısız")
```

---

## Uzman İpuçları

**İpucu 1: 0 vererek SL değerini kaldırın**
```python
# Stop Loss değerini kaldır (TP kalsın)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**İpucu 2: Tüm pozisyonların SL değerini toplu değiştirin**
```python
# Tüm pozisyonları başabaş seviyesine taşı
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL değerini giriş fiyatına taşı
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"#{pos.ticket} numaralı pozisyon başabaş seviyesine taşındı")
```

**İpucu 3: SL mesafesini kademeli daraltın**
```python
# Fiyat hareket ettikçe SL mesafesini kademeli daralt
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Kademeli olarak daha dar

for new_sl in stops:
    # Fiyatın SL mesafesini daraltmaya uygun seviyeye gelmesini bekle
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL mesafesi daraltıldı: {new_sl}")
```

---

## 📚 Ayrıca Bakınız

- [modify_position_tp](modify_position_tp.md) - Yalnızca Take Profit değerini değiştirme
- [modify_position_sltp](modify_position_sltp.md) - SL ve TP değerlerini birlikte değiştirme
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP ile pozisyon açma
- [close_position](close_position.md) - Pozisyonu kapatma
