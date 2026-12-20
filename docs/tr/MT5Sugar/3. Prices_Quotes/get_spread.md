# Spread Değerini Alma (`get_spread`)

> **Sugar yöntemi:** Güncel spread değerini (ASK - BID) fiyat birimiyle döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_spread(symbol)`
* **Döndürdüğü değer:** `float` türünde spread (pip değil, fiyat birimi cinsinden)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| `symbol` | `Optional[str]` | İşlem sembolü (ör. "EURUSD"). Belirtilmezse default_symbol kullanılır. |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `spread` | `float` | Fiyat birimi cinsinden güncel spread (ASK - BID) |

---

## 🏛️ Temel Bilgiler

* **Nedir:** Spread = ASK - BID; her işlemde aracı kuruma ödediğiniz maliyettir.
* **Neden gerekir:** İşlem maliyetlerini değerlendirmek ve spread’in düşük olduğu zamanları seçmek için.
* **Formül:** Spread (pip) = (ASK - BID) × 10000 (EURUSD için)

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_spread(symbol)
    ↓ çağırır
MT5Service.get_symbol_tick(symbol)
    ↓ çağırır
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Hesaplama:** Sugar katmanı `tick.ask - tick.bid` işlemini yapar

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Ne Zaman Kullanılır

**Maliyet analizi** - İşlem maliyetlerini anlamak için

**İşlem zamanlaması** - Spread’in düşük olduğu dönemleri seçmek için

**Aracı kurum karşılaştırması** - Gerçekleştirme maliyetlerini karşılaştırmak için

**Scalping** - Kısa vadeli stratejiler için kritik önemdedir

**Risk hesabı** - Spread maliyetini K/Z hesabına dâhil etmek için

---

## 🔗 Kullanım Örnekleri

### 1) Güncel spread değerini kontrol etme

```python
spread = await sugar.get_spread("EURUSD")
spread_pip = spread * 10000  # Pip değerine dönüştür

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pip): {spread_pip:.1f}")
# Çıktı: Spread (pips): 1.2
```

---

### 2) İşlem öncesinde spread’in düşmesini bekleme

```python
max_spread_pip = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pip = spread * 10000

if spread_pip <= max_spread_pip:
    print(f"Spread uygun: {spread_pip:.1f} pip")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread çok yüksek: {spread_pip:.1f} pip - bekleniyor")
```

---

### 3) Başabaş fiyatını hesaplama

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK fiyatından alış yaptıktan sonra başabaş için fiyat spread kadar yükselmelidir
breakeven = ask + spread

print(f"Giriş (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Başabaş:   {breakeven:.5f}")
print(f"Hareket etmesi gereken:    {spread * 10000:.1f} pip kâr için")
```

---

## İlgili Yöntemler

**Fiyat yöntemleri:**

* `get_bid()` - BID fiyatı
* `get_ask()` - ASK fiyatı
* `get_price_info()` - Spread dâhil tüm fiyat bilgileri
* `get_symbol_info()` - Tipik spread dâhil sembol parametreleri

**Elle hesaplama:**

```python
# Yöntem bu değeri otomatik olarak döndürür:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Veya doğrudan get_spread() kullanın:
spread = await sugar.get_spread("EURUSD")
```

---

## Sık Yapılan Hatalar

### 1) Fiyat birimini pip ile karıştırmak

```python
# YANLIŞ - spread pip değil, fiyat birimi cinsindendir
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pip")  # Yanlış! 1.2 değil, 0.00012 gösterir

# DOĞRU - pip cinsine dönüştürün
spread = await sugar.get_spread("EURUSD")
spread_pip = spread * 10000
print(f"Spread: {spread_pip:.1f} pip")
```

### 2) Kâr hesaplarında spread’i hesaba katmamak

```python
# YANLIŞ - spread’i göz ardı etmek
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pip = (current - entry) * 10000  # Spread hesaba katılmıyor!

# DOĞRU - spread zaten hesaba katılmıştır
# ASK fiyatından alıp BID fiyatından sattığınızda spread otomatik olarak maliyete yansır
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pip = (current_bid - entry_ask) * 10000  # Spread maliyeti dâhil
```

---

## İpuçları

1. **Zamana göre değişir** - Likiditenin düşük olduğu zamanlarda (haberler, piyasa açılışı/kapanışı) artar

2. **Düşük olması daha iyidir** - EURUSD için tipik spread: 0.5-2 pip

3. **Gizli maliyet** - Spread her işlemde, hem girişte hem çıkışta ödenir

4. **Scalping için engel** - Yüksek spread kısa vadeli işlemleri kârsız hâle getirir

5. **`get_price_info()` kullanın** - BID, ASK ve spread değerlerini tek çağrıyla alın

---

## 📚 Ayrıca Bakınız

- [get_bid](get_bid.md) - BID fiyatını alır
- [get_ask](get_ask.md) - ASK fiyatını alır
- [get_price_info](get_price_info.md) - BID, ASK ve spread değerlerini birlikte alır
