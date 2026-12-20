# BID Fiyatını Alma (`get_bid`)

> **Sugar yöntemi:** Bir sembolün güncel BID fiyatını döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_bid(symbol)`
* **Döndürdüğü değer:** `float` türünde BID fiyatı
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Girdi / Çıktı

| Girdi | Tür | Açıklama |
|-------|------|-------------|
| `symbol` | `Optional[str]` | İşlem sembolü (ör. "EURUSD"). Belirtilmezse default_symbol kullanılır. |

| Çıktı | Tür | Açıklama |
|--------|------|-------------|
| `bid` | `float` | Güncel BID fiyatı |

---

## 🏛️ Temel Bilgiler

* **Nedir:** BID fiyatı, SELL işleminin gerçekleştiği fiyattır (long pozisyon kapatma / short pozisyon açma).
* **Neden gerekir:** Güncel piyasa fiyatını kontrol etmek ve giriş/çıkış noktalarını hesaplamak için.
* **Unutmayın:** BID her zaman ASK’den küçüktür (spread = ASK - BID).

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.get_bid(symbol)
    ↓ çağırır
MT5Service.get_symbol_tick(symbol)
    ↓ çağırır
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Nasıl çalışır:**

1. **Sugar katmanı:** Sembolü doğrular ve tick verisinden bid alanını alır
2. **Service katmanı:** SymbolTick dataclass nesnesini döndürür
3. **Account katmanı:** Son tick’i almak için gRPC çağrısı yapar
4. **Sonuç:** Güncel BID fiyatı

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Ne Zaman Kullanılır

**Long pozisyon kapatma** - BID fiyatından SELL işlemi yapılır

**Short pozisyon açma** - Short pozisyon için giriş fiyatı

**Fiyat takibi** - Güncel piyasa fiyatını izlemek için

**Spread hesabı** - BID ve ASK değerlerini karşılaştırmak için

**Emir doğrulama** - Fiyatın uygun olup olmadığını kontrol etmek için

---

## 🔗 Kullanım Örnekleri

### 1) Güncel BID fiyatını alma

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Çıktı: EURUSD BID: 1.08530
```

---

### 2) Long pozisyonu kapatmadan önce fiyatın uygunluğunu kontrol etme

```python
# 1.08000 fiyatından açılmış bir long pozisyonunuz var
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Hedefe ulaşıldı! Kâr: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Bekleniyor... Güncel kâr: {profit_pips:.1f} pips")
```

---

### 3) Spread hesaplama

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Pip değerine dönüştür

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pip")
```

---

## İlgili Yöntemler

**Fiyat yöntemleri:**

* `get_ask()` - ASK fiyatı (alış fiyatı)
* `get_spread()` - Point cinsinden spread
* `get_price_info()` - Tüm fiyat bilgileri (BID, ASK, spread, zaman)
* `wait_for_price()` - Fiyat güncellemesini bekler

**BID ve ASK:**

```python
# BID = SELL işleminin gerçekleştiği fiyat (long kapatma, short açma)
bid = await sugar.get_bid("EURUSD")

# ASK = BUY işleminin gerçekleştiği fiyat (long açma, short kapatma)
ask = await sugar.get_ask("EURUSD")

# Spread = aracı kurumun komisyonu
spread = ask - bid
```

---

## Sık Yapılan Hatalar

### 1) ASK gerekirken BID kullanmak

```python
# YANLIŞ - long pozisyon açmak için BID kullanmak
bid = await sugar.get_bid("EURUSD")
# Long pozisyonlar BID değil, ASK fiyatından açılır!

# DOĞRU - long pozisyon açarken ASK kullanın
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Sembol belirtmemek

```python
# YANLIŞ - varsayılan sembol ayarlanmamış
sugar = MT5Sugar(service)  # default_symbol ayarlanmamış
bid = await sugar.get_bid()  # ValueError!

# DOĞRU - sembol belirtin veya varsayılan sembolü ayarlayın
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Çalışır
# VEYA
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## İpuçları

1. **Long pozisyon kapatırken BID** - SELL işlemi BID fiyatından yapılır

2. **Short pozisyon açarken BID** - Short pozisyona BID fiyatından girilir

3. **Her zaman ASK’den düşüktür** - BID + spread = ASK

4. **`get_price_info()` kullanın** - BID, ASK ve spread değerlerini tek seferde alın

5. **Gerçek zamanlı güncellenir** - Fiyat her tick’te değişir

---

## 📚 Ayrıca Bakınız

- [get_ask](get_ask.md) - ASK fiyatını alır
- [get_spread](get_spread.md) - Bid-Ask spread değerini alır
- [get_price_info](get_price_info.md) - BID, ASK ve spread değerlerini birlikte alır
