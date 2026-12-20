# Gerekli Teminatı Hesaplama (`calculate_required_margin`)

> **Sugar yöntemi:** Belirtilen parametrelerle pozisyon açmak için gereken teminatı hesaplar.

**API Bilgileri:**

* **Yöntem:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Döndürdüğü değer:** Hesap para biriminde gereken teminat (kayan noktalı sayı)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | İşlem sembolü (ör. "EURUSD") |
| `volume` | `float` | Evet | - | Lot cinsinden pozisyon hacmi |
| `order_type` | `Optional[int]` | Hayır | `None` | Emir türü enum değeri (varsayılan: BUY) |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `float` | Hesap para biriminde gereken teminat (ör. USD) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Pozisyon açmak için gereken teminatı hesaplar
- MT5'in yerleşik teminat hesaplamasını kullanır
- Kaldıraç ve sembol özelliklerini hesaba katar
- Tutarı hesap para biriminde döndürür

**Temel davranışlar:**

- Tür belirtilmezse BUY emrini varsayılan olarak kullanır
- Güncel piyasa fiyatını kullanır (BUY için ASK, SELL için BID)
- Hesaplama: `margin = (volume × contract_size × price) / leverage`
- Service katmanını atlayıp doğrudan Account yöntemini çağırır
- MT5'in gerçek teminat gereksinimini döndürür

**Formül:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Arka Planda

```
MT5Sugar.calculate_required_margin()
    ↓ çağırır
MT5Service.get_symbol_tick(symbol)
    ↓ OrderCalcMarginRequest oluşturur
    ↓ çağırır
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf isteği
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal marjini hesaplar
    ↓ result.margin değerini döndürür
```

**Çağrı sırası:**

1. Sugar, güncel fiyat için Service.get_symbol_tick() yöntemini çağırır
2. Sugar, order_type değerine göre fiyatı belirler (BUY için ASK, SELL için BID)
3. Sugar; sembol, tür, hacim ve fiyatla OrderCalcMarginRequest oluşturur
4. Sugar, Service üzerinden Account örneğini alır
5. Sugar, Account.order_calc_margin() yöntemini doğrudan çağırır
6. Account, teminat hesaplaması için gRPC request gönderir
7. Terminal gereken teminatı kesin olarak hesaplar
8. Teminat tutarını kayan noktalı sayı olarak döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Ne Zaman Kullanılır

**`calculate_required_margin()` yöntemini şu durumlarda kullanın:**

- İşlem yapmadan önce yeterli teminat olup olmadığını kontrol ederken
- Karşılanabilecek en büyük pozisyon büyüklüğünü hesaplarken
- Risk yönetimi hesaplamalarında
- İşlem öncesi doğrulamada
- Teminat seviyesini izlerken

**Şu durumlarda kullanmayın:**

- Kesin teminat tutarı gerekmiyorsa (tahmini değer kullanın)
- Yaklaşık teminat tutarını zaten biliyorsanız
- Teminat kısıtlamanız yoksa
- Performans kritik önemdeyse

---

## 🔗 Örnekler

### Örnek 1: İşlemden önce teminatı kontrol etme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Gerekli teminatı hesapla
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Kullanılabilir teminatı getir
    free_margin = await sugar.get_free_margin()

    print(f"Gerekli teminat: ${margin_needed:.2f}")
    print(f"Kullanılabilir teminat: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Teminat yeterli; pozisyon açılıyor")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Emir açıldı: {ticket}")
    else:
        print("Yetersiz teminat")
        shortage = margin_needed - free_margin
        print(f"Eksik tutar: ${shortage:.2f}")

# Çıktı:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### Örnek 2: Karşılanabilecek maksimum hacmi hesaplama

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Kullanılabilir teminatı getir
    free_margin = await sugar.get_free_margin()

    print(f"Kullanılabilir teminat: ${free_margin:.2f}")

    # Maksimum hacmi ikili aramayla bul
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Sembolün hacim adımına yuvarla
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Karşılanabilecek maksimum hacim: {best_volume} lot")
    print(f"Gereken teminat: ${margin_for_best:.2f}")

# Çıktı:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### Örnek 3: Farklı sembollerin teminatını karşılaştırma

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"{volume} lot için gereken teminat:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Kullanılabilir teminatı getir
    free_margin = await sugar.get_free_margin()
    print(f"\nKullanılabilir teminat: ${free_margin:.2f}")

    # Teminat gereksinimi en düşük sembolü bul
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nTeminatı en düşük sembol: {cheapest} (${margins[cheapest]:.2f})")

# Çıktı:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## Sık Yapılan Hatalar

**Hata 1: Mevcut pozisyonları hesaba katmamak**
```python
# ERROR: Serbest teminat, açık pozisyonları zaten hesaba katar
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Bu doğrudur: free_margin, açık pozisyonlar nedeniyle zaten azalmıştır
if margin_needed <= free_margin:
    # Açmak güvenli
```

**Hata 2: Eski teminat hesaplamasını kullanmak**
```python
# ERROR: Fiyat değişince gereken teminat da değişir
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Teminat hesabı artık güncel değil
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Çözüm:** İşlemden hemen önce hesaplayın
```python
# İşlemden hemen önce teminatı yeniden hesapla
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Hemen uygula
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Hata 3: order_type parametresini göz ardı etmek**
```python
# Çoğu durumda BUY ve SELL için gereken teminat aynıdır
# Ancak bazı sembollerde teminat, işlem yönüne göre değişebilir

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Varsayılan olarak BUY kullanılır
```

**Çözüm:** Gerekirse emir türünü belirtin
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY için
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL için
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## İpuçları

**İpucu 1: Teminat kontrolü yardımcı işlevi**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Pozisyon için yeterli teminat olup olmadığını kontrol eder."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Yetersiz teminat: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Kullanım
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Açılamıyor: {e}")
```

**İpucu 2: İşlem sonrası teminat seviyesini hesaplama**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """İşlemden sonra teminat seviyesinin nasıl değişeceğini gösterir."""
    # Mevcut durum
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Gereken ek teminatı hesapla
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # İşlemden sonraki simüle edilmiş durum
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Mevcut durum:")
    print(f"  Teminat: ${margin:.2f}")
    print(f"  Serbest teminat: ${free_margin:.2f}")
    print(f"  Teminat seviyesi: {margin_level:.2f}%")

    print(f"\n{symbol} için {volume} lot açıldıktan sonra:")
    print(f"  Teminat: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Serbest teminat: ${new_free_margin:.2f}")
    print(f"  Teminat seviyesi: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nUYARI: Teminat seviyesi %100 değerinin altına düşecek!")

# Kullanım
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**İpucu 3: Hedef teminat seviyesi için uygun hacmi bulma**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Hedef teminat seviyesini koruyan hacmi hesaplar."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # İzin verilen en yüksek ek teminatı hesapla
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Teminat seviyesi zaten hedefin altında")
        return 0.0

    # Hacmi ikili arama yöntemiyle bul
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Sembolün hacim adımına yuvarla
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Kullanım
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"%200 teminat seviyesini korumak için güvenli hacim: {volume} lot")
```

---

## 📚 Ayrıca Bakınız

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Kullanılabilir teminatı getir
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Teminat seviyesi yüzdesini getir
- [can_open_position](can_open_position.md) - Pozisyonun açılıp açılamayacağını doğrula
- [calculate_position_size](calculate_position_size.md) - Riske göre pozisyon büyüklüğünü hesapla
