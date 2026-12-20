# User Code Sandbox Kılavuzu

## Bu nedir?

Burası Python ile MT5 için kendi alım satım kodunuzu yazabileceğiniz **sandbox alanınızdır**. Bağlantı zaten kurulmuştur; yalnızca stratejinizin mantığını eklemeniz yeterlidir!

## 🏁 Hızlı başlangıç

1. **main.py dosyasında 17 numaralı örnek zaten etkin**
   - `examples/main.py` dosyasını açın
   - User Code Sandbox için 17 numaralı örnek kullanıma hazır

2. **`examples/5_usercode/17_usercode.py` dosyasını açın**
   - Kodunuzu yazın veya örneklerdeki yorum işaretlerini kaldırın

3. **Çalıştırın:**
   ```bash
   cd examples
   python main.py usercode
   ```

Hepsi bu! Kodunuz tam MT5 bağlantısıyla çalışacaktır.

## Nasıl kullanılır

### Seçenek 1: Örneklerin yorum işaretlerini kaldırın

Dosyada kullanıma hazır 5 örnek bulunur:

```python
# Örnek 1: Hesap bakiyesini alın (en kolay yöntem: Sugar API)
# balance = await sugar.get_balance()
# print(f"Bakiye: {balance:.2f}")
```

Etkinleştirmek için satırın başındaki `#` işaretini silin!

### Seçenek 2: Kendi kodunuzu yazın

Stratejinizin mantığını işaretlerin arasına ekleyin:

```python
# =================================================================
# KODUNUZU BURAYA YAZIN
# =================================================================

# Alım satım stratejinizi buraya yazın...

# TODO: Alım satım stratejinizin mantığını buraya yazın
```

## Kullanılabilir komutlar

Kodunuzu şu komutlardan biriyle çalıştırın:

```bash
# examples klasöründen
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Önceden yapılandırılmış olanlar

+ **Bağlantı** - MT5 terminaline gRPC üzerinden bağlanır

+ **Yapılandırma** - `examples/0_common/settings.json` dosyasından yüklenir

+ **account** - Düşük seviyeli gRPC istemcisi (MT5Account)

+ **service** - Orta seviyeli wrapper (MT5Service)

+ **sugar** - Yüksek seviyeli Sugar API (MT5Sugar)

+ **async/await** - Tüm metotlar asenkron çalışır

## 🧩 API katmanlarını birlikte kullanabilir miyim?

**Evet!** Üç katmanı da aynı dosyada kullanabilirsiniz:

```python
# Düşük seviye (doğrudan gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Orta seviye (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Yüksek seviye (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Üç değişken de aynı anda kullanılabilir:

- `account` - tam kontrol için (gRPC protobuf)
- `service` - kullanışlı metotlar için (Service katmanı)
- `sugar` - en kolay kullanım için (Sugar API)

## Hızlı başvuru

### Hesap bilgilerini alın

```python
# Sugar API (en kolay yöntem)
balance = await sugar.get_balance()
print(f"Bakiye: {balance:.2f}")

# Service API (daha fazla ayrıntı)
account_info = await service.get_account_summary()
print(f"Bakiye: {account_info.balance:.2f} {account_info.currency}")
print(f"Özkaynak:  {account_info.equity:.2f}")

# Account API (tam kontrol)
summary = await account.account_summary()
print(f"Bakiye: {summary.account_balance:.2f}")
```

### Güncel fiyatı alın

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Piyasa emri açın

```python
# Sugar API (en kolay yöntem)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Emir açıldı: #{ticket}")
except Exception as e:
    print(f"Emir başarısız oldu: {e}")

# SL/TP değerlerini pip olarak belirterek
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Riske göre pozisyon hacmini hesaplayın (50 pip SL ile %2 risk)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Bekleyen emir girin

```python
# Mutlak fiyat ve pip cinsinden SL/TP ile Buy Limit emri
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Mutlak fiyatla Buy Stop emri
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Mutlak fiyat ve SL/TP ile Sell Limit emri
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Açık pozisyonları alın

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Açık pozisyonlar: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Kâr: {pos.profit:.2f}")

# Filtrelerle Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Pozisyonları kapatın

```python
# Belirli bir pozisyonu kapatın
await sugar.close_position(ticket)

# Belirli bir sembolün tüm pozisyonlarını kapatın
await sugar.close_all_positions("EURUSD")

# Tüm sembollerdeki pozisyonları kapatın
await sugar.close_all_positions()
```

### Pozisyonu değiştirin

```python
# SL/TP değerlerini değiştir
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Yalnızca Stop Loss değerini değiştir
await sugar.modify_position_sl(ticket, sl=1.0850)

# Yalnızca Take Profit değerini değiştir
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Pozisyon hacmini hesaplayın

```python
# Riske göre pozisyon hacmini hesaplayın
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"20 pip SL ile %2 risk için hacim: {volume:.2f} lot")

# Ardından hesaplanan hacim değerini kullanın
ticket = await sugar.buy_market("EURUSD", volume)
```

## Dönüş Kodları (RetCodes)

**Alım satım işlemlerinden sonra returned_code değerini mutlaka kontrol edin!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Request oluşturun
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Piyasa emri (fiyatı aracı kurum belirler)
    # ... diğer alanlar
)

result = await service.place_order(request)

# RetCode'u kontrol edin
if result.returned_code == 10009:  # Piyasa emirlerinde başarı
    print(f"[OK] Emir açıldı: #{result.order}")
elif result.returned_code == 10008:  # Bekleyen emirlerde başarı
    print(f"[OK] Bekleyen emir verildi: #{result.order}")
else:
    print(f"[X] Emir başarısız oldu: {result.comment} (kod {result.returned_code})")
```

