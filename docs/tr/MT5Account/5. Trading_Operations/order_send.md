# Piyasa veya bekleyen emir gönderme

> **Request:** Piyasa veya bekleyen emri işlem sunucusuna gönderme.

**API bilgileri:**

* **Python API:** `MT5Account.order_send(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.TradingHelper`
* **Proto tanımı:** `OrderSend` (`mt5-term-api-trading-helper.proto` dosyasında tanımlıdır)
* **Bu metottaki enum değerleri:** 2 enum, 13 constant (2 girdi)

### RPC

* **Servis:** `mt5_term_api.TradingHelper`
* **Metot:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Kısaca

* **Nedir?** Piyasa veya bekleyen emirleri MT5 işlem sunucusuna gönderir.
* **Neden gerekli?** Pozisyon açmak ve bekleyen emir göndermek için kullanılan temel metottur.
* **Başarı kodu.** 10009 dönüş kodu işlemin başarılı olduğunu belirtir.

---

## 🎯 Amaç

Şunlar için kullanın:

* Piyasa pozisyonları açın (BUY veya SELL)
* Bekleyen emirler gönderin (LIMIT, STOP, STOP_LIMIT)
* Stop Loss ve Take Profit seviyelerini ayarlayın
* Emrin geçerlilik süresini belirtin
* Emir yorumları ve magic number değerleri ekleyin

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[OrderSend - Nasıl çalışır](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Market veya bekleyen emri işlem sunucusuna asenkron olarak gönderir.

        Döndürür:
            OrderSendData: Gerçekleşme ve emir onay verilerini içeren Response.
        """
```

**Request message:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // İşlem sembolü
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Emir türü (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Lot cinsinden emir hacmi
  double price = 4;                              // Emir fiyatı (bekleyen emirler için)
  uint64 slippage = 5;                           // Nokta cinsinden azami kayma
  double stop_loss = 6;                          // Stop Loss fiyatı (isteğe bağlı)
  double take_profit = 7;                        // Take Profit fiyatı (isteğe bağlı)
  string comment = 8;                            // Emir açıklaması
  uint64 expert_id = 9;                          // Expert Advisor kimliği (magic number)
  double stop_limit_price = 10;                  // Stop limit fiyatı (STOP_LIMIT emirleri için)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Vade türü (GTC, DAY vb.)
  google.protobuf.Timestamp expiration_time = 12;       // Sona erme zamanı
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Emir request’i (alanlar yukarıda)              |
| `deadline`           | `Optional[datetime]`           | İşlem için son süre (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request’i iptal etmek için olay (isteğe bağlı)        |

---

## ⬆️ Çıktı

`OrderSendData` nesnesini döndürür.

**OrderSendData alanları:**

| Alan                         | Tür      | Açıklama                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Dönüş kodu (10009 = başarılı)        |
| `deal`                        | `uint32`  | Deal ticket numarası (piyasa emirlerinde)      |
| `order`                       | `uint32`  | Bekleyen emirlerde emir ticket numarası    |
| `volume`                      | `double`  | Gerçekleşen hacim                      |
| `price`                       | `double`  | Gerçekleşme fiyatı                      |
| `bid`                         | `double`  | Güncel Bid fiyatı                    |
| `ask`                         | `double`  | Güncel Ask fiyatı                    |
| `comment`                     | `string`  | Aracı kurumun yorumu                       |
| `request_id`                  | `uint32`  | Request ID                           |
| `ret_code_external`           | `uint64`  | Harici dönüş kodu                 |
| `returned_string_code`        | `string`  | String dönüş kodu                   |
| `returned_code_description`   | `string`  | Dönüş kodunun açıklaması           |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `TMT5_ENUM_ORDER_TYPE`

Emir türünü belirtmek için `OrderSendRequest` içinde kullanılır.

| Constant adı                     | Değer | Açıklama                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Piyasa BUY emri                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Piyasa SELL emri                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | BUY LIMIT bekleyen emri              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | SELL LIMIT bekleyen emri             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | BUY STOP bekleyen emri               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | SELL STOP bekleyen emri              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | BUY STOP LIMIT bekleyen emri         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | SELL STOP LIMIT bekleyen emri        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum değerlerine erişin
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Emrin geçerlilik süresini belirtmek için `OrderSendRequest` içinde kullanılır.

| Constant adı                   | Değer | Açıklama                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | İptal edilene kadar geçerliled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Geçerli işlem gününün sonuna kadar geçerli        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Belirtilen tarihe kadar geçerli             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Belirtilen günün sonuna kadar geçerli              |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum değerlerine erişin
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Dönüş kodu:** Başarıyı doğrulamak için `returned_code == 10009` değerini kontrol edin.
* **Piyasa ve bekleyen emirler:** Piyasa emirlerinde operation için 0 (BUY) veya 1 (SELL), bekleyen emirlerde diğer kodları kullanın.
* **Slippage:** Fiyat hareketini hesaba katmak için piyasa emirlerinde uygun bir slippage değeri belirleyin.
* **Hacim:** Hacim lot cinsinden belirtilir (ör. 0.01 = 1 mikro lot).
* **SL/TP:** Emir gönderilirken ayarlanabilir veya daha sonra değiştirilebilir.
* **Magic number:** EA’nızın gönderdiği emirleri tanımlamak için `expert_id` kullanın.
* **Sonuç (deal/order):** `order_send`, `deal` (deal ID) ve `order` (bekleyen emir ticket’ı) döndürür. Oluşan **pozisyonu** değiştirmek veya kapatmak için `deal` değerini pozisyon ticket’ı olarak kullanmayın; ticket’ı `opened_orders().position_infos` içinden alın.
* **Doğrulama:** Emri göndermeden önce doğrulamak için `order_check` kullanın.

---

## 🔗 Kullanım örnekleri

### 1) Piyasa BUY emri gönderme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Piyasa BUY emri request’ini oluşturun
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (1 mikro lot)
            price=0,      # Piyasa emirlerinde 0 kullanılır
            slippage=20,  # Nokta cinsinden azami kayma: 20
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # Emri gönderin
        result = await account.order_send(request)

        # Sonucu kontrol edin
        if result.returned_code == 10009:
            print(f"[SUCCESS] Emir gerçekleştirildi!")
            print(f"  İşlem: #{result.deal}")
            print(f"  Hacim: {result.volume}")
            print(f"  Fiyat: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Açıklama: {result.returned_code_description}")
            print(f"  Yorum: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP içeren piyasa emri gönderme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Önce güncel fiyatı alın
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP seviyelerini hesapla (50 pip)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips below
        tp_price = current_ask + (50 * pip_size)  # 50 pips above

        # SL/TP değerleriyle BUY emri oluştur
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] SL/TP içeren emir gerçekleştirildi!")
            print(f"  Giriş: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Bekleyen BUY LIMIT emri gönderme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Güncel fiyatı alın
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Güncel fiyatın 20 pip altına BUY LIMIT emri yerleştir
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT emri oluştur
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Bekleyen emirlerde kullanılmaz
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT emri gönderildi!")
            print(f"  Emir: #{result.order}")
            print(f"  Fiyat: {limit_price:.5f}")
            print(f"  Güncel: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Vade sonu olan BUY STOP emri gönderme

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Güncel fiyatı alın
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Güncel fiyatın 20 pip üzerine BUY STOP emri yerleştir
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Emir sona erme zamanını şu andan bir saat sonrasına ayarla
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP emri oluştur
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP emri gönderildi!")
            print(f"  Emir: #{result.order}")
            print(f"  Fiyat: {stop_price:.5f}")
            print(f"  Expires: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) error-handling ile birden fazla emir gönderme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: İşlem #{result.deal}, fiyat {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Başarılı: {successful}, Başarısız: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Yeniden deneme mantığıyla emir gönderme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # seconds

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Emir {attempt}. denemede gerçekleştirildi!")
                print(f"  İşlem: #{result.deal}")
                print(f"  Fiyat: {result.price}")
                break
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"  Açıklama: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Yeniden denemeye kalan süre: {retry_delay} saniye...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Maksimum deneme sayısına ulaşıldı. İşlemden vazgeçiliyor.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Ayrıca bakınız

* [OrderCheck](./order_check.md) - emri göndermeden önce doğrulama
* [OrderModify](./order_modify.md) - mevcut emirleri değiştirme
* [OrderClose](./order_close.md) - Pozisyonları kapatma
* [OrderCalcMargin](./order_calc_margin.md) - gereken teminatı hesaplama
* [OrderCalcProfit](./order_calc_profit.md) - Olası kâr/zararı hesaplama
