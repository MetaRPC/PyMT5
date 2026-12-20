# İşlem hareketi olaylarını akış olarak alma

> **Request:** İşlem hareketi olaylarına gerçek zamanlı olarak abone olun (ayrıntılı denetim kaydı).

**API bilgileri:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.SubscriptionService`
* **Proto tanımı:** `OnTradeTransaction` (`mt5-term-api-subscriptions.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.SubscriptionService`
* **Metot:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Düşük seviyeli istemci (oluşturulan):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        İşlem hareketi olaylarına gerçek zamanlı olarak abone olur.

        Üretilen veri:
            OnTradeTransactionData: İşlem hareketi verisi.
        """
```

**Request message:**

```protobuf
message OnTradeTransactionRequest {
  // Parametre yok; tüm işlem hareketlerine abone olur
}
```

## 💬 Kısa özet

* **Nedir?** Ayrıntılı işlem hareketi olaylarını gerçek zamanlı ileten en kapsamlı akıştır.
* **Ne işe yarar?** Eksiksiz denetim kaydı, ayrıntılı hareket günlükleri ve işlem doğrulaması sağlar.
* **Olay tabanlıdır.** Her işlem hareketi olayında güncelleme hemen gönderilir.

---

## 🎯 Amaç

Şu amaçlarla kullanabilirsiniz:

* Eksiksiz işlem denetim günlükleri oluşturun
* Ayrıntılı işlem hareketi yaşam döngüsünü takip edin
* Emir state’i değişikliklerini ayrıntılı olarak izleyin
* İşlemin gerçekleştiğini doğrulayın
* İşlem operasyonlarındaki error’ları ayıklayın
* İşlem hareketi tabanlı mantık uygulayın
* Ayrıntılı işlem günlükleri oluşturun

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Akışı iptal etmek için kullanılacak olay (isteğe bağlı)          |

---

## ⬆️ Çıktı - Async Generator

`OnTradeTransactionData` nesneleri üreten bir async generator döndürür.

**OnTradeTransactionData fields:**

| Alan                         | Tür                      | Açıklama                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | İşlem hareketi türü                     |
| `trade_transaction`           | `MqlTradeTransaction`     | Ayrıntılı işlem hareketi bilgileri     |
| `trade_request`               | `MqlTradeRequest`         | Orijinal işlem request’i               |
| `trade_result`                | `MqlTradeResult`          | İşlem gerçekleştirme sonucu               |
| `account_info`                | `OnEventAccountInfo`      | Güncel hesap durumu                |
| `terminal_instance_guid_id`   | `str`                     | Terminal örneğinin tanımlayıcısı         |

**Emir türü enum’u (SUB_ENUM_ORDER_TYPE):**

| Ad                              | Değer | Açıklama                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Piyasadan alış emri                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Piyasadan satış emri                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Bekleyen alış limit emri              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Bekleyen satış limit emri             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Bekleyen alış stop emri               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Bekleyen satış stop emri              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Bekleyen alış stop-limit emri         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Bekleyen satış stop-limit emri        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Emir state’i enum’u (SUB_ENUM_ORDER_STATE):**

| Ad                              | Değer | Açıklama                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Emir kontrol edildi ancak henüz kabul edilmedi  |
| `SUB_ORDER_STATE_PLACED`          | 1     | Emir kabul edildi                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Emir istemci tarafından iptal edildi             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Emir kısmen gerçekleştirildi             |
| `SUB_ORDER_STATE_FILLED`          | 4     | Emir tamamen gerçekleştirildi                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Emir reddedildi                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Emrin süresi doldu                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Emir kaydediliyor               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Emir değiştiriliyor                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Emir siliniyor                  |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**İşlem türü enum’u (SUB_ENUM_DEAL_TYPE):**

