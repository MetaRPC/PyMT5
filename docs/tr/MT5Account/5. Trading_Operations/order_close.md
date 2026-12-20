# Pozisyonu kapatma veya emri silme

> **Request:** Piyasa pozisyonunu kapatma veya bekleyen emri silme.

**API bilgileri:**

* **Python API:** `MT5Account.order_close(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.TradingHelper`
* **Proto tanımı:** `OrderClose` (`mt5-term-api-trading-helper.proto` dosyasında tanımlıdır)
* **Bu metottaki enum değerleri:** 1 enum, 3 constant (1 çıktı)

### RPC

* **Servis:** `mt5_term_api.TradingHelper`
* **Metot:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Kısaca

* **Nedir?** Piyasa pozisyonlarını kapatır veya bekleyen emirleri siler.
* **Neden gerekli?** Pozisyonlardan çıkmanızı veya bekleyen emirleri iptal etmenizi sağlar.
* **Kısmi kapatma.** Kısmen kapatmak için hacmi pozisyon hacminden küçük ayarlayın; tümünü kapatmak için 0 girin.

---

## 🎯 Amaç

Şunlar için kullanın:

* Piyasa pozisyonlarını tamamen veya kısmen kapatın
* Bekleyen emirleri silin
* Zarardaki pozisyonları hızla kapatın
* Kârdaki pozisyonlarda kârı realize edin
* Gerçekleşmemiş bekleyen emirleri iptal edin


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Market veya bekleyen emri asenkron olarak kapatır.

        Döndürür:
            OrderCloseData: Kapatma sonucu ve dönüş kodları.
        """
```

**Request message:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Kapatılacak emir/pozisyon ticket numarası
  double volume = 2;      // Kapatılacak işlem hacmi (0 = tümünü kapat)
  int32 slippage = 5;     // Nokta cinsinden azami kayma
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Kapatma request’i (alanlar yukarıda)              |
| `deadline`           | `Optional[datetime]`           | İşlem için son süre (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request’i iptal etmek için olay (isteğe bağlı)        |

---

## ⬆️ Çıktı

`OrderCloseData` nesnesini döndürür.

**OrderCloseData alanları:**

| Alan                         | Tür      | Açıklama                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Dönüş kodu (10009 = başarılı)        |
| `returned_string_code`        | `string`  | String dönüş kodu                   |
| `returned_code_description`   | `string`  | Dönüş kodunun açıklaması           |
| `close_mode`                  | `int32`   | Kullanılan kapatma modu                      |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `MRPC_ORDER_CLOSE_MODE`

Kapatma modunu belirtmek için `OrderCloseData` içinde kullanılır.

| Constant adı                      | Değer | Açıklama                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Pozisyonun tamamını kapatma                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Pozisyonu kısmen kapatma               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Bekleyen emri silme                |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum değerlerine erişin
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[OrderClose - Nasıl çalışır](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Dönüş kodu:** Başarıyı doğrulamak için `returned_code == 10009` değerini kontrol edin.
* **Tümünü kapatma:** Pozisyonun tamamını kapatmak için `volume = 0` ayarlayın.
* **Kısmi kapatma:** Kısmi kapatma için `volume` alanına kapatılacak miktarı girin.
* **Slippage:** Fiyat hareketini hesaba katmak için piyasa pozisyonlarında uygun slippage değeri ayarlayın.
* **Bekleyen emirler:** Bekleyen emir silinirken slippage dikkate alınmaz.
* **Ticket numarası:** Bir **pozisyonu** kapatmak için pozisyon ticket’ını (`opened_orders().position_infos`), **bekleyen emri** silmek için emir ticket’ını (`opened_orders().opened_orders`) kullanın. `order_send` tarafından döndürülen `deal` değerini kullanmayın.
  
---

## 🔗 Kullanım örnekleri

### 1) Pozisyonun tamamını kapatma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # 123456 ticket numaralı pozisyonu kapatın
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = tüm pozisyonu kapat
            slippage=20  # Nokta cinsinden azami kayma: 20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pozisyon kapatıldı!")
            print(f"  Mod: {result.close_mode}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Açıklama: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Tüm açık pozisyonları kapatma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Tüm açık pozisyonları alın
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Her pozisyonu kapatın
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Tüm pozisyonları kapat
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Pozisyon #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Pozisyon #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Kapatılan: {closed_count}, Başarısız: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Pozisyonu kısmen kapatma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # 0.10 lotluk pozisyonun yarısını kapatın
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 lotu kapat
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Kısmi kapatma gerçekleştirildi!")
            print(f"  Kapatılan hacim: 0.05 lot")
            print(f"  Kalan: 0.05 lot")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Bekleyen emri silme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Bekleyen emri sil
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Bekleyen emirlerde kayma kullanılmaz
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Bekleyen emir silindi!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Sembole göre pozisyonları kapatma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Tüm açık pozisyonları alın
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Belirli bir sembole ait pozisyonları kapat
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} pozisyon #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Kapatılan: {len(closed)}, Başarısız: {len(failed)}")

    finally:
        await account.channel.close()

# Tüm EURUSD pozisyonlarını kapat
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Yeniden deneme ve error-handling ile kapatma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Kapatma request’ini (yeniden) göndermeden önce pozisyonun hâlâ açık olduğunu doğrula
            # (Böylece pozisyonun önceden kapanmış veya ticket’ın geçersiz olması engellenir.)
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Pozisyon #{ticket} artık açık değil; kapatılacak bir şey yok.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Yeniden denemelerde daha yüksek kaymaya izin ver
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Pozisyon {attempt}. denemede kapatıldı!")
                    return True
                else:
                    print(f"[FAILED] Kod: {result.returned_code}")
                    print(f"  Açıklama: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Yeniden denemeye kalan süre: 1 saniye...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Pozisyon {max_retries} denemeden sonra kapatılamadı")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Ayrıca bakınız

* [OrderSend](./order_send.md) - pozisyon açma
* [OrderModify](./order_modify.md) - Pozisyonları/emirleri değiştir
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - açık pozisyonları alma
