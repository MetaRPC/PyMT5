# Pozisyon Büyüklüğünü Hesaplama (`calculate_position_size`)

> **Sugar yöntemi:** Hesap bakiyesinin risk yüzdesine ve stop loss mesafesine göre uygun pozisyon büyüklüğünü hesaplar.

**API Bilgileri:**

* **Yöntem:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Döndürdüğü değer:** Lot cinsinden pozisyon büyüklüğü (kayan noktalı sayı)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | İşlem sembolü (ör. "EURUSD") |
| `risk_percent` | `float` | Evet | - | Bakiye üzerinden risk yüzdesi (ör. %2 için 2.0) |
| `sl_pips` | `float` | Evet | - | Pip cinsinden Stop Loss mesafesi |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `float` | Sembol kısıtlamalarına göre ayarlanmış, lot cinsinden uygun pozisyon büyüklüğü |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Sabit risk yüzdesine göre pozisyon büyüklüğünü hesaplar
- Standart forex risk yönetimi formülünü kullanır
- Sembolün hacim kısıtlamalarına göre otomatik ayarlama yapar
- Emirlerde kullanılmaya hazır hacmi döndürür

**Temel davranışlar:**

- Formül: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip değeri şu şekilde hesaplanır: `point × 10 × contract_size`
- Sembolün volume_step değerine yuvarlar
- Değeri volume_min ile volume_max arasında sınırlar
- Güncel hesap bakiyesine göre hesaplanır

**Risk yönetimi formülü:**

1. Hesap para biriminde risk tutarını hesaplayın
2. 1 lot için pip değerini hesaplayın
3. volume = risk_amount / (sl_pips × pip_value) değerini hesaplayın
4. Sembol kısıtlamalarına göre yuvarlayıp sınırlandırın

---

## ⚡ Arka Planda

```
MT5Sugar.calculate_position_size()
    ↓ çağırır
MT5Sugar.get_balance()
    ↓ çağırır
MT5Sugar.get_symbol_info(symbol)
    ↓ şu hesabı yapar:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ volume_step değerine göre yuvarlar
    ↓ volume_min/volume_max aralığında sınırlar
    ↓ ayarlanmış hacmi döndürür
```

**Çağrı sırası:**

1. Sugar, güncel bakiyeyi almak için get_balance() yöntemini çağırır
2. Sugar, sembol parametreleri için get_symbol_info() yöntemini çağırır
3. Sugar, bakiye ve risk_percent değerinden risk_amount tutarını hesaplar
4. Sugar, point ve contract_size değerlerini kullanarak pip_value değerini hesaplar
5. Sugar, formülü kullanarak ham hacmi hesaplar
6. Sugar, hacmi volume_step değerine yuvarlar
7. Sugar, hacmi volume_min ile volume_max arasında sınırlar
8. Son hacim değerini döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Kullandığı yöntemler: get_balance (satır 386), get_symbol_info (satır 1615)

---

## Ne Zaman Kullanılır

**`calculate_position_size()` yöntemini şu durumlarda kullanın:**

- Sabit yüzdeli risk yönetimi uygularken
- Otomatik işlem sistemleri geliştirirken
- Güvenli pozisyon büyüklükleri hesaplarken
- Riske dayalı pozisyon büyüklüğü hesaplarken
- Para yönetimi kurallarına uyarken

**Şu durumlarda kullanmayın:**

- Sabit lot büyüklükleri kullanırken
- Pozisyon büyüklüğünü elle hesaplarken
- Stop loss kullanmıyorsanız
- Daha karmaşık risk hesaplamaları gerektiğinde
- Pozisyon büyüklüğü önceden belirlenmişse

---

## 🔗 Örnekler

### Örnek 1: İşlem başına temel %2 risk

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # İşlem başına risk %2
    sl_pips = 50  # 50 pip stop loss

    # Pozisyon büyüklüğünü hesapla
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Hesap bilgilerini getir
    balance = await sugar.get_balance()

    print(f"Hesap bakiyesi: ${balance:.2f}")
    print(f"İşlem başına risk: %{risk_percent} = ${balance * 0.02:.2f}")
    print(f"Stop loss mesafesi: {sl_pips} pip")
    print(f"Pozisyon büyüklüğü: {volume} lot")

    # Hesaplanan büyüklükle emir gönder
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Emir gönderildi: {ticket}")