| Ad                                      | Değer | Açıklama                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | BUY işlemi                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | SELL işlemi                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Bakiye hareketi                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Kredi hareketi                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Ek masraf                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Düzeltme                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Komisyon                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Günlük komisyon                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Aylık komisyon                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Aracı için günlük komisyon               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Aracı için aylık komisyon             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Faiz                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | İptal edilen alış işlemi                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | İptal edilen satış işlemi                   |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**İşlem giriş enum değeri (SUB_ENUM_DEAL_ENTRY):**

| Ad                       | Değer | Açıklama                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Pozisyona giriş                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Pozisyondan çıkış                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Pozisyonu tersine çevirme                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**İşlem nedeni enum değeri (SUB_ENUM_DEAL_REASON):**

| Ad                                  | Değer | Açıklama                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Masaüstü terminalinden verilen işlem emri    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Mobil uygulamadan verilen işlem emri          |
| `SUB_DEAL_REASON_WEB`                 | 2     | Web terminalinden verilen işlem emri        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Expert Advisor tarafından gerçekleştirilen işlem        |
| `SUB_DEAL_REASON_SL`                  | 4     | Stop Loss tetiklendiğinde gerçekleşen işlem     |
| `SUB_DEAL_REASON_TP`                  | 5     | Take Profit tetiklendiğinde gerçekleşen işlem   |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out nedeniyle gerçekleşen işlem                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Rollover nedeniyle gerçekleştirilen işlem                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Değişken teminat nedeniyle gerçekleştirilen işlem         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Bölünme nedeniyle gerçekleştirilen işlem                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Kurumsal işlem nedeniyle gerçekleştirilen işlem         |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Emir zaman türü enum’u (SUB_ENUM_ORDER_TYPE_TIME):**

| Ad                           | Değer | Açıklama                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | İptal edilene kadar geçerli                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Mevcut işlem gününün sonuna kadar geçerli        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Belirtilen tarihe kadar geçerli             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Belirtilen günün sonuna kadar geçerli              |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Emir doldurma türü enum’u (SUB_ENUM_ORDER_TYPE_FILLING):**

| Ad                         | Değer | Açıklama                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Tamamını gerçekleştir veya iptal et (Fill or Kill)                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Hemen gerçekleştir veya iptal et (Immediate or Cancel)                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Emri emir defterine ekle veya iptal et (Book or Cancel)                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Kalan miktarı emir defterine geri gönder (Return)                               |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Emir nedeni enum’u (SUB_ENUM_ORDER_REASON):**

| Ad                         | Değer | Açıklama                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Masaüstü terminalinden verilen emir   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Mobil uygulamadan verilen emir         |
| `SUB_ORDER_REASON_WEB`       | 3     | Web terminalinden verilen emir       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor tarafından verilen emir       |
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss tarafından tetiklenen emir         |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit tarafından tetiklenen emir       |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out tarafından tetiklenen emir          |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Pozisyon türü enum’u (SUB_ENUM_POSITION_TYPE):**

| Ad                       | Değer | Açıklama                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Alış pozisyonu                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | Satış pozisyonu                        |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Pozisyon nedeni enum’u (SUB_ENUM_POSITION_REASON):**

| Ad                           | Değer | Açıklama                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Masaüstü terminalinden açılan pozisyon       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Mobil uygulamadan açılan pozisyon             |
| `SUB_POSITION_REASON_WEB`      | 3     | Web terminalinden açılan pozisyon           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Expert Advisor tarafından açılan pozisyon         |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction alanları (kısmi liste):**

| Alan                      | Tür     | Açıklama                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | İşlem ticket numarası                       |
| `order_ticket`             | `uint64` | Emir ticket numarası                      |
| `symbol`                   | `string` | İşlem sembolü                           |
| `type`                     | `enum`   | İşlem hareketi türü                         |
| `order_type`               | `enum`   | Emir türü (market, limit, stop vb.)   |
| `order_state`              | `enum`   | Emir state’i (başlatıldı, verildi vb.)      |
| `deal_type`                | `enum`   | İşlem türü (alış, satış)                    |
| `order_time_type`          | `enum`   | Emir geçerlilik türü (GTC, DAY vb.)         |
| `price`                    | `double` | Fiyat                                    |
| `price_stop_loss`          | `double` | Stop Loss fiyatı                          |
| `price_take_profit`        | `double` | Take Profit fiyatı                        |
| `volume`                   | `double` | İşlem hacmi                                   |
| `position_ticket`          | `uint64` | Pozisyon ticket bilgisi                          |

