# Emri veya pozisyonu değiştirme

> **Request:** Emrin veya pozisyonun Stop Loss, Take Profit, fiyat ya da vade sonu bilgisini değiştirme.

**API bilgileri:**

* **Python API:** `MT5Account.order_modify(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.TradingHelper`
* **Proto tanımı:** `OrderModify` (`mt5-term-api-trading-helper.proto` dosyasında tanımlıdır)
* **Bu metottaki enum değerleri:** 1 enum, 4 constant (1 girdi)

### RPC

* **Servis:** `mt5_term_api.TradingHelper`
* **Metot:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Kısaca

* **Nedir?** Mevcut emir veya pozisyonların SL/TP değerlerini, fiyatını ya da vade sonunu değiştirir.
* **Neden gerekli?** Risk yönetimi seviyelerini veya bekleyen emir parametrelerini ayarlamanızı sağlar.
* **Sıfır olarak ayarlama.** SL veya TP’yi kaldırmak için 0 kullanın.

---

## 🎯 Amaç

Şunlar için kullanın:

* Stop Loss seviyeleri ekleyin veya değiştirin
* Take Profit seviyeleri ekleyin veya değiştirin
* Bekleyen emirlerin fiyatlarını değiştirin
* Emirlerin geçerlilik sürelerini güncelleyin
* İz süren Stop Loss seviyelerini ayarlama
* SL/TP seviyelerini kaldırın (0 olarak ayarlayın)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Mevcut bir emri veya pozisyonu asenkron olarak değiştirir.

        Döndürür:
            OrderModifyData: Güncellenmiş emir/gerçekleşme bilgilerini içeren Response.
        """
```

**Request message:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Değiştirilecek emir/pozisyon ticket numarası
  double stop_loss = 2;                          // Yeni Stop Loss fiyatı (0 = kaldır)
  double take_profit = 3;                        // Yeni Take Profit fiyatı (0 = kaldır)
  double price = 4;                              // Yeni fiyat (bekleyen emirler için)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // Yeni vade türü
  google.protobuf.Timestamp expiration_time = 6;       // Yeni vade zamanı
  double stop_limit = 8;                         // Yeni stop limit fiyatı
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Değişiklik request’i (alanlar yukarıda)       |
| `deadline`           | `Optional[datetime]`           | İşlem için son süre (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request’i iptal etmek için olay (isteğe bağlı)        |

---

## ⬆️ Çıktı

`OrderModifyData` nesnesini döndürür.

**OrderModifyData alanları:**

| Alan                         | Tür      | Açıklama                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Dönüş kodu (10009 = başarılı)        |
| `returned_string_code`        | `string`  | String dönüş kodu                   |
| `returned_code_description`   | `string`  | Dönüş kodunun açıklaması           |
| `deal`                        | `uint64`  | Deal ticket numarası (gerçekleştiyse)            |
| `order`                       | `uint64`  | Emir ticket numarası                         |
| `volume`                      | `double`  | İşlem hacmi                               |
| `price`                       | `double`  | Gerçekleşme fiyatı                      |
| `bid`                         | `double`  | Güncel bid fiyatı                    |
| `ask`                         | `double`  | Güncel ask fiyatı                    |
| `comment`                     | `string`  | Aracı kurumun yorumu                       |
| `request_id`                  | `uint64`  | Request ID                           |
| `ret_code_external`           | `uint32`  | Harici dönüş kodu                 |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderModifyRequest` içinde emir son kullanma türünü belirtmek için kullanılır.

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


## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[OrderModify - Nasıl çalışır](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Kaldırmak için sıfır:** Stop Loss veya Take Profit seviyesini kaldırmak için `stop_loss=0` ya da `take_profit=0` ayarlayın.
* **Bir seviyeyi koruma:** 0 ilgili seviyeyi kaldırır. Diğerini koruyarak yalnızca birini değiştirmek için korumak istediğiniz seviyenin güncel değerini yeniden gönderin (`opened_orders().position_infos` içinden okuyun).
* **Ticket bilgileri:** Pozisyon için pozisyon ticket’ını, bekleyen emir için emir ticket’ını kullanın. `order_send` tarafından döndürülen `deal` tek başına pozisyon ticket’ı değildir.
* **Bekleyen emirler:** Bekleyen emirlerin fiyatı ve geçerlilik süresi değiştirilebilir.
* **Piyasa pozisyonları:** Piyasa pozisyonlarında yalnızca SL/TP değiştirilebilir.
* **Asgari mesafe:** Aracı kurum, SL/TP seviyeleri için güncel fiyata göre asgari mesafe uygular.
* **Freeze level:** Aracı kurum ayarına göre piyasa fiyatına çok yakın emirler değiştirilemez.

---

## 🔗 Kullanım örnekleri

### 1) Pozisyona Stop Loss ekleme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # SL değerini güncel fiyatın 50 pip altına ayarlayın
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # SL eklemek için pozisyonu değiştirin
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0, TP değerini kaldırır (korumak için mevcut değerini girin)
            price=0         # Piyasa pozisyonlarında kullanılmaz
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss şu fiyata eklendi: {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL ve TP değerlerini birlikte değiştirme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP değiştirildi!")
        print(f"  Yeni SL: {new_sl:.5f}")
        print(f"  Yeni TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss’u kaldırma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Stop Loss’u kaldırmak için SL değerini 0 yap
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL değerini kaldır
            take_profit=0,   # 0, TP değerini kaldırır (korumak için mevcut değerini girin)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss kaldırıldı!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Bekleyen emrin fiyatını değiştirme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Yeni BUY LIMIT fiyatı (güncel fiyatın 15 pip altı)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Bekleyen emir ticket numarası
            stop_loss=0,
            take_profit=0,
            price=new_price  # Yeni giriş fiyatı
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Bekleyen emrin fiyatı şu değere güncellendi: {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Trailing stop uygulaması

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Güncel fiyatı alın
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Yeni SL değerini hesaplayın
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Yalnızca yeni SL daha yüksekse güncelle (BUY için)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL şu değere güncellendi: {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Her saniye kontrol et

    except KeyboardInterrupt:
        print("\nTrailing stop durduruldu")

    finally:
        await account.channel.close()

# Fiyatı 30 pip geriden takip eden trailing stop
asyncio.run(trailing_stop(123456, 30))
```

### 6) Başabaş stop loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Pozisyon ayrıntılarını al
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Pozisyon #{ticket} bulunamadı")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Pip cinsinden kâr, pozisyonun yönüne bağlıdır
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL’yi başabaş seviyesine taşı
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # SL değerini giriş fiyatına ayarla
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL giriş fiyatına taşındı {entry_price:.5f}")
            print(f"  Güncel kâr: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Kâr {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Kâr 20 pip’e ulaştığında stop seviyesini başa baş noktasına taşı
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Ayrıca bakınız

* [OrderSend](./order_send.md) - pozisyon açma
* [OrderClose](./order_close.md) - Pozisyonları kapatma
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pozisyon ayrıntılarını alın
