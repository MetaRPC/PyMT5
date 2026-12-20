# Hesap Bakiyesini Alma (`get_balance`)

> **Sugar yöntemi:** Hesabın güncel bakiyesini tek çağrıyla döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_balance()`
* **Döndürdüğü değer:** `float` türünde güncel bakiye
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_balance(self) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `balance` | `float` | Hesabın güncel bakiyesi |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Açık pozisyonlar hesaba katılmadan önceki, hesabınızdaki para miktarını yani bakiyeyi alır.
* **Neden gerekir:** Kullanılabilir fonları kontrol etmek, risk tutarlarını hesaplamak ve işlem öncesinde yeterliliği doğrulamak için.
* **Mantık kontrolü:** Bakiye <= Özsermaye (özsermaye, açık pozisyonların kâr/zararını da içerir).

---

## ⚡ Arka Planda Nasıl Çalışır

Bu yöntem, üç katmanlı mimarinin nasıl çalıştığını gösterir:

```
MT5Sugar.get_balance()
    ↓ çağırır
MT5Service.get_account_summary()
    ↓ çağırır
MT5Account.account_summary()
    ↓ gRPC protobuf isteği
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Parametre almayan basit bir asenkron yöntemdir
2. **Service katmanı:** `account_summary()` çağrısını yapar ve AccountSummary dataclass içindeki `balance` alanını alır
3. **Account katmanı:** MT5 terminaline gRPC çağrısı yapar ve protobuf Data nesnesi döndürür
4. **Sonuç:** Kullanıma hazır, doğrudan bir `float` değeridir

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Ne Zaman Kullanılır

**İşlem öncesinde** - Yeterli fonunuz olup olmadığını kontrol etmek için

**Risk hesabı** - Bakiyeye göre pozisyon büyüklüğünü hesaplamak için

**İzleme** - Hesap değerini takip etmek için

**Raporlama** - Hesap raporları oluşturmak için

**Doğrulama** - İşlem için yeterli fon bulunduğundan emin olmak için

---

## 🔗 Kullanım Örnekleri

### 1) Temel kullanım

```python
balance = await sugar.get_balance()
print(f"Bakiye: ${balance:.2f}")
# Çıktı: Balance: $10000.00
```

---

### 2) İşlem öncesinde kontrol etme

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("İşlem yapmak için bakiye yetersiz")
    return

print("Bakiye yeterli - işleme devam ediliyor")
```

---

### 3) Risk tutarını hesaplama

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Bakiye:     ${balance:.2f}")
print(f"Risk (%2):   ${risk_amount:.2f}")

# Daha iyisi: `calculate_position_size()` kullanın
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot büyüklüğü:    {lot_size:.2f}")
```

---

## İlgili Yöntemler

**Diğer bakiye yöntemleri:**

* `get_equity()` - Bakiye + açık pozisyonların kâr/zararı
* `get_margin()` - Kullanılan teminat
* `get_free_margin()` - İşlem için kullanılabilir teminat
* `get_floating_profit()` - Açık pozisyonların güncel kârı/zararı
* `get_account_info()` - Tüm hesap verilerini tek seferde alır

**Önerilen kullanım:**

```python
# get_balance, get_equity vb. yöntemleri ayrı ayrı çağırmak yerine:
account_info = await sugar.get_account_info()
# Artık balance, equity, margin, free_margin, profit vb. değerler elinizde
```

---

## Sık Yapılan Hatalar

### 1) Bakiye ile özsermayeyi karıştırmak

```python
# YANLIŞ - özsermaye gerekirken bakiyeyi kullanmak
balance = await sugar.get_balance()  # Açık pozisyonların kâr/zararını içermez!

# DOĞRU - hesabın toplam değeri için özsermayeyi kullanın
equity = await sugar.get_equity()  # Açık pozisyonların değişken kâr/zararını içerir
```

### 2) `await` kullanmamak

```python
# YANLIŞ - `await` kullanmayı unutmak
balance = sugar.get_balance()  # Coroutine döndürür; float döndürmez!

# DOĞRU - asenkron yöntemleri her zaman `await` ile çağırın
balance = await sugar.get_balance()
```

---

## İpuçları

1. **`get_account_info()` kullanın** - Birden fazla yöntemi çağırmaktan daha verimlidir

2. **Risk hesabında bakiye** - Pozisyon büyüklüğünü belirlerken özsermaye yerine bakiyeyi kullanın

3. **İşlem öncesi kontrol** - Bakiyenin yeterli olduğunu her zaman doğrulayın

4. **Değişiklikleri takip edin** - Performansı ölçmek için bakiyeyi izleyin

5. **Gerçek güncel değeri özsermaye gösterir** - Bakiye geçmiş değeri, özsermaye ise güncel değeri yansıtır

---

## 📚 Ayrıca Bakınız

- [get_equity](get_equity.md) - Özsermayeyi alır (bakiye + açık pozisyonların kâr/zararı)
- [get_account_info](get_account_info.md) - Tüm hesap verilerini tek seferde alır
