# Teminat Seviyesini Alma (`get_margin_level`)

> **Sugar yöntemi:** Teminat seviyesi yüzdesini (Özsermaye/Teminat × 100) tek çağrıyla döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_margin_level()`
* **Döndürdüğü değer:** `float` türünde teminat seviyesi (yüzde)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `margin_level` | `float` | Teminat seviyesi yüzdesi |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Özsermayenin kullanılan teminata oranının yüzde olarak ifade edilmesidir.
* **Neden gerekir:** Hesabın durumunu izlemek ve teminat tamamlama çağrısı riskinden kaçınmak için.
* **Formül:** Teminat Seviyesi = (Özsermaye / Kullanılan Teminat) × 100

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_margin_level()
    ↓ çağırır
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ çağırır
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf isteği
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Service’i ACCOUNT_MARGIN_LEVEL sabitiyle çağırır
2. **Service katmanı:** Teminat seviyesi özelliğini ister
3. **Account katmanı:** Terminale gRPC çağrısı yapar
4. **Sonuç:** MT5 tarafından önceden hesaplanmış teminat seviyesi

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Ne Zaman Kullanılır

**Risk takibi** - Hesabın güvenliğini sürekli kontrol etmek için

**Stop-out riskini önleme** - Pozisyonların zorunlu olarak kapatılmasını önlemek için

**Pozisyon yönetimi** - Pozisyonların ne zaman kapatılacağına veya azaltılacağına karar vermek için

**İşlem sınırları** - Asgari teminat seviyesi eşikleri belirlemek için

**Otomatik sistemler** - Seviyeye bağlı uyarı veya eylemleri tetiklemek için

---

## 🔗 Kullanım Örnekleri

### 1) Temel teminat seviyesi kontrolü

```python
margin_level = await sugar.get_margin_level()
print(f"Teminat Seviyesi: {margin_level:.2f}%")

if margin_level < 200:
    print("UYARI: Teminat seviyesi düşük")
# Çıktı: Margin Level: 450.00%
```

---

### 2) Riske göre pozisyon yönetimi

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRİTİK: Stop-out çok yakın!")
    # Zarardaki pozisyonları kapat
    await sugar.close_all_positions()
elif margin_level < 200:
    print("UYARI: Riski azaltın")
    # Pozisyonların %50’sini kapat
elif margin_level > 500:
    print("İşlem yapmak güvenli")
```

---

### 3) Kapsamlı teminat kontrol paneli

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("TEMİNAT DURUMU PANELİ")
print("=" * 40)
print(f"Özsermaye:        ${equity:>10,.2f}")
print(f"Kullanılan Teminat:   ${margin:>10,.2f}")
print(f"Serbest Teminat:   ${free_margin:>10,.2f}")
print(f"Teminat Seviyesi:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Durum: {status}")
```

---

## İlgili Yöntemler

**Teminat analizi yöntemleri:**

* `get_equity()` - Hesabın toplam değeri
* `get_margin()` - Kullanılan teminat
* `get_free_margin()` - Kullanılabilir teminat
* `get_balance()` - Hesap bakiyesi
* `get_account_info()` - Tüm hesap verilerini tek seferde alır

**Teminat seviyelerini anlama:**
```python
# Elle hesaplama
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Veya doğrudan MT5’ten alın
margin_level = await sugar.get_margin_level()

# İki sonuç da aynı olmalıdır
```

---

## Sık Yapılan Hatalar

### 1) Teminat seviyesi eşiklerini anlamamak

```python
# YANLIŞ - aracı kurum limitlerini bilmemek
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Pozisyonları kapatmak gerekiyor")  # Çok geç!

# DOĞRU - erken harekete geçin
if margin_level < 200:
    print("Riski şimdi azaltın")
elif margin_level < 100:
    print("KRİTİK: Pozisyonları hemen kapatın")
```

### 2) Sıfır teminat durumunu göz ardı etmek

```python
# YANLIŞ - açık pozisyon yokken sıfıra bölme hatası
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # margin = 0 ise hata verir!

# DOĞRU - önce `get_margin_level()` kullanın veya teminatı kontrol edin
margin_level = await sugar.get_margin_level()
# Veya kontrol ederek kendiniz hesaplayın:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## İpuçları

1. **Aracı kurum eşikleri** - Tipik stop-out seviyeleri: %20-50; teminat tamamlama çağrısı: %80-100

2. **Sürekli izleyin** - Canlı işlemlerde birkaç dakikada bir kontrol edin

3. **Uyarılar ayarlayın** - %200, %150 ve %100 seviyelerinde uyarıları tetikleyin

4. **Erken harekete geçin** - Margin call’u beklemeyin; %200 seviyesinde pozisyonları azaltın

5. **Sıfır = Açık pozisyon yok** - Açık pozisyon olmadığında teminat seviyesi 0’dır

---

## 📚 Ayrıca Bakınız

- [get_margin](get_margin.md) - Kullanılan teminatı alır
- [get_free_margin](get_free_margin.md) - İşlem için kullanılabilir teminatı alır
- [get_equity](get_equity.md) - Özsermayeyi alır (bakiye + açık pozisyonların kâr/zararı)
