# Hesap Özsermayesini Alma (`get_equity`)

> **Sugar yöntemi:** Güncel özsermayeyi (bakiye + açık pozisyonların kâr/zararı) tek çağrıyla döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_equity()`
* **Döndürdüğü değer:** `float` türünde güncel özsermaye
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_equity(self) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `equity` | `float` | Güncel özsermaye (bakiye + açık pozisyonların kârı) |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Açık pozisyonların gerçekleşmemiş kâr/zararı dâhil hesabın güncel değeridir.
* **Neden gerekir:** Hesabın anlık değerini görmek, teminat seviyesini hesaplamak ve riski yönetmek için.
* **Formül:** Özsermaye = Bakiye + Açık Pozisyon Kârı - Açık Pozisyon Zararı

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_equity()
    ↓ çağırır
MT5Service.get_account_summary()
    ↓ çağırır
MT5Account.account_summary()
    ↓ gRPC protobuf isteği
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Basit bir asenkron yöntemle equity alanını alır
2. **Service katmanı:** AccountSummary dataclass döndürür
3. **Account katmanı:** Terminale gRPC çağrısı yapar
4. **Sonuç:** Bakiye + tüm açık pozisyonların kâr/zararı

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Ne Zaman Kullanılır

**Risk yönetimi** - Teminat seviyesini ve kullanılabilir fonları hesaplamak için

**Pozisyon takibi** - Hesap değerini gerçek zamanlı izlemek için

**Stop-out riskini önleme** - teminat tamamlama çağrısıyla karşılaşmamak için özsermayeyi izlemek

**Performans takibi** - Açık işlemler dâhil toplam hesap değerini görmek için

**İşlem öncesi** - Yeni pozisyonlar için özsermayenin yeterli olduğunu doğrulamak için

---

## 🔗 Kullanım Örnekleri

### 1) Temel kullanım

```python
equity = await sugar.get_equity()
print(f"Özsermaye: ${equity:.2f}")
# Çıktı: Equity: $10250.50
```

---

### 2) Bakiye ile özsermayeyi karşılaştırma

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Bakiye:      ${balance:.2f}")
print(f"Özsermaye:       ${equity:.2f}")
print(f"Açık pozisyon K/Z: ${floating_pl:+.2f}")

# Çıktı:
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### 3) Teminat seviyesini izleme

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Özsermaye:        ${equity:.2f}")
    print(f"Teminat:        ${margin:.2f}")
    print(f"Teminat Seviyesi:  {margin_level:.2f}%")

    if margin_level < 100:
        print("UYARI: Teminat seviyesi düşük!")
```

---

## İlgili Yöntemler

**Hesap değeri yöntemleri:**

* `get_balance()` - Açık pozisyonların kâr/zararı eklenmemiş bakiye
* `get_floating_profit()` - Yalnızca açık pozisyonların kârı/zararı
* `get_margin()` - Kullanılan teminat
* `get_margin_level()` - Teminat seviyesi yüzdesi
* `get_account_info()` - Tüm hesap verilerini tek seferde alır

**Temel fark:**
```python
# Bakiye: Başlangıçtaki tutar + kapanmış işlemlerden gelen sonuçlar
balance = await sugar.get_balance()

# Özsermaye: Bakiye + açık pozisyonların kâr/zararı (hesabın güncel değeri)
equity = await sugar.get_equity()

# Aradaki fark, açık pozisyonlarınızın kâr/zararıdır
floating = equity - balance
```

---

## Sık Yapılan Hatalar

### 1) Teminatı kontrol ederken özsermaye yerine bakiyeyi kullanmak

```python
# YANLIŞ - bakiye açık pozisyonları yansıtmaz
balance = await sugar.get_balance()
if balance < 1000:
    print("Fon yetersiz")  # Yanlış olabilir!

# DOĞRU - özsermaye hesabın gerçek değerini gösterir
equity = await sugar.get_equity()
if equity < 1000:
    print("Fon yetersiz")  # Doğru kontrol
```

### 2) Açık pozisyon zararlarını hesaba katmamak

```python
# YANLIŞ - yalnızca bakiyeyi kontrol etmek
balance = await sugar.get_balance()
print(f"Bakiyem ${balance:.2f}")  # Pozisyonlar zarardaysa yanıltıcı olur

# DOĞRU - güncel durumu görmek için özsermayeyi kontrol et
equity = await sugar.get_equity()
print(f"Gerçek değer: ${equity:.2f}")  # Gerçek durumu gösterir
```

---

## İpuçları

1. **Özsermaye güncel değeri gösterir** - Hesabın şu anki değerini görmek için özsermayeyi kullanın

2. **Teminat seviyesi formülü** - (Özsermaye / Teminat) * 100

3. **Stop-out takibi** - Teminat seviyesi eşik değerin (genellikle %20-50) altına düştüğünde aracı kurum pozisyonları kapatır

4. **`get_account_info()` kullanın** - Özsermaye, bakiye ve teminatı tek seferde alın

5. **Özsermaye değişimini takip edin** - Performansı ölçmek için özsermayeyi zaman içinde izleyin

---

## 📚 Ayrıca Bakınız

- [get_balance](get_balance.md) - Hesabın güncel bakiyesini alır
- [get_floating_profit](get_floating_profit.md) - Açık pozisyonların güncel kârını/zararını alır
- [get_margin_level](get_margin_level.md) - Teminat seviyesi yüzdesini alır
