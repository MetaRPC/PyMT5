# Serbest Teminatı Alma (`get_free_margin`)

> **Sugar yöntemi:** Yeni pozisyonlar için kullanılabilir teminatı tek çağrıyla döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_free_margin()`
* **Döndürdüğü değer:** `float` türünde serbest teminat
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `free_margin` | `float` | İşlem için kullanılabilir teminat |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Özsermayeden kullanılan teminat çıkarıldığında kalan ve yeni pozisyon açmak için kullanılabilen tutardır.
* **Neden gerekir:** İşlem açmadan önce yeterli teminatınız olduğunu doğrulamak için.
* **Formül:** Serbest Teminat = Özsermaye - Kullanılan Teminat

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_free_margin()
    ↓ çağırır
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ çağırır
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf isteği
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Service’i ACCOUNT_MARGIN_FREE sabitiyle çağırır
2. **Service katmanı:** Hesaptan belirli bir özelliği ister
3. **Account katmanı:** Özellik enum değeriyle gRPC çağrısı yapar
4. **Sonuç:** MT5 tarafından hesaplanan kullanılabilir teminat

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Ne Zaman Kullanılır

**İşlem öncesi** - Yeni pozisyon açmadan önce mutlaka kontrol edin

**Pozisyon büyüklüğü** - Güvenli en yüksek hacmi hesaplamak için

**Risk yönetimi** - Yeterli teminat payı bulunduğundan emin olmak için

**Birden fazla emir** - Planlanan işlemler için teminatı doğrulamak için

**Hataları önleme** - "Yetersiz bakiye" hatalarından kaçınmak için

---

## 🔗 Kullanım Örnekleri

### 1) Pozisyon açmadan önce kontrol etme

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("İşlem yapmak için teminat yetersiz")
    return

# Devam etmek güvenli
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) En büyük pozisyon büyüklüğünü hesaplama

```python
free_margin = await sugar.get_free_margin()
# 1 lot için yaklaşık 1000 teminat gerektiğini varsay
max_lots = free_margin / 1000

print(f"Serbest Teminat:  ${free_margin:.2f}")
print(f"En Fazla Lot:     {max_lots:.2f}")

# Daha iyisi: `calculate_position_size()` kullanın
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Teminat durumunu izleme

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Özsermaye:       ${equity:.2f}")
print(f"Kullanılan Teminat:  ${margin:.2f}")
print(f"Serbest Teminat:  ${free_margin:.2f}")
print(f"Teminat Seviyesi: {margin_level:.0f}%")

if free_margin < 500:
    print("UYARI: Serbest teminat düşük!")
```

---

## İlgili Yöntemler

**Teminatla ilgili yöntemler:**

* `get_margin()` - Güncel olarak kullanılan teminat
* `get_equity()` - Hesabın toplam değeri
* `get_margin_level()` - Teminat seviyesi yüzdesi
* `calculate_required_margin()` - Planlanan işlem için gereken teminatı hesaplar
* `can_open_position()` - İşlemin mümkün olup olmadığını doğrular

**Teminat kontrolü akışı:**
```python
# Elle kontrol et
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # İşlem yapmak güvenli
    pass

# Veya yardımcı yöntemi kullan
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Sık Yapılan Hatalar

### 1) İşlem öncesinde teminatı kontrol etmemek

```python
# YANLIŞ - teminatı kontrol etmeden işlem yapmak
ticket = await sugar.buy_market("EURUSD", 1.0)  # Başarısız olabilir!

# DOĞRU - önce serbest teminatı doğrulayın
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Yaklaşık tahmin
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Güncelliğini yitirmiş teminat değerini kullanmak

```python
# YANLIŞ - bir kez kontrol edip aynı değeri kullanmaya devam etmek
free_margin = await sugar.get_free_margin()
# ... daha sonra ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Teminat değişmiş olabilir!

# DOĞRU - her işlemden önce kontrol edin
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## İpuçları

1. **Her zaman kontrol edin** - Serbest teminatı doğrulamadan asla işlem yapmayın

2. **`calculate_required_margin()` kullanın** - Kaba tahminlerden daha doğrudur

3. **Pay bırakın** - Serbest teminatın tamamını kullanmayın; %20-30 güvenlik payı bırakın

4. **Teminat değişir** - Serbest teminat her fiyat tick’iyle güncellenir

5. **`can_open_position()` kullanın** - Teminat kontrolünü diğer doğrulamalarla birleştirir

---

## 📚 Ayrıca Bakınız

- [get_margin](get_margin.md) - Kullanılan teminatı alır
- [get_margin_level](get_margin_level.md) - Teminat seviyesi yüzdesini alır
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Bir işlem için gereken teminatı hesaplar
