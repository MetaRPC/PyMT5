# Bakiye Özelliği (`balance`)

> **Asenkron özellik:** `get_balance()` için alternatif bir sözdizimidir.

**API Bilgileri:**

* **Özellik:** `await sugar.balance`
* **Döndürdüğü değer:** `float` türünde güncel bakiye
* **Katman:** HIGH (MT5Sugar)

---

## Özellik İmzası

```python
@property
async def balance(self) -> float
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

* **Nedir:** Bakiyeyi almak için kullanılan Python property sözdizimidir.
* **Neden kullanılır:** `get_balance()` yöntemine göre daha sade ve Python’a daha uygun bir sözdizimi sunar.
* **Farkı:** `await sugar.balance` ve `await sugar.get_balance()` sözdizimleri farklıdır ancak aynı sonucu verir.

---

## ⚡ Arka Planda Nasıl Çalışır

```
await sugar.balance
    ↓ dahili olarak çağırır
sugar.get_balance()
    ↓ çağırır
MT5Service.get_account_summary()
    ↓ çağırır
MT5Account.account_summary()
    ↓ gRPC protobuf isteği
MT5 Terminal
```

**Nasıl çalışır:**

1. **Özellik:** İsteği `get_balance()` yöntemine yönlendirir
2. **Aynı çağrı zinciri:** Doğrudan `get_balance()` çağırmakla aynı şekilde çalışır

**İlgili dosyalar:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Ne Zaman Kullanılır

**Daha sade sözdizimi** - Property kullanımını tercih ettiğinizde

**Hızlı erişim** - Bakiye kontrolü için daha kısa kod yazmak istediğinizde

**Python’a uygun kod** - Daha doğal bir Python sözdizimi istediğinizde

---

## 🔗 Kullanım Örnekleri

### 1) Property ve yöntem sözdizimi

```python
# Property sözdizimini kullan (daha sade)
balance = await sugar.balance
print(f"Bakiye: ${balance:.2f}")

# Yöntem sözdizimini kullan (geleneksel)
balance = await sugar.get_balance()
print(f"Bakiye: ${balance:.2f}")

# İkisi de AYNI sonucu verir
```

---

### 2) İfadelerde kullanma

```python
# Property sözdizimi daha sade görünür
if await sugar.balance < 1000:
    print("Bakiye düşük")

# Yöntem sözdizimiyle karşılaştır
if await sugar.get_balance() < 1000:
    print("Bakiye düşük")
```

---

### 3) Birden fazla özelliği birlikte kullanma

```python
# Property kullanımıyla daha sade
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Bakiye: ${balance:.2f}")
print(f"Özsermaye:  ${equity:.2f}")
print(f"Kâr:  ${profit:+.2f}")
```

---

## İlgili Özellikler

**Diğer asenkron özellikler:**

* `equity` - Güncel özsermaye
* `margin` - Kullanılan teminat
* `free_margin` - Serbest teminat
* `margin_level` - Teminat seviyesi %
* `profit` - Açık pozisyonların kârı/zararı

**Eşdeğer yöntemler:**

* `get_balance()` - Aynı sonucu farklı sözdizimiyle verir
* `get_account_info()` - Tüm hesap verilerini tek seferde alır

---

## Sık Yapılan Hatalar

### 1) `await` kullanmayı unutmak

```python
# YANLIŞ - `await` eksik
balance = sugar.balance  # Bir coroutine döndürür!

# DOĞRU - özellikleri her zaman `await` ile kullanın
balance = await sugar.balance
```

### 2) Özelliğe değer atamaya çalışmak

```python
# YANLIŞ - özellikler salt okunurdur
sugar.balance = 10000  # Atamaya izin verilmez!

# Özellikler yalnızca OKUMAK içindir
balance = await sugar.balance  # Doğru kullanım
```

---

## İpuçları

1. **Tarzınızı seçin** - Özellikler ve yöntemler aynı şekilde çalışır

2. **Hâlâ asenkrondur** - Yöntemlerde olduğu gibi özellikleri de `await` etmeniz gerekir

3. **Salt okunur** - Özelliklere değer atayamazsınız

4. **IDE desteği** - Özellikler otomatik tamamlamada görünür

5. **`get_account_info()` kullanın** - Birden fazla değeri almak için daha verimlidir

---

## 📚 Ayrıca Bakınız

- [get_balance](get_balance.md) - Bakiyeye yöntem sözdizimiyle erişir
- [get_equity](get_equity.md) - Özsermayeyi alır (bakiye + açık pozisyonların kâr/zararı)
