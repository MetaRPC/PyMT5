# Olası kâr/zararı hesaplama

> **Request:** Planlanan işlem için olası kâr veya zararı hesaplama.

**API bilgileri:**

* **Python API:** `MT5Account.order_calc_profit(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.TradeFunctions`
* **Proto tanımı:** `OrderCalcProfit` (`mt5-term-api-trade-functions.proto` dosyasında tanımlıdır)
* **Bu metottaki enum değerleri:** 1 enum, 9 constant (1 girdi)

### RPC

* **Servis:** `mt5_term_api.TradeFunctions`
* **Metot:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Kısaca

* **Nedir?** İşlemi gerçekleştirmeden emir için olası kâr/zararı hesaplar.
* **Neden gerekli?** İşlemleri planlamanızı, risk/getiri oranını ve pozisyon büyüklüğünü hesaplamanızı sağlar.
* **Hesap para birimi.** Kâr/zararı hesabınızın para biriminde (USD, EUR vb.) döndürür.

---

## 🎯 Amaç

Şunlar için kullanın:

* İşlem açmadan önce kâr/zararı hesaplayın
* Risk/getiri oranını belirleyin
* Çıkış stratejilerini planlayın
* Sembollerin kârlılığını karşılaştırın
* Farklı lot büyüklükleri için pip değerini hesaplayın
* Portföy kâr/zarar tahminleri yapın

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[OrderCalcProfit - Nasıl çalışır](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Planlanan bir işlem için olası kâr/zararı hesaplar.

        Döndürür:
            OrderCalcProfitData: Hesap para birimindeki olası kâr/zarar.
        """
```

**Request message:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Emir türü
  string symbol = 2;                  // Sembol adı
  double volume = 3;                  // Lot cinsinden işlem hacmi
  double open_price = 4;              // Giriş fiyatı
  double close_price = 5;             // Çıkış fiyatı
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Kâr hesaplama request’i                    |
| `deadline`           | `Optional[datetime]`           | İşlem için son süre (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request’i iptal etmek için olay (isteğe bağlı)        |

**OrderCalcProfitRequest alanları:**

| Alan         | Tür                 | Açıklama                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Emir türü (enum)                    |
| `symbol`      | `string`             | Sembol adı (ör. "EURUSD")         |
| `volume`      | `double`             | İşlem hacmi (lot)                 |
| `open_price`  | `double`             | Giriş fiyatı                          |
| `close_price` | `double`             | Çıkış fiyatı                           |

---

## ⬆️ Çıktı

`OrderCalcProfitData` nesnesini döndürür.

**OrderCalcProfitData alanları:**

| Alan    | Tür     | Açıklama                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Hesap para biriminde kâr/zarar (negatif değer zarar anlamına gelir) |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `ENUM_ORDER_TYPE_TF`

Emir türünü belirtmek için `OrderCalcProfitRequest` içinde kullanılır.

| Constant adı            | Değer | Açıklama                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Piyasa BUY emri                     |
| `ORDER_TYPE_TF_SELL`        | 1     | Piyasa SELL emri                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | BUY LIMIT bekleyen emri              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | SELL LIMIT bekleyen emri             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | BUY STOP bekleyen emri               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | SELL STOP bekleyen emri              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | BUY STOP LIMIT bekleyen emri         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT bekleyen emri        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum değerlerine erişin
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Dönüş kodu:** Başarı için `returned_code == 0` değerini kontrol edin (doğrulama metotları 10009 yerine 0 kullanır).
* **Pozitif/negatif sonuç:** Pozitif kâr kazanç, negatif kâr zarar anlamına gelir.
* **Hesap para birimi:** Sonuç her zaman hesap para birimindedir (USD, EUR vb.).
* **Spread hesaba katılmaz:** Bu metot teorik kârı hesaplar; gerçek kâr spread ve komisyonlar nedeniyle farklı olabilir.
* **Planlama amacıyla kullanın:** İşleme girmeden önce risk/getiri oranını hesaplamak için uygundur.
* **Pip değeri:** Lot büyüklüğünüzde 1 pip’in parasal değerini hesaplamak için bu metodu kullanın.

---

## 🔗 Kullanım örnekleri

### 1) BUY işleminin kârını hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # 0.10 lot EURUSD BUY işleminin kârını hesaplayın
        # Giriş: 1.10000, Çıkış: 1.10100 (10 pip kâr)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Giriş: 1.10000")
        print(f"  Çıkış: 1.10100")
        print(f"  Hacim: 0.10 lot")
        print(f"  Kâr: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) SELL işleminin zararını hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # 0.01 lot EURUSD SELL işleminin zararını hesaplayın
        # Giriş: 1.10000, Çıkış: 1.10050 (5 pip zarar)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Fiyat aleyhimize hareket etti
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Giriş: 1.10000")
        print(f"  Çıkış: 1.10050")
        print(f"  Hacim: 0.01 lot")
        print(f"  Zarar: ${result.profit:.2f}")  # Negatif değer döner

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Risk/getiri oranını hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # SL seviyesine ulaşılması durumundaki olası zararı hesaplayın
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # TP seviyesine ulaşılması durumundaki olası kârı hesaplayın
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Hesaplanan risk 0; risk/getiri oranı hesaplanamaz.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Giriş: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Getiri: ${reward:.2f})")
        print(f"  Risk/getiri oranı: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Pip değerini hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # 0.10 lot EURUSD için 1 pip değerini hesaplayın
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip movement
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Sembol: EURUSD")
        print(f"  Hacim: 0.10 lot")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Sembollerin kârlılığını karşılaştırın

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("Aynı pip hareketi (10 pip), aynı lot miktarı (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Riske göre pozisyon büyüklüğünü belirleme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Azami risk $100
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Uygun büyüklüğü bulmak için farklı lot miktarlarını deneyin
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Hacim: {volume} lot -> Risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Minimum hacim bile azami risk tutarını aşıyor: ${max_risk} azami risk")
        else:
            print(f"\n[RECOMMENDATION] Maksimum risk için {recommended_size} lot kullanın: ${max_risk} risk")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Ayrıca bakınız

* [OrderCalcMargin](./order_calc_margin.md) - gereken teminatı hesaplama
* [OrderCheck](./order_check.md) - emri göndermeden önce doğrulama
* [OrderSend](./order_send.md) - piyasa veya bekleyen emir gönderme
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - güncel fiyatları alma