**MqlTradeRequest alanları:**

| Alan         | Tür     | Açıklama                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | İşlem operasyonu türü                     |
| `magic`       | `uint64` | Expert Advisor ID’si                        |
| `order`       | `uint64` | Emir ticket bilgisi                             |
| `symbol`      | `string` | İşlem sembolü                           |
| `volume`      | `double` | İstenen hacim                         |
| `price`       | `double` | Fiyat                                    |

**MqlTradeResult alanları:**

| Alan                          | Tür     | Açıklama                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Dahili dönüş kodu                     |
| `trade_return_code`            | `uint32` | İşlem dönüş kodu                    |
| `deal_ticket`                  | `uint64` | İşlem ticket bilgisi                              |
| `order_ticket`                 | `uint64` | Emir ticket bilgisi                             |
| `deal_volume`                  | `double` | İşlem hacmi                              |
| `deal_price`                   | `double` | İşlem fiyatı                               |
| `current_bid`                  | `double` | Güncel Bid fiyatı                        |
| `current_ask`                  | `double` | Güncel Ask fiyatı                        |
| `broker_comment_to_operation`  | `string` | Aracı kurumun açıklaması                           |
| `terminal_dispatch_request_id` | `uint32` | Terminal Request ID                      |
| `return_code_external`         | `int32`  | Harici dönüş kodu (aracı kurum)            |

---


## 📚 Kılavuz

