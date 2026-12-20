# Toplam Açık Kârı Getirme (`get_total_profit`)

> **Sugar yöntemi:** Tüm açık pozisyonlardaki gerçekleşmemiş toplam kâr/zararı döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_total_profit()`
* **Döndürdüğü değer:** Toplam değişken P&L değerini kayan noktalı sayı olarak döndürür
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Girdi Parametreleri

None

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `float` | Hesap para birimindeki toplam değişken kâr/zarar (pozitif = kâr, negatif = zarar) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Tüm açık pozisyonların kâr/zararını toplar
- Toplam gerçekleşmemiş P&L değerini döndürür
- Pozisyon yoksa 0.0 döndürür
- Hesap para birimine göre hesaplanır (USD, EUR vb.)

**Temel davranışlar:**

- Tüm açık pozisyonları içerir
- Pozitif değer = toplam kâr
- Negatif değer = toplam zarar
- Pozisyon yoksa 0.0 döndürür (`None` değil)
- Yalnızca değişken (gerçekleşmemiş) P&L değerini kapsar

---

## ⚡ Arka Planda

```
MT5Sugar.get_total_profit()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ tüm pos.profit değerlerini toplar
    ↓ toplamı döndürür
```

**Çağrı sırası:**

1. Sugar, Service.get_opened_orders() yöntemini çağırır
2. Sugar, position_infos üzerinde yineleme yapar
3. Her pozisyonun pos.profit değerini toplar
4. Toplamı döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Ne Zaman Kullanılır

**`get_total_profit()` yöntemini şu durumlarda kullanın:**

- Hesabın genel performansını izlerken
- Risk yönetiminde (zarar çok yükselirse tümünü kapatırken)
- Günlük kâr/zarar takibinde
- Hesap geneli P&L sınırlarında

**Şu durumlarda kullanmayın:**

- Belirli bir sembolün kârı gerektiğinde (`get_profit_by_symbol()`)
- Gerçekleşmiş kâr gerektiğinde (geçmiş verisi yöntemlerini kullanın)
- Değişken kâr özelliği gerektiğinde (`get_floating_profit()`)

---

## 🔗 Örnekler

### Örnek 1: Temel P&L kontrolü

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Toplam kârı getir
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Toplam kâr: ${total:.2f}")
    elif total < 0:
        print(f"Toplam zarar: ${abs(total):.2f}")
    else:
        print("Başa baş veya açık pozisyon yok")
```

### Örnek 2: Tüm pozisyonlar için Stop Loss

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Tümünü kapat if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Güncel P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Azami zarar sınırına ulaşıldı (${total_profit:.2f}); tüm pozisyonlar kapatılıyor")
            closed = await sugar.close_all_positions()
            print(f"{closed} pozisyon kapatıldı")
            break

        await asyncio.sleep(5)
```

### Örnek 3: Kâr hedefi

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Birden fazla pozisyon aç
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Toplam ${target_profit} kâr hedefi izleniyor...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Hedefe ulaşıldı: ${total:.2f}")

            # Tümünü kapatıp kârı realize et
            await sugar.close_all_positions()
            break

        print(f"Güncel: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Sık Yapılan Hatalar

**Hata 1: floating_profit özelliğiyle karıştırmak**
```python
# İkisi de aynı işi yapar, ancak yazımları farklıdır
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# Account_Properties grubundaki get_floating_profit() yöntemini kullanın
```

**Hata 2: 0 yerine None beklemek**
```python
# Pozisyon yoksa None yerine 0.0 döndürür
profit = await sugar.get_total_profit()

if profit:  # 0.0, False olarak değerlendirilir ancak geçerli bir değerdir
    print("Kâr/zarar mevcut")
```

**Çözüm:** Açıkça karşılaştırın
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("P&L yok veya açık pozisyon bulunmuyor")
```

**Hata 3: Gerçekleşmiş kâr için kullanmak**
```python
# ERROR: get_total_profit() yalnızca açık pozisyonları gösterir
# Kapanan pozisyonların kârı dahil değildir
profit = await sugar.get_total_profit()
# Bu yalnızca değişken (gerçekleşmemiş) kârdır
```

**Çözüm:** Gerçekleşmiş kâr için geçmiş verisi yöntemlerini kullanın
```python
# Değişken kâr (açık pozisyonlar)
floating = await sugar.get_total_profit()

# Gerçekleşmiş kâr (bugün kapananlar)
# realized = await sugar.get_profit_today()

print(f"Değişken P&L: ${floating:.2f}")
# print(f"Realized: ${realized:.2f}")
```

---

## İpuçları

**İpucu 1: Kâr yüzdesini hesaplama**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Değişken P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**İpucu 2: Kullanılan teminatla karşılaştırma**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Kullanılan teminat getirisi: {return_on_margin:+.2f}%")
```

**İpucu 3: Kâr değişimlerini kaydetme**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log if change >= $1
            print(f"P&L değişti: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Ayrıca Bakınız

- [get_profit_by_symbol](get_profit_by_symbol.md) - Belirli sembolün kârı
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit() ile aynı
- [get_open_positions](get_open_positions.md) - Tüm pozisyonları getir
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tümünü kapat
