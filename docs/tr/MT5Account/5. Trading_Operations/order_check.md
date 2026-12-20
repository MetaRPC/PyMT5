# Emrin geçerliliğini kontrol etme

> **Request:** Bir işlem request’inin mevcut piyasa koşullarında gerçekleştirilip gerçekleştirilemeyeceğini doğrulama.

**API bilgileri:**

* **Python API:** `MT5Account.order_check(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.TradeFunctions`
* **Proto tanımı:** `OrderCheck` (`mt5-term-api-trade-functions.proto` dosyasında tanımlıdır)
* **Bu metottaki enum değerleri:** 4 enum, 23 constant (4 girdi)

### RPC

* **Servis:** `mt5_term_api.TradeFunctions`
* **Metot:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Kısaca

* **Nedir?** İşlem request’lerini göndermeden önce doğrular.
* **Neden gerekli?** Hesabınızda yeterli teminat olup olmadığını ve emir parametrelerinin geçerliliğini kontrol eder.
* **Göndermeden önce kontrol edin.** Emirlerin reddedilmesini önlemek için göndermeden önce doğrulayın.

---

## 🎯 Amaç

Şunlar için kullanın:

* Pozisyon açmadan önce yeterli teminat bulunduğunu doğrulayın
* Emir parametrelerini doğrulayın (fiyat, hacim, SL/TP)
* Aracı kurum kısıtlamalarını kontrol edin
* Teminat gereksinimlerini hesaplayın
* Bakiye ve equity değişimlerini tahmin edin
* Emirlerin reddedilmesini önleyin


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Bir trade request’in başarıyla gerçekleştirilip gerçekleştirilemeyeceğini kontrol eder.

        Döndürür:
            OrderCheckData: Trade request kontrolünün sonucu.
        """
```

**Request message:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Doğrulanacak işlem request’i
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // İşlem türü
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor kimliği
  uint64 order = 3;                            // Emir ticket numarası
  string symbol = 4;                           // Sembol adı
  double volume = 5;                           // Lot cinsinden işlem hacmi
  double price = 6;                            // Fiyat
  double stop_limit = 7;                       // Stop limit fiyatı
  double stop_loss = 8;                        // Stop Loss fiyatı
  double take_profit = 9;                      // Take Profit fiyatı
  uint64 deviation = 10;                       // Fiyattan izin verilen azami sapma
  ENUM_ORDER_TYPE_TF order_type = 11;          // Emir türü
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Gerçekleştirme yöntemi
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Emrin geçerlilik süresi
  google.protobuf.Timestamp expiration = 14;   // Sona erme zamanı
  string comment = 15;                         // Açıklama
  uint64 position = 16;                        // Pozisyon ticket numarası
  uint64 position_by = 17;                     // Karşıt pozisyonun ticket numarası
  google.protobuf.Timestamp expiration_utc = 18;  // Sona erme zamanı (UTC)
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Doğrulanacak işlem request’i                     |
| `deadline`           | `Optional[datetime]`           | İşlem için son süre (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request’i iptal etmek için olay (isteğe bağlı)        |

---

## ⬆️ Çıktı

Doğrulama sonuçlarını içeren `OrderCheckData` nesnesini döndürür.

**OrderCheckData alanları:**

| Alan                    | Tür                          | Açıklama                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Doğrulama sonucu yapısı          |

**MrpcMqlTradeCheckResult alanları:**

| Alan                | Tür      | Açıklama                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Dönüş kodu (0 = başarılı)            |
| `balance_after_deal` | `double`  | Emir gerçekleştiğindeki bakiye        |
| `equity_after_deal`  | `double`  | Emir gerçekleştiğindeki equity         |
| `profit`             | `double`  | Tahmini kâr/zarar                |
| `margin`             | `double`  | Gereken teminat                      |
| `free_margin`        | `double`  | Emirden sonra kalan kullanılabilir teminat              |
| `margin_level`       | `double`  | Teminat seviyesi yüzdesi              |
| `comment`            | `string`  | Yorum veya error açıklaması         |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

İşlem türünü belirtmek için `MrpcMqlTradeRequest` içinde kullanılır.

| Constant adı           | Değer | Açıklama                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Piyasa emri gönderme                   |
| `TRADE_ACTION_PENDING`  | 1     | Bekleyen emir gönderme                  |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP değerlerini değiştirme                         |
| `TRADE_ACTION_MODIFY`   | 3     | Emri değiştirme                         |
| `TRADE_ACTION_REMOVE`   | 4     | Emri silme                         |
| `TRADE_ACTION_CLOSE_BY` | 5     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum değerlerine erişin
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Emir türünü belirtmek için `MrpcMqlTradeRequest` içinde kullanılır.

| Constant adı                  | Değer | Açıklama                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Piyasa BUY emri                     |
| `ORDER_TYPE_TF_SELL`           | 1     | Piyasa SELL emri                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | BUY LIMIT bekleyen emri              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | SELL LIMIT bekleyen emri             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | BUY STOP bekleyen emri               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | SELL STOP bekleyen emri              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | BUY STOP LIMIT bekleyen emri         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | SELL STOP LIMIT bekleyen emri        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum değerlerine erişin
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Emir doldurma modunu belirtmek için `MrpcMqlTradeRequest` içinde kullanılır.

| Constant adı           | Değer | Açıklama                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Tamamını gerçekleştir veya iptal et                         |
| `ORDER_FILLING_IOC`     | 1     | Hemen gerçekleştir veya iptal et                  |
| `ORDER_FILLING_RETURN`  | 2     | Mevcut hacmi gerçekleştir, kalanını sistemde bırak                         |
| `ORDER_FILLING_BOC`     | 3     | Deftere ekle veya iptal et                       |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum değerlerine erişin
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Emrin geçerlilik süresini belirtmek için `MrpcMqlTradeRequest` içinde kullanılır.

| Constant adı              | Değer | Açıklama                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | İptal edilene kadar geçerliled                  |
| `ORDER_TIME_DAY`           | 1     | Geçerli işlem gününün sonuna kadar geçerli        |
| `ORDER_TIME_SPECIFIED`     | 2     | Belirtilen tarih ve saate kadar geçerli             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Belirtilen günün sonuna kadar geçerli              |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum değerlerine erişin
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[OrderCheck - Nasıl çalışır](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Emir göndermez:** Bu metot emri gerçekleştirmez, yalnızca doğrular.
* **İç içe yapı:** Request, `MrpcMqlTradeRequest` içeren `OrderCheckRequest` yapısını kullanır.
* **Teminat kontrolü:** Gereken teminatı ve emirden sonra kalan kullanılabilir teminatı döndürür.
* **Dönüş kodu:** `returned_code` alanını kontrol edin (0 = başarılı).
* **En iyi uygulama:** Özellikle yüksek hacimli emirleri göndermeden önce mutlaka doğrulayın.
* **Gerçekleşme garantisi değildir:** Kontrolün başarılı olması emrin gerçekleşeceği anlamına gelmez; `order_send` çağrısından önce piyasa koşulları (fiyat, spread, teminat) değişebilir.

---

## 🔗 Kullanım örnekleri

### 1) Temel emir doğrulama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Emir kontrol request’ini oluşturun
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Emri kontrol et"

        # Emrin geçerliliğini kontrol edin
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = geçerli
            print(f"[VALID] Emir gerçekleştirilebilir!")
            print(f"  Gereken teminat: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  İşlem sonrası kullanılabilir teminat: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  İşlem sonrası bakiye: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Emir gerçekleştirilemiyor!")
            print(f"  Kod: {result.mql_trade_check_result.returned_code}")
            print(f"  Yorum: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Önce kontrol et, sonra gönder kalıbı

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Emir kontrol request’ini oluşturun
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Kontrol edilen emir"

        # Önce emri kontrol edin
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Emir geçerli")
            print(f"  Teminat: ${check_result.mql_trade_check_result.margin:.2f}")

            # Şimdi emri piyasa emri olarak gönderin.
            # OrderSendRequest iç içe mql_trade_request içermez; trading_helper içinde tanımlıdır.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Kontrol edilen emir",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Emir gerçekleştirildi!")
                print(f"  İşlem: #{send_result.deal}")
                print(f"  Fiyat: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Emir gönderilemiyor")
            print(f"  Neden: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Birden fazla hacmi kontrol et

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("EURUSD BUY için hacimler kontrol ediliyor:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lot - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lot - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) En yüksek hacmi bulma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # En yüksek hacmi ikili aramayla bulun
        current = 0.01

        while current <= 10.0:  # En fazla 10 lota kadar kontrol et
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] En yüksek hacim: {max_volume:.2f} lot")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Teminat kullanım hesaplayıcısı

> **Not:** Gerekli teminat, işlemin azami zararı değildir. Bu değer riski değil, **teminat kullanımını** gösterir. Gerçek riski (SL seviyesine kadar oluşabilecek zararı) hesaplamak için `order_calc_profit` kullanın.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Güncel bakiyeyi alın
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Emri kontrol edin
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Hacim: {volume:.2f} lot")
            print(f"  Güncel bakiye: ${current_balance:,.2f}")
            print(f"  Gereken teminat: ${margin_required:,.2f}")
            print(f"  Teminat kullanımı: {margin_use_percent:.2f}% bakiyenin")
            print(f"  İşlem sonrası kullanılabilir teminat: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Otomatik işlem öncesinde emri doğrulama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Emri göndermeden önce doğrulayın"""

        # Emri kontrol edin
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Serbest teminat eşiğini kontrol et (ör. en az %30)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Emri gönder. OrderSendRequest düz yapılıdır (mql_trade_request içermez) ve
        # trading_helper içinde bulunur; doğrulanmış alanları aktar (TF ve TMT5 emir
        # Bu türler aynı sayısal değerlere sahiptir; bu nedenle order_type değerini operation alanına güvenle aktarabilirsiniz.)
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # İşlem request’ini oluşturun
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] İşlem: #{result['deal']}, Fiyat: {result['price']}")
        else:
            print(f"[FAILED] Aşama: {result['stage']}, error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Ayrıca bakınız

* [OrderSend](./order_send.md) - Doğrulamanın ardından emir gönderme
* [OrderCalcMargin](./order_calc_margin.md) - Yalnızca teminatı hesaplayın
* [OrderCalcProfit](./order_calc_profit.md) - Olası kâr/zararı hesaplama
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hesap bakiyesi ve teminatını alın
