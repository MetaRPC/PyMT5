# Pozisyonun Bir Bölümünü Kapatma (`close_position_partial`)

> **Sugar yöntemi:** Belirtilen hacmin pozisyon bölümünü kapatır.

**API Bilgileri:**

* **Yöntem:** `sugar.close_position_partial(ticket, volume)`
* **Döndürür:** Kısmi kapatma başarılıysa `True`, değilse `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Evet | - | Pozisyon ticket numarası |
| `volume` | `float` | Evet | - | Kapatılacak hacim (pozisyon hacminden az olmalıdır) |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | Kısmi kapatma başarılıysa (return_code == 10009) `True`, değilse `False` |

**Şu hatalar oluşabilir:**

- Pozisyon bulunamazsa `ValueError`
- Hacim pozisyon hacmine eşit veya daha büyükse `ValueError`

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Açık pozisyonun belirtilen hacmini kapatır
- Kalan hacim mevcut pozisyonda kalır
- Belirtilen hacim için ters yönde piyasa emri oluşturur
- Orijinal pozisyon ticket numarası korunur, hacmi azalır

**Temel davranışlar:**

- Hacim, pozisyon hacminden az olmalıdır
- BUY pozisyonları BID fiyatından SELL emriyle kapatılır
- SELL pozisyonları ASK fiyatından BUY emriyle kapatılır
- Kalan pozisyon aynı ticket numarasını korur
- Varsayılan 10 point slippage kullanılır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.close_position_partial()
    ↓ pozisyonu alır
MT5Service.get_opened_orders()
    ↓ hacmin position.volume değerinden küçük olduğunu doğrular
    ↓ ters yöndeki emir türünü belirler
    ↓ güncel fiyatı alır
MT5Service.get_symbol_tick()
    ↓ ters yönde OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, eşleşen ticket numarasını bulmak için tüm pozisyonları alır
2. Pozisyon bulunamazsa ValueError oluşturur
3. volume < position.volume koşulunu doğrular; hacim pozisyon hacmine eşit veya büyükse hata oluşturur
4. Ters emir türünü belirler (BUY→SELL, SELL→BUY)
5. Güncel tick fiyatını alır (SELL için BID, BUY için ASK)
6. Ters işlem ve kısmi hacimle OrderSendRequest oluşturur
7. Emri Service.place_order() üzerinden gönderir
8. returned_code == 10009 ise True döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`close_position_partial()` yöntemini şu durumlarda kullanın:**

- Hedef seviyelerde kârın bir bölümünü almak için
- Pozisyondan kademeli olarak çıkmak için
- Pozisyonu açık tutarken riski azaltmak için
- Kademeli çıkış stratejileri uygulamak için

**Şu durumlarda kullanmayın:**

- Pozisyonun tamamını kapatmak istiyorsanız (`close_position()` kullanın)
- Hacim pozisyon hacmine eşit veya daha büyükse
- Pozisyon zaten kapalıysa

---

## 🔗 Örnekler

### Örnek 1: Kârın Yarısını Alma

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lotluk pozisyon aç
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Pozisyon açıldı: #{ticket}, 0.10 lot")

    # Kâr oluşmasını bekle (basitleştirilmiş)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Pozisyonun yarısını kapat
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lot kapatıldı, 0.05 lot kaldı")
    else:
        print("Kısmi kapatma başarısız")

```

### Örnek 2: Kademeli Çıkış Stratejisi

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.3 lotluk pozisyon aç
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Pozisyon: #{ticket}, {entry_price} fiyatından 0.30 lot")

    # 3 aşamada pozisyondan çık
    targets = [
        (entry_price + 0.0030, 0.10, "Hedef 1: +30 pip"),
        (entry_price + 0.0060, 0.10, "Hedef 2: +60 pip"),
        (entry_price + 0.0100, 0.10, "Hedef 3: +100 pip")
    ]

    for target_price, close_volume, label in targets:
        # Fiyatın hedefe ulaşmasını bekle
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lot kapatıldı")
                    break

            await asyncio.sleep(5)

    print("Tüm hedeflere ulaşıldı, pozisyon tamamen kapatıldı")

