# MT5Account - Ana genel bakış

> Bu sayfa, belgelerde nelerin nerede olduğunu hızla görmenizi, doğru API’yi seçmenizi ve tüm **genel bakış** ve **metot açıklamalarına** geçmenizi sağlar.

---

## 🚦 Buradan başlayın - Bölüm genel bakışları

* **[1. Hesap bilgileri - Genel bakış](./1.%20Account_Information/Account_Information.Overview.md)**
  Hesap bakiyesi, özkaynak, teminat ve kaldıraç; tam anlık görüntü veya tek tek özellikler.

* **[2. Sembol bilgileri - Genel bakış](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Fiyat teklifleri, sembol özellikleri, işlem kuralları ve Market Watch yönetimi.

* **[3. Pozisyonlar ve emirler - Genel bakış](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Açık pozisyonlar, bekleyen emirler, geçmiş işlemler ve emir geçmişi.

* **[4. Piyasa derinliği (DOM) - Genel bakış](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II fiyat teklifleri, emir defteri verileri ve piyasa derinliği aboneliği.

* **[5. İşlem operasyonları - Genel bakış](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Emir gerçekleştirme, pozisyon yönetimi, teminat hesaplamaları ve işlem doğrulama.

* **[6. Veri akışı metotları - Genel bakış](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Gerçek zamanlı akışlar: tick verileri, işlemler, kâr güncellemeleri ve işlem hareketi günlüğü.

---

## 🧭 API nasıl seçilir

| İhtiyacınız olan...                   | İlgili bölüm                      | Sık kullanılan metotlar                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Hesap anlık görüntüsü                 | Hesap bilgileri           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Fiyat teklifleri ve sembol özellikleri       | Sembol bilgileri            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Mevcut pozisyonlar ve emirler       | Pozisyonlar ve emirler            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Geçmiş işlemler                | Pozisyonlar ve emirler            | `order_history()`, `positions_history()`                                     |
| P/L hesaplaması için tick değerleri  | Pozisyonlar ve emirler            | `tick_value_with_size()`                                                     |
| Level II / Emir defteri            | Piyasa derinliği (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| İşlem operasyonları               | İşlem operasyonları            | `order_send()`, `order_modify()`, `order_close()`                            |
| İşlem öncesi hesaplamalar           | İşlem operasyonları            | `order_calc_margin()`, `order_check()`                                       |
| Gerçek zamanlı güncellemeler                | Streaming metotları             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 Kullanım örüntüsü (Python async/await)

Her metot, arka planda gRPC kullanarak async örüntüsünü izler:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # ÖNERİLEN: create() ile MT5Account örneği oluşturun
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5 terminaline bağlanın
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # ÖNERİLEN: account_summary() async metodunu çağırın
        summary = await account.account_summary()
        print(f"Bakiye: ${summary.account_balance:.2f}")
        print(f"Özkaynak:  ${summary.account_equity:.2f}")

    finally:
        # Bağlantıyı her zaman kapatın
        await account.channel.close()

asyncio.run(main())
```

---

Tüm metotlar aynı genel yapıyı izler:

* **Async/Await:** request/response metotları `async` olarak tanımlıdır; `await` ile çağırın. Streaming metotları async generator döndürür ve `await` ile değil, `async for` ile tüketilir.
* **Otomatik yeniden bağlanma:** Normal RPC çağrıları `execute_with_reconnect` wrapper’ını, streaming metotları ise `execute_stream_with_reconnect` wrapper’ını kullanır.
* **Protobuf mesajları:** request ve response'lar arka planda protobuf yapıları kullanır.
* **Dönüş kodları:** İşlem operasyonları durum kodları döndürür (10009 = başarılı).
* **Streaming metotları:** Gerçek zamanlı veri akışlarını tüketmek için `async for` kullanın.

**Zaman damgaları:** Unix zaman damgaları (epoch’tan itibaren saniye) veya `datetime` nesneleri.

**Streaming metotları:** Async generator döndürür; güncellemeleri almak için `async for` döngüsü kullanın.

---

# 📚 Tam dizin - Tüm metot belgeleri

---

## 📄 1. Hesap bilgileri

* **Genel bakış:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Tam özet

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Tüm hesap bilgilerini tek seferde alın (bakiye, özkaynak, teminat vb.)

### Tekil özellikler

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Tek bir double değer (bakiye, özkaynak, teminat, kâr vb.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Tek bir integer değer (giriş numarası, kaldıraç, limit emirleri vb.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Tek bir string değer (ad, sunucu, para birimi, şirket)

---

## 📊 2. Sembol bilgileri

* **Genel bakış:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Sembol yönetimi

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Kullanılabilir sembol sayısı
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Sembolün platformda bulunup bulunmadığını kontrol edin
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - İndeks numarasına göre sembol adını alın
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watch’a sembol ekleyin veya kaldırın
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Sembol verilerinin senkronize olup olmadığını kontrol edin

### Sembol özellikleri

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Tek bir double özellik (BID, ASK, POINT vb.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Tek bir integer özellik (DIGITS, SPREAD vb.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Tek bir string özellik (DESCRIPTION, CURRENCY_BASE vb.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Güncel tick verileri (BID, ASK, hacim, zaman)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Tüm sembol parametrelerini tek seferde alın (ÖNERİLEN)

### İşlem koşulları

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Sembol ve emir türü için teminat oranları
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Haftanın günlerine göre fiyat kotasyonu seans saatleri
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Haftanın günlerine göre işlem seansı saatleri

---

## 📦 3. Pozisyonlar ve emirler

* **Genel bakış:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Mevcut pozisyonlar ve emirler

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Açık pozisyon sayısı (hafif veri)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Tüm açık emir ve pozisyonların ayrıntıları
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Yalnızca ticket ID’leri (daha az veri)

### Geçmiş veriler

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Belirtilen zaman aralığındaki geçmiş emirler/işlemler
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Geçmişte kapanmış pozisyonlar

### Hesaplamalar

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - P/L hesaplaması için tick değerleri ve sözleşme büyüklükleri

---

## 📈 4. Piyasa derinliği (DOM)

* **Genel bakış:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II kotasyonları

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Sembolün piyasa derinliğine abone olun
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Güncel emir defteri verilerini alın
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Piyasa derinliği aboneliğini iptal edin

---

## 🛠 5. İşlem operasyonları

* **Genel bakış:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Emir gönderme ve yönetimi

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Piyasa emri veya bekleyen emir verin
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP değerlerini veya emir parametrelerini değiştirin
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Pozisyonları tamamen veya kısmen kapatın

### İşlem öncesi hesaplamalar

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - İşlem için gereken teminatı hesaplayın
* [order_check.md](./5.%20Trading_Operations/order_check.md) - İşlem request’ini göndermeden önce işlemi doğrulayın

---

## 📡 6. Streaming metotları

* **Genel bakış:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Gerçek zamanlı fiyat güncellemeleri

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Sembollerin tick verileri için gerçek zamanlı akış

### İşlem olayları

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Pozisyon ve emir değişiklikleri (açılma, kapanma, değiştirilme)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Ayrıntılı işlem hareketi günlüğü (eksiksiz denetim izi)

### Pozisyon izleme

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Düzenli kâr/zarar güncellemeleri
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Düzenli ticket listeleri (hafif veri)

---

## 🎯 Kullanım amacına göre hızlı gezinme

| İstediğim işlem...                          | Kullanılacak metot                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **HESAP BİLGİLERİ**                    |                                                                              |
| Hesabın tam anlık görüntüsünü alın         | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Hesap bakiyesini alın                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Hesap özkaynağını alın                    | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Hesap kaldıraç oranını alın                  | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Hesap para birimini alın                  | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POZİSYONLAR VE EMİRLER**              |                                                                              |
| Açık pozisyon sayısını alın           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Tüm açık emir ve pozisyonları alın         | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Yalnızca ticket ID’lerini alın                   | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Emir geçmişini alın                     | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Kapanan pozisyonların geçmişini alın          | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| P/L hesaplaması için tick değerlerini alın   | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **PİYASA DERİNLİĞİ**                    |                                                                              |
| Level II fiyat tekliflerine abone olun          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Emir defteri verilerini alın                   | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level II aboneliğini iptal edin             | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **İŞLEM OPERASYONLARI**                 |                                                                              |
| Piyasadan BUY pozisyonu açın              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Piyasadan SELL pozisyonu açın             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT emri verin                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT emri verin                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP emri verin                  | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP emri verin                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Pozisyonun SL/TP değerlerini değiştirin              | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Pozisyonu kapatın                      | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| İşlemden önce teminatı hesaplayın         | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Gerçekleştirmeden önce işlemi doğrulayın       | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **GERÇEK ZAMANLI ABONELİKLER**          |                                                                              |
| Canlı fiyatları akışla alın                    | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| İşlem olaylarını izleyin                  | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Kâr değişikliklerini takip edin                  | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Ticket değişikliklerini izleyin                | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Ayrıntılı işlem hareketi günlüğü              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Temel kavramlar

### Dönüş kodları (işlem operasyonları)

* **10009** = Başarılı / DONE
* **10004** = Fiyat yeniden teklif edildi (Requote)
* **10006** = request reddedildi
* **10013** = Geçersiz request
* **10014** = Geçersiz hacim
* **10015** = Geçersiz fiyat
* **10016** = Geçersiz stop seviyeleri
* **10018** = Piyasa kapalı
* **10019** = Yetersiz bakiye
* **10031** = İşlem sunucusuyla bağlantı yok

İşlem sonucu içindeki `returned_code` alanını her zaman kontrol edin.

---

## Önemli notlar

* **Dönüş kodlarını kontrol edin:** Her işlem operasyonu bir durum kodu döndürür (10009 = başarılı).
* **Parametreleri doğrulayın:** `order_send()` çağrısından önce `order_check()` kullanın.
* **Exception’ları ele alın:** Network veya protocol error’ları oluşabilir.
* **Async bağlam:** Tüm metotlar async bağlam içinde çağrılmalıdır.
* **Akışı temizleme:** `cancellation_event` kullanarak akışları düzgün biçimde iptal edin.
* **Zaman damgaları:** Tüm saatler UTC değildir. `*_utc` alanları (ör. `time_utc`, `time_msc_utc`) UTC kullanır; `time`/`time_msc` broker sunucusunun saat dilimini, işlem seansı saatleri ise ilgili seansın saatini kullanır. Her alanın türünü kontrol edin.
* **Aracı kurum kısıtlamaları:** Tüm aracı kurumlar her özelliği desteklemez (DOM, hedging vb.).
* **Otomatik yeniden bağlanma:** Tüm metotlarda yerleşik yeniden bağlanma mantığı bulunur.

---

"Güvenli işlem yapın, temiz kod yazın; async akışlarınız daima sorunsuz aksın."
