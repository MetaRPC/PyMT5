# ASK Fiyatını Alma (`get_ask`)

> **Sugar yöntemi:** Bir sembolün güncel ASK fiyatını döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_ask(symbol)`
* **Döndürdüğü değer:** `float` türünde ASK fiyatı
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| `symbol` | `Optional[str]` | İşlem sembolü (ör. "EURUSD"). Belirtilmezse default_symbol kullanılır. |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `ask` | `float` | Güncel ASK fiyatı |

---

## 🏛️ Temel Bilgiler

* **Nedir:** ASK fiyatı, BUY işleminin gerçekleştiği fiyattır (long pozisyon açma / short pozisyon kapatma).
* **Neden gerekir:** Long pozisyon açmak, short pozisyon kapatmak ve gerçekleştirme fiyatını kontrol etmek için.
* **Unutmayın:** ASK her zaman BID’den büyüktür (spread ödersiniz).

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_ask(symbol)
    ↓ çağırır
MT5Service.get_symbol_tick(symbol)
    ↓ çağırır
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Ne Zaman Kullanılır

**Long pozisyon açma** - ASK fiyatından BUY işlemi yaparsınız

**Short pozisyon kapatma** - Short pozisyondan çıkış fiyatı

**Giriş maliyetini hesaplama** - ASK + spread

**Spread takibi** - ASK - BID

**Emir doğrulama** - Fiyatın uygun olup olmadığını kontrol etmek için

---

## 🔗 Kullanım Örnekleri

### 1) Long pozisyonu güncel ASK fiyatından açma

```python
ask = await sugar.get_ask("EURUSD")
print(f"Long pozisyon ASK fiyatından açılıyor: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Pozisyon ASK fiyatından açılır
```

---

### 2) Spread dâhil toplam giriş maliyetini hesaplama

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Maliyet:   ASK + spread = {ask:.5f}")
```

---

### 3) Uygun ASK fiyatını bekleme

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Fiyat uygun! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## İlgili Yöntemler

**Fiyat yöntemleri:**

* `get_bid()` - BID fiyatı (satış fiyatı)
* `get_spread()` - Point cinsinden spread
* `get_price_info()` - Tüm fiyat bilgileri
* `wait_for_price()` - Fiyat güncellemesini bekler

**Fiyatlar arasındaki ilişki:**
```python
# ASK = BUY işleminin gerçekleştiği fiyat
ask = await sugar.get_ask("EURUSD")

# BID = SELL işleminin gerçekleştiği fiyat
bid = await sugar.get_bid("EURUSD")

# Her zaman geçerlidir:
assert ask > bid
```

---

## Sık Yapılan Hatalar

### 1) BID gerekirken ASK kullanmak

```python
# YANLIŞ - long pozisyonu ASK kullanarak kapatmak
ask = await sugar.get_ask("EURUSD")
# Long pozisyonlar ASK değil, BID fiyatından kapatılır!

# DOĞRU - long pozisyonları BID fiyatından kapatın
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Spread maliyetini unutmak

```python
# YANLIŞ - spread maliyetini hesaba katmamak
ask = await sugar.get_ask("EURUSD")
# Başabaş noktasına ulaşmak için fiyat spread kadar hareket etmelidir!

# DOĞRU - spread maliyetini hesaba katın
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Yalnızca başabaş noktasına ulaşmak için {spread_pips:.1f} pip gerekir")
```

---

## İpuçları

1. **Long pozisyon açarken ASK** - BUY işlemi ASK fiyatından yapılır

2. **Short pozisyon kapatırken ASK** - Short pozisyon ASK fiyatından kapatılır

3. **Her zaman BID’den yüksektir** - ASK = BID + spread

4. **Spread maliyetinizdir** - Kâr etmek için spread maliyetini karşılamanız gerekir

5. **`get_price_info()` kullanın** - BID ve ASK değerlerini birlikte alın

---

## 📚 Ayrıca Bakınız

- [get_bid](get_bid.md) - BID fiyatını alır
- [get_spread](get_spread.md) - Bid-Ask spread değerini alır
- [get_price_info](get_price_info.md) - BID, ASK ve spread değerlerini birlikte alır
