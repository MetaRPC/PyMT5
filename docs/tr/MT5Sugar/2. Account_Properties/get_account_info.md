# Hesap Bilgilerini Alma (`get_account_info`)

> **Sugar yöntemi:** Tüm hesap bilgilerini yapılandırılmış bir dataclass olarak döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_account_info()`
* **Döndürdüğü değer:** 10 alan içeren `AccountInfo` dataclass nesnesi
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| *Yok* | - | Parametre gerekmez |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Tüm hesap bilgileri |

**AccountInfo alanları:**

- `login` (int) - Hesap numarası
- `balance` (float) - Hesap bakiyesi
- `equity` (float) - Güncel özsermaye
- `profit` (float) - Açık pozisyonların kârı/zararı
- `margin` (float) - Kullanılan teminat
- `free_margin` (float) - Serbest teminat
- `margin_level` (float) - Teminat seviyesi %
- `leverage` (int) - Hesap kaldıracı
- `currency` (str) - Hesap para birimi
- `company` (str) - Aracı kurumun adı

---

## 🏛️ Temel Bilgiler

* **Nedir:** Tüm hesap verilerini tek seferde almak için kullanılan tek bir yöntemdir.
* **Neden gerekir:** 10’dan fazla ayrı yöntem çağırmaktan daha verimlidir.
* **Avantajı:** Birden fazla istek yerine tek bir API çağrısı yapar.

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_account_info()
    ↓ çağırır
MT5Service.get_account_summary()
    ↓ birden çok kez çağırır
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf isteği (dahili olarak 5 çağrı)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Service’i çağırır ve sonucu AccountInfo dataclass nesnesine yerleştirir
2. **Service katmanı:** Dahili olarak 5 gRPC çağrısı yapar ve AccountSummary döndürür
3. **Account katmanı:** `account_summary()` ve dört `account_info_double()` çağrısının sonuçlarını birleştirir
4. **Sonuç:** Tüm hesap durumunun tek bir dataclass içindeki anlık görüntüsü

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Hesap: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Ne Zaman Kullanılır

**Hesap paneli** - Tüm hesap ölçümlerini görüntülemek için

**Risk kontrolleri** - Birden fazla parametreyi aynı anda doğrulamak için

**Günlük kaydı** - Hesabın tüm durumunu kaydetmek için

**Karar verme** - İşlem mantığı için tüm verilere erişmek için

**Verimlilik** - Birden fazla ayrı çağrının yerine kullanmak için

---

## 🔗 Kullanım Örnekleri

### 1) Tüm hesap verilerini tek seferde alma

```python
info = await sugar.get_account_info()

print(f"Hesap:      {info.login}")
print(f"Bakiye:      ${info.balance:.2f}")
print(f"Özsermaye:       ${info.equity:.2f}")
print(f"Kâr:       ${info.profit:+.2f}")
print(f"Serbest Teminat:  ${info.free_margin:.2f}")
print(f"Teminat Seviyesi: {info.margin_level:.2f}%")
print(f"Kaldıraç:     1:{info.leverage}")
print(f"Para Birimi:     {info.currency}")
```

---

### 2) Verimli ve verimsiz yaklaşım

```python
# VERİMSİZ - 6 ayrı çağrı
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# VERİMLİ - tek çağrı tüm verileri alır
info = await sugar.get_account_info()
# Erişim: info.balance, info.equity, info.margin vb.
```

---

### 3) Hesap sağlığını kapsamlı kontrol etme

```python
info = await sugar.get_account_info()

print("=" * 50)
print("HESAP SAĞLIĞI RAPORU")
print("=" * 50)
print(f"Aracı Kurum:        {info.company}")
print(f"Hesap:       {info.login}")
print(f"Para Birimi:      {info.currency}")
print(f"Kaldıraç:      1:{info.leverage}")
print("-" * 50)
print(f"Bakiye:       ${info.balance:>12,.2f}")
print(f"Özsermaye:        ${info.equity:>12,.2f}")
print(f"Kâr/Zarar:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Kullanılan Teminat:   ${info.margin:>12,.2f}")
print(f"Serbest Teminat:   ${info.free_margin:>12,.2f}")
print(f"Teminat Seviyesi:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Sağlık değerlendirmesi
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"Durum: {status}")
```

---

## İlgili Yöntemler

**Tek tek değer alan yöntemler (daha az verimli):**

* `get_balance()` - Yalnızca bakiye
* `get_equity()` - Yalnızca özsermaye
* `get_margin()` - Yalnızca teminat
* `get_free_margin()` - Yalnızca serbest teminat
* `get_margin_level()` - Yalnızca teminat seviyesi
* `get_floating_profit()` - Yalnızca açık pozisyonların kârı/zararı

**Önerilen kullanım:**

```python
# 1-2 değere ihtiyacınız varsa:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# 3 veya daha fazla değere ihtiyacınız varsa:
info = await sugar.get_account_info()
# info.balance, info.equity, info.margin vb. alanları kullanın
```

---

## Sık Yapılan Hatalar

### 1) Tek çağrı yeterliyken birden fazla çağrı yapmak

```python
# YANLIŞ - gereksiz kaynak tüketir
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 ayrı gRPC gidiş-dönüşü!

# DOĞRU - verimli
info = await sugar.get_account_info()
# Tek çağrıyla tüm alanlara erişilir
```

### 2) Dataclass’i doğru kullanmamak

```python
# YANLIŞ - zaten mevcut olan verileri yeniden oluşturmak
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# info nesnesini doğrudan kullanın!

# DOĞRU - dataclass nesnesini olduğu gibi kullanın
info = await sugar.get_account_info()
print(f"Bakiye: ${info.balance:.2f}")
print(f"Özsermaye: ${info.equity:.2f}")
```

---

## İpuçları

1. **Panellerde kullanın** - Hesabın tüm durumunu görüntülemek için idealdir

2. **Verimlilik için önbelleğe alın** - Birden fazla alana ihtiyacınız varsa bir kez çağırıp tekrar kullanın

3. **Dataclass avantajları** - Tür ipuçları ve IDE’de otomatik tamamlama sağlar

4. **Teminat durumunu kontrol edin** - Risk takibi için `margin_level` ve `free_margin` alanlarını kullanın

5. **Tek çağrı avantajı** - Ayrı yöntemleri birden çok kez çağırmaktan daha verimlidir

---

## 📚 Ayrıca Bakınız

- [get_balance](get_balance.md) - Hesabın güncel bakiyesini alır
- [get_equity](get_equity.md) - Özsermayeyi alır (bakiye + açık pozisyonların kâr/zararı)
- [get_margin](get_margin.md) - Kullanılan teminatı alır