Satır satır açıklamalar ve örnekler için şu sayfaya bakın:
**[OnTradeTransaction - nasıl çalışır](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` streaming metotları, geçici gRPC hatalarına karşı korumalıdır ve `execute_stream_with_reconnect` aracılığıyla otomatik olarak yeniden bağlanır.
* **Async generator:** Metot bir async generator döndürür; verileri almak için `async for` kullanın.
* **En ayrıntılı:** En kapsamlı işlem hareketi akışıdır; request ve sonuç verilerinin tamamını içerir.
* **Parametre yok:** Tüm işlem hareketlerine otomatik olarak abone olur.
* **Olay tabanlı:** İşlem hareketi gerçekleştiğinde güncellemeler anında gelir.
* **Eksiksiz yaşam döngüsü:** Emirlerin gönderilmesini, değiştirilmesini, gerçekleşmesini ve iptalini takip eder.
* **Başarısız işlemler de dahil:** Başarılı ve başarısız işlem hareketlerine ilişkin olayları alır.
* **Resource kullanımı yüksek:** En ayrıntılı akıştır. Bu düzeyde ayrıntıya ihtiyacınız yoksa `on_trade` kullanın.

---

## 🔗 Kullanım örnekleri

### 1) Temel işlem hareketi izleyicisi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   Tür: {tx.type}")
            print(f"   Sembol: {tx.symbol}")
            print(f"   Emir: #{tx.order_ticket}")
            print(f"   İşlem: #{tx.deal_ticket}")
            print(f"   Pozisyon: #{tx.position_ticket}")
            print(f"   Fiyat: {tx.price}")
            print(f"   İşlem hacmi: {tx.volume}")
            print(f"   Emir state’i: {tx.order_state}")

            # Varsa request’i göster
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     Sembol: {req.symbol}")
                print(f"     İşlem hacmi: {req.volume}")
                print(f"     Fiyat: {req.price}")

            # Varsa sonucu göster
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Sonuç:")
                print(f"     Return code: {res.trade_return_code}")
                print(f"     Açıklama: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nİşlem hareketi izleyicisi durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Eksiksiz işlem hareketi denetim günlüğü

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Zaman damgası,Tür,Sembol,Emir,İşlem,Pozisyon,Fiyat,İşlem hacmi,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Denetim günlüğüne yaz
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Kaydedilen işlem hareketi: "
                      f"Emir #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nDenetim günlüğü durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Emir yaşam döngüsü izleyicisi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Emir state’i değişikliklerini takip et
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Emir #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Tür: {state['type']}, "
                          f"Fiyat: {state['price']}")

    except KeyboardInterrupt:
        print("\nYaşam döngüsü izleyicisi durduruluyor...")
        print(f"\nTakip edilen {len(order_states)} emir")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Başarısız işlem hareketlerini izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Başarısız işlem hareketlerini kontrol et
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # DONE değil
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   Return code: {res.trade_return_code}")
                print(f"   Açıklama: {res.broker_comment_to_operation}")
                print(f"   Sembol: {tx.symbol}")
                print(f"   Emir: #{tx.order_ticket}")
                print(f"   İstenen hacim: {tx.volume}")
                print(f"   Fiyat: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Orijinal request:")
                    print(f"     Action: {req.action}")
                    print(f"     Sembol: {req.symbol}")
                    print(f"     İşlem hacmi: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nİzleyici durduruluyor. Başarısız toplamı: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) İşlem hareketi istatistiklerini toplama

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Başarı veya başarısızlık durumunu kontrol et
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # İstatistikleri yazdır
        print("\n" + "=" * 70)
        print("İŞLEM HAREKETİ İSTATİSTİK RAPORU")
        print("=" * 70)
        print(f"Toplam işlem hareketi:  {stats['total_transactions']:>6,}")
        print(f"Başarılı:          {stats['successful']:>6,}")
        print(f"Başarısız:              {stats['failed']:>6,}")

        print("\nTüre göre:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Tür {tx_type}: {count:>6,}")

        print("\nState’e göre:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nSembole göre:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Beş dakika boyunca istatistikleri topla
asyncio.run(collect_transaction_stats(300))
```

### 6) Gerçek zamanlı işlem günlüğü

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Günlük kaydı oluştur
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Varsa sonuç bilgilerini ekle
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Hesap bakiyesini ekle
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Kaydı göster
            print(f"\n{'=' * 70}")
            print(f"GÜNLÜK KAYDI #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Zaman:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Sembol:     {entry['symbol']}")
            print(f"Tür:       {entry['type']}")
            print(f"Emir:      #{entry['order_ticket']}")
            print(f"İşlem:       #{entry['deal_ticket']}")
            print(f"Pozisyon:   #{entry['position_ticket']}")
            print(f"Fiyat:      {entry['price']}")
            print(f"İşlem hacmi:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Bakiye:    ${entry['balance']:.2f}")
                print(f"Özkaynak:     ${entry['equity']:.2f}")

            # Günlüğü düzenli aralıklarla kaydet
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} kayıt günlüğe yazıldı")

    except KeyboardInterrupt:
        print(f"\n\nGünlük durduruluyor. Toplam kayıt: {len(journal_entries)}")

        # Günlüğü dışa aktar
        with open('trade_journal.txt', 'w') as f:
            f.write("İŞLEM GÜNLÜĞÜ\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Kayıt #{i}\n")
                f.write(f"  Zaman: {entry['timestamp']}\n")
                f.write(f"  Sembol: {entry['symbol']}\n")
                f.write(f"  Emir: #{entry['order_ticket']}\n")
                f.write(f"  Fiyat: {entry['price']}\n")
                f.write("\n")

        print(f"İşlem günlüğü trade_journal.txt dosyasına aktarıldı")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Ayrıca bakınız

* [OnTrade](./on_trade.md) - Daha basit işlem olayı akışı (daha az ayrıntılı)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - İşlem emri gönderme
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Göndermeden önce emri doğrulayın
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Geçmiş emirleri alın