# Çıktı:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### Örnek 2: Farklı risk seviyeleri

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Farklı risk seviyelerini dene
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{symbol} için {sl_pips} pip SL ile pozisyon büyüklükleri:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  %{risk_pct} risk: {volume} lot")

# Çıktı:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### Örnek 3: Dar ve geniş Stop Loss karşılaştırması

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Farklı Stop Loss mesafeleri kullan
    stop_losses = [20, 50, 100, 200]

    print(f"%{risk_percent} risk için pozisyon büyüklükleri:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lot")

# Çıktı:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Sık Yapılan Hatalar

**Hata 1: Pip yerine point kullanmak**
```python
# ERROR: sl_pips point değil, pip cinsinden değer bekler
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 200 pip yerine 20 pip hesaplarsanız hacim olması gerekenden 10 kat küçük çıkar
```

**Çözüm:** Point değerini pip değerine dönüştürün
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Hata 2: Minimum hacmi kontrol etmemek**
```python
# Çok dar SL veya düşük risk nedeniyle hacim minimum değerin altına düşebilir
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Hesaplama 0.001 verse bile volume_min (0.01) değerini döndürür
```

**Çözüm:** Hesaplanan değeri kontrol edin
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Uyarı: Minimum hacim olan {volume} kullanılıyor")
    print("Risk yüzdesini artırmayı veya Stop Loss mesafesini genişletmeyi değerlendirin")
```

**Hata 3: İşlem sırasında bakiyenin değişmesi**
```python
# Başlangıç bakiyesine göre hacmi hesapla
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Birkaç işlemden sonra bakiye değişti
# Ancak hâlâ eski hacim hesabı kullanılıyor
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**Çözüm:** Her işlemden önce yeniden hesaplayın
```python
# Her işlemden önce mutlaka yeniden hesapla
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Hesaplanan değeri hemen kullan
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## İpuçları

**İpucu 1: Doğrulama içeren güvenli pozisyon büyüklüğü hesaplayıcısı**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Doğrulama yaparak pozisyon büyüklüğünü hesaplar."""
    # Hesapla
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Kısıtlamaları getir
    info = await sugar.get_symbol_info(symbol)

    # Minimum değerde olup olmadığını kontrol et
    if volume == info.volume_min:
        print(f"UYARI: Minimum hacim olan {volume} kullanılıyor")
        print(f"Gerçekleşen risk %{risk_pct} değerinden yüksek olabilir")

    # Maksimum değerde olup olmadığını kontrol et
    if volume == info.volume_max:
        print(f"UYARI: Maksimum hacim olan {volume} kullanılıyor")
        print(f"Risk %{risk_pct} değerini aşıyor; riski azaltın veya SL mesafesini genişletin")

    return volume

# Kullanım
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**İpucu 2: Gerçek parasal riski hesaplama**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Parasal riski hesaplayıp gösterir."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Sembol bilgilerini getir
    info = await sugar.get_symbol_info(symbol)

    # Pip değerini hesapla
    pip_value = info.point * 10 * info.contract_size

    # Parasal riski hesapla
    dollar_risk = sl_pips * pip_value * volume

    print(f"Bakiye: ${balance:.2f}")
    print(f"Risk: %{risk_pct} = ${balance * (risk_pct/100):.2f}")
    print(f"Hacim: {volume} lot")
    print(f"SL: {sl_pips} pip")
    print(f"Gerçekleşen risk: ${dollar_risk:.2f}")

# Kullanım
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**İpucu 3: Riski birden fazla pozisyona dağıtma**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Toplam riski birden fazla pozisyona dağıtır."""
    # Riski eşit olarak dağıt
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Kullanım
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Her pozisyon %2 risk taşır (%6 / 3 pozisyon)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lot")
```

---

## 📚 Ayrıca Bakınız

- [calculate_required_margin](calculate_required_margin.md) - Pozisyon için teminatı hesapla
- [can_open_position](can_open_position.md) - Pozisyonun açılıp açılamayacağını kontrol et
- [get_balance](../2.%20Account_Properties/get_balance.md) - Hesap bakiyesini getir
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Sembol parametrelerini getir