```

### Örnek 3: Kârdayken Riski Azaltma

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyon aç
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pip kâra ulaştığında %75’ini kapat, %25’ini açık bırak
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lotu (%75) kapat, 0.05 lotu (%25) açık tut
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("%75 kapatıldı; kalan %25 trailing stop ile açık bırakılıyor")

                # Kalan 0.05 lotu başabaş seviyesine taşı
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Sık Yapılan Hatalar

**Hata 1: Hacmin çok büyük olması**
```python
# Pozisyon hacmi 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# HATA: 0.10 lot veya daha fazlası kapatılamaz
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Çözüm:** Her zaman pozisyon hacminden daha azını kapatın
```python
# Tamamını değil, bir bölümünü kapat
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Hata 2: Kalan hacmi takip etmemek**
```python
# 0.10 lot aç
ticket = await sugar.buy_market(volume=0.10)

# 0.05 lot kapat
await sugar.close_position_partial(ticket, volume=0.05)

# HATA: 0.06 lot kapatılamaz (yalnızca 0.05 lot kaldı)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Çözüm:** Kalan hacmi takip edin veya kontrol edin
```python
# Kapatmadan önce pozisyon hacmini kontrol et
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Kalan hacim: {remaining}")

        # Yalnızca kalan hacmi kapat
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Hata 3: Kısmi kapatmalarda hacmi güncellememek**
```python
# 0.30 lot aç
ticket = await sugar.buy_market(volume=0.30)

# Kademeli olarak kapat
await sugar.close_position_partial(ticket, 0.10)  # 0.20 lot kaldı
await sugar.close_position_partial(ticket, 0.10)  # 0.10 lot kaldı
await sugar.close_position_partial(ticket, 0.10)  # 0.00 lot kaldı

# HATA: Pozisyon tamamen kapandı; ticket numarasıyla başka kısmi kapatma yapılamaz
await sugar.close_position_partial(ticket, 0.05)
```

**Çözüm:** Pozisyonun hâlâ açık olup olmadığını kontrol edin
```python
# Her kısmi kapatmadan sonra pozisyonun hâlâ mevcut olduğunu doğrula
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Pozisyonun hâlâ mevcut olup olmadığını kontrol et
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Pozisyon tamamen kapatıldı")
```

---

## Uzman İpuçları

**İpucu 1: Pozisyonu yüzdeyle kademeli kapatın**
```python
# Mevcut pozisyon hacmini al
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Pozisyonun %50’sini kapat
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"%50 kapatıldı: {close_volume} lot")
```

**İpucu 2: SL ayarlamasıyla birlikte kullanın**
```python
# Pozisyonun bir bölümünü kapatıp SL değerini başabaş seviyesine taşı
entry_price = 1.0850

# %50’sini kapat
await sugar.close_position_partial(ticket, volume=0.05)

# Kalan pozisyonun SL değerini başabaş seviyesine taşı
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**İpucu 3: Piramit şeklinde çıkış stratejisi**
```python
# Piramit şeklinde çık (önce büyük hacimleri kapat)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Yarısını kapat
    (0.10, "33%"),  # Kalan hacmin üçte birini kapat
    (0.05, "17%")   # Küçük hacimli pozisyonu açık bırak
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} kapatıldı: {volume} lot")

    await asyncio.sleep(60)  # Çıkışlar arasında bekle
```

---

## 📚 Ayrıca Bakınız

- [close_position](close_position.md) - Pozisyonun tamamını kapatma
- [close_all_positions](close_all_positions.md) - Tüm pozisyonları kapatma
- [modify_position_sltp](modify_position_sltp.md) - SL/TP değerlerini değiştirme
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY pozisyonu açma