**Sık karşılaşılan RetCodes:**

- `10009` - Piyasa emri başarıyla gerçekleştirildi
- `10008` - Bekleyen emir başarıyla verildi
- `10019` - Yetersiz bakiye (yetersiz teminat)
- `10016` - Geçersiz stop seviyeleri (SL/TP fiyata çok yakın)
- `10018` - Piyasa kapalı

Tam liste: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Hata yönetimi

PyMT5, hata yönetimi için Python exception'larını kullanır:

### 1. Bağlantı/ağ hataları

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Bağlantı veya ağ hatası: {e}")
    return
```

### 2. Alım satım işlemi hataları (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"İşlem reddedildi: {result.comment}")
```

**Her ikisini de mutlaka kontrol edin!**

### Önerilen yöntem:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Başarılı: Emir #{result.order}")
    else:
        print(f"[X] Başarısız: {result.comment} (kod: {result.returned_code})")

except Exception as e:
    print(f"[X] Hata: {e}")
```

## 📝 Dokümantasyon

- [MT5Account Ana Genel Bakış](../MT5Account/MT5Account.Master.Overview.md) - Eksiksiz API başvurusu (43 metot)
- [MT5Service Genel Bakış](../MT5Service/MT5Service.Overview.md) - Orta seviyeli wrapper (37 metot)
- [MT5Sugar Ana Genel Bakış](../MT5Sugar/MT5Sugar.Master.Overview.md) - Yüksek seviyeli Sugar API (62 metot + 7 özellik)
- [ENUMS Kullanım Referansı](ENUMS_USAGE_REFERENCE.md) - Tüm ENUMs tek yerde

## 🔑 Yapılandırma

Yapılandırma, `load_settings()` tarafından `examples/0_common/settings.json` dosyasından okunur. Örneklerde kullanılan tek yapılandırma dosyası budur; `.env` katmanı yoktur.

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Zorunlu alanlar: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` isteğe bağlıdır; önce `MRPC_API_KEY` ortam değişkeni kullanılır; bu değişken tanımlı değilse `"TRIAL"` değerine başvurulur.

Loader'ın ayrıntıları için [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) dosyasına bakın.

## İpuçları

1. **Basit başlayın** - Her seferinde bir örneğin yorum işaretlerini kaldırın

2. **Sugar API kullanın** - `buy_market_with_pips()` ve 
`calculate_position_size()` gibi metotları kullanmak düşük seviyeli API'den daha kolaydır

3. **returned_code değerini kontrol edin** - Alım satım işlemlerinin sonucunu mutlaka doğrulayın (10009 = başarılı)

4. **Demo'da test edin** - Önce demo hesabı kullandığınızdan emin olun!

5. **Dokümantasyonu okuyun** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) tüm error kodlarını açıklar

6. **async/await kullanın** - Tüm metotlar asenkrondur

7. **Tür ipuçlarını kullanın** - Daha iyi bir geliştirme deneyimi için IDE'nin otomatik tamamlamasından yararlanın

8. **Örnekleri inceleyin** - Çalışan 15'ten fazla örnek için `examples/` klasörüne bakın

## Sık yapılan hatalar

[X] **await kullanmayı unutmak**
```python
balance = sugar.get_balance()  # await kullanmayı unutmayın!
```

[+] **Her zaman await kullanın**
```python
balance = await sugar.get_balance()
```

[X] **Exception'ları kontrol etmemek**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # try/except kullanılmıyor!
```

[+] **Exception'ları her zaman ele alın**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Emir açıldı: #{ticket}")
except Exception as e:
    print(f"Hata: {e}")
```

[X] **returned_code değerini kontrol etmemek**
```python
result = await service.place_order(request)
# Başarılı olduğunu varsayıyor!
```

[+] **Alım satım işlemlerinde returned_code değerini kontrol edin**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"İşlem başarısız: {result.comment}")
    return
```

## Yardım alma

- **Protobuf türleri**: Tüm protobuf tanımları için `package/MetaRpcMT5/` klasörüne bakın
- **Error kodları**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) dosyasına bakın
- **Örnekler**: Çalışan kodlar için `examples/` klasörünü inceleyin
- **API dokümantasyonu**: Eksiksiz başvuru için docs klasörünü inceleyin

## Örnek: Eksiksiz alım satım stratejisi

Aşağıda doğru hata yönetimi yöntemini gösteren eksiksiz bir örnek yer alıyor:

```python
async def run_user_code():
    """Sandbox fonksiyonunuz - kodunuzu buraya yazın!"""

    try:
        # Yapılandırmayı yükle
        config = load_settings()
    except Exception as e:
        print(f"Yapılandırma hatası: {e}")
        return

    try:
        # MT5'e bağlan
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Bağlantı hatası: {e}")
        return

    # Service ve Sugar wrapper'larını oluştur
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Hesap bilgilerini al
    try:
        balance = await sugar.get_balance()
        print(f"Bakiye: {balance:.2f}")
    except Exception as e:
        print(f"Bakiye bilgisi alınamadı: {e}")
        return

    # Riske göre pozisyon hacmini hesaplayın (50 pip SL ile %1 risk)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Pozisyon büyüklüğü hesaplanamadı: {e}")
        return

    # Hesaplanan hacimle pozisyon açın
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Pozisyon açıldı: #{ticket}, hacim {volume:.2f} lot")
    except Exception as e:
        print(f"Emir hatası: {e}")
        return

    print("Stratejinin çalışması tamamlandı!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Başarılar!**
