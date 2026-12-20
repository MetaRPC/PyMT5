# Açık Pozisyonların Kâr/Zararını Alma (`get_floating_profit`)

> **Sugar yöntemi:** Tüm açık pozisyonların toplam gerçekleşmemiş kâr/zararını döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_floating_profit()`
* **Döndürdüğü değer:** `float` türünde açık pozisyon kârı/zararı
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `profit` | `float` | Toplam açık pozisyon kârı (pozitif) veya zararı (negatif) |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Tüm açık pozisyonların gerçekleşmemiş kâr/zarar toplamıdır.
* **Neden gerekir:** Pozisyonları kapatmadan performansı gerçek zamanlı takip etmek için.
* **Formül:** Açık Pozisyon K/Z = Özsermaye - Bakiye

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_floating_profit()
    ↓ çağırır
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ çağırır
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf isteği
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Service’i ACCOUNT_PROFIT sabitiyle çağırır
2. **Service katmanı:** Hesaptan profit özelliğini ister
3. **Account katmanı:** Terminale gRPC çağrısı yapar
4. **Sonuç:** Tüm açık pozisyonların kâr/zarar toplamı; her tick ile güncellenir

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Ne Zaman Kullanılır

**Performans takibi** - Pozisyonları kapatmadan kârı izlemek için

**Risk yönetimi** - Zararların sınırları aşıp aşmadığını kontrol etmek için

**Kâr al kararı** - Kârlı pozisyonların ne zaman kapatılacağına karar vermek için

**Stop loss takibi** - Zararların kabul edilebilir olup olmadığını takip etmek için

**Kontrol paneli** - Hesap kâr/zararını gerçek zamanlı görüntülemek için

---

## 🔗 Kullanım Örnekleri

### 1) Açık pozisyonların K/Z kontrolü

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Kâr: +${profit:.2f}")
else:
    print(f"Zarar: ${profit:.2f}")

# Çıktı: Profit: +$125.50
```

---

### 2) Performansı bakiyeyle karşılaştırma

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Kontrol: equity, balance + floating_pl değerine eşit olmalıdır
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Başlangıç Bakiyesi: ${balance:.2f}")
print(f"Açık Pozisyon K/Z:     ${floating_pl:+.2f}")
print(f"Güncel Özsermaye:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Getiri:           {profit_percent:+.2f}%")
```

---

### 3) Risk yönetimi - zarar sınırı aşılırsa pozisyonları kapatma

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Bakiye:      ${balance:.2f}")
print(f"Açık Pozisyon K/Z: ${floating_pl:+.2f}")
print(f"Azami Zarar:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Zarar sınırı aşıldı - tüm pozisyonlar kapatılıyor")
    await sugar.close_all_positions()
```

---

## İlgili Yöntemler

**Kâr/zarar takibi yöntemleri:**

* `get_balance()` - Başlangıç sermayesi + kapanmış işlemler
* `get_equity()` - Bakiye + açık pozisyonların kâr/zararı
* `get_total_profit()` - `get_floating_profit()` için takma ad
* `get_profit_by_symbol()` - Belirli bir sembolün kâr/zararı
* `get_profit()` - Belirli bir dönemin geçmiş kârı

**Kâr/zarar ilişkileri:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Bunlar eşdeğerdir:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Sık Yapılan Hatalar

### 1) Açık pozisyon kârıyla gerçekleşmiş kârı karıştırmak

```python
# YANLIŞ - açık pozisyon kârı gerçekleşmiş kâr DEĞİLDİR
floating_pl = await sugar.get_floating_profit()
print(f"${floating_pl:.2f} kazandım")  # Henüz değil!

# DOĞRU - yalnızca pozisyonlar kapatıldığında
balance_before = await sugar.get_balance()
# ... pozisyonları kapat ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Gerçekleşmiş kâr: ${realized_profit:.2f}")
```

### 2) Negatif değerleri ele almamak

```python
# YANLIŞ - kârın her zaman pozitif olduğunu varsaymak
profit = await sugar.get_floating_profit()
print(f"Kâr: ${profit:.2f}")  # Negatif olduğunda kafa karıştırır!

# DOĞRU - işareti açıkça göster
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Kâr: +${profit:.2f}")
else:
    print(f"Zarar: ${profit:.2f}")
```

---

## İpuçları

1. **Gerçek zamanlı güncellenir** - Açık pozisyonların K/Z değeri her fiyat tick’iyle değişir

2. **Kapatılana kadar gerçekleşmiş sayılmaz** - Açık pozisyon kârı, pozisyon kapatılmadan önce yok olabilir

3. **İzleme için kullanın** - Takip edin ancak karar verirken yalnızca buna güvenmeyin

4. **Özsermaye formülü** - Özsermaye = Bakiye + Açık Pozisyon K/Z (her zaman)

5. **Sembol bazında takip** - Her sembol için `get_profit_by_symbol()` kullanın

---

## 📚 Ayrıca Bakınız

- [get_equity](get_equity.md) - Özsermayeyi alır (bakiye + açık pozisyonların kâr/zararı)
- [get_balance](get_balance.md) - Hesabın güncel bakiyesini alır
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Belirli bir sembolün kârını alır
