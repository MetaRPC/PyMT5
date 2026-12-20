# Kullanılan Teminatı Alma (`get_margin`)

> **Sugar yöntemi:** Kullanılmakta olan teminatı (bağlanmış fonları) tek çağrıyla döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_margin()`
* **Döndürdüğü değer:** `float` türünde kullanılan teminat
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_margin(self) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `margin` | `float` | Şu anda kullanılan teminat |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Tüm açık pozisyonlarınız için bağlanmış teminatın toplamıdır.
* **Neden gerekir:** Yeni işlem açmadan önce kullanılabilir teminatı kontrol etmek ve teminat seviyesini hesaplamak için.
* **Formül:** Mevcut açık pozisyonları sürdürmek için gereken toplam teminat.

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_margin()
    ↓ çağırır
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ çağırır
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf isteği
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Service’i ACCOUNT_MARGIN sabitiyle çağırır
2. **Service katmanı:** Teminat için property_id ile Account çağrısı yapar
3. **Account katmanı:** Belirli bir özellik enum değeriyle gRPC çağrısı yapar
4. **Sonuç:** `float` türünde kullanılan teminat değeri

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Ne Zaman Kullanılır

**İşlem öncesi** - Yeni pozisyonlar için serbest teminatınız olup olmadığını kontrol etmek için

**Risk yönetimi** - Teminat kullanımını hesap büyüklüğüne göre izlemek için

**Teminat seviyesi hesabı** - (Özsermaye / Teminat) * 100 formülünü kullanmak için

**Pozisyon büyüklüğü** - Teminat sınırlarını aşmadığınızdan emin olmak için

**Birden fazla pozisyon** - Bağlanmış toplam teminatı takip etmek için

---

## 🔗 Kullanım Örnekleri

### 1) Temel kullanım

```python
margin = await sugar.get_margin()
print(f"Kullanılan Teminat: ${margin:.2f}")
# Çıktı: Used Margin: $500.00
```

---

### 2) İşlem öncesinde kullanılabilir teminatı kontrol etme

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Özsermaye:        ${equity:.2f}")
print(f"Kullanılan Teminat:   ${margin:.2f}")
print(f"Serbest Teminat:   ${free_margin:.2f}")

if free_margin < 100:
    print("İşlem yapmak için yeterli serbest teminat yok")
```

---

### 3) Teminat seviyesini hesaplama

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Teminat Seviyesi: {margin_level:.2f}%")

    if margin_level < 200:
        print("UYARI: Teminat seviyesi düşük")
    elif margin_level < 100:
        print("TEHLİKE: Stop-out riski!")
else:
    print("Açık pozisyon yok")
```

---

## İlgili Yöntemler

**Teminatla ilgili yöntemler:**

* `get_free_margin()` - İşlem için kullanılabilir teminat
* `get_margin_level()` - Teminat seviyesi yüzdesi
* `get_equity()` - Hesabın güncel değeri
* `calculate_required_margin()` - Planlanan işlem için gereken teminatı hesaplar
* `get_account_info()` - Teminat dâhil tüm hesap verilerini alır

**Teminat hesabı:**

```python
# Elle hesaplama
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Veya bu iş için özel yöntemleri kullanın
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Sık Yapılan Hatalar

### 1) Teminatı bakiyeyle karıştırmak

```python
# YANLIŞ - teminat bakiye değildir
margin = await sugar.get_margin()
print(f"${margin:.2f} tutarında teminatım var")  # Bu tutar bağlanmıştır, kullanılabilir değildir!

# DOĞRU - bakiye veya özsermaye kullanın
balance = await sugar.get_balance()
print(f"Bakiye: ${balance:.2f}")
```

### 2) İşlem öncesinde teminatı kontrol etmemek

```python
# YANLIŞ - teminatı kontrol etmeden işlem açmak
ticket = await sugar.buy_market("EURUSD", 1.0)  # Başarısız olabilir!

# DOĞRU - önce serbest teminatı doğrulayın
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Teminat yetersiz")
```

---

## İpuçları

1. **Sıfır teminat = Açık pozisyon yok** - Açık pozisyon olmadığında teminat 0 olur

2. **Kaldıraç azaldıkça gereken teminat artar** - Daha düşük kaldıraç, daha fazla teminat gerektirir

3. **Teminat seviyesini izleyin** - Güvenlik için teminat seviyesini %200’ün üzerinde tutun

4. **`get_free_margin()` kullanın** - Özsermaye - teminat hesabından daha kolaydır

5. **İşlem öncesinde hesaplayın** - İşlemleri planlamak için `calculate_required_margin()` kullanın

---

## 📚 Ayrıca Bakınız

- [get_free_margin](get_free_margin.md) - İşlem için kullanılabilir teminatı alır
- [get_margin_level](get_margin_level.md) - Teminat seviyesi yüzdesini alır
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Bir işlem için gereken teminatı hesaplar
