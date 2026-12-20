# Gerekli teminatı hesaplama

> **Request:** Planlanan işlem için gereken teminatı hesaplama.

**API bilgileri:**

* **Python API:** `MT5Account.order_calc_margin(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.TradeFunctions`
* **Proto tanımı:** `OrderCalcMargin` (`mt5-term-api-trade-functions.proto` dosyasında tanımlıdır)
* **Bu metottaki enum değerleri:** 1 enum, 9 constant (1 girdi)

### RPC

* **Servis:** `mt5_term_api.TradeFunctions`
* **Metot:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Kısaca

* **Nedir?** İşlemi gerçekleştirmeden emir için gereken teminatı hesaplar.
* **Neden gerekli?** Pozisyon büyüklüğünü ve risk yönetimini planlamanıza yardımcı olur.
* **Hesap para birimi.** Teminatı hesabınızın para biriminde (USD, EUR vb.) döndürür.

---

## 🎯 Amaç

Şunlar için kullanın:

* İşlem yapmadan önce teminat gereksinimlerini hesaplayın
* Mevcut teminatla açılabilecek en büyük pozisyon büyüklüğünü belirleyin
* Birden fazla pozisyonu planlayın
* Risk yönetimi hesaplamaları yapın
* Portföy teminatını analiz edin
* Sembollerin teminat gereksinimlerini karşılaştırın

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[OrderCalcMargin - Nasıl çalışır](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Planlanan bir işlem için gereken teminatı hesaplar.

        Döndürür:
            OrderCalcMarginData: Hesap para biriminde gereken teminat.
        """
```

**Request message:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Sembol adı
  ENUM_ORDER_TYPE_TF order_type = 2;  // Emir türü
  double volume = 3;            // Lot cinsinden işlem hacmi
  double open_price = 4;        // Emir açılış fiyatı
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Teminat hesaplama request’i                    |
| `deadline`           | `Optional[datetime]`           | İşlem için son süre (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request’i iptal etmek için olay (isteğe bağlı)        |

**OrderCalcMarginRequest alanları:**

| Alan        | Tür                    | Açıklama                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Sembol adı (ör. "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Emir türü (enum)                    |
| `volume`     | `double`                | İşlem hacmi (lot)                 |
| `open_price` | `double`                | Emrin açılış fiyatı                     |

---

## ⬆️ Çıktı

Teminat hesaplama sonucunu içeren `OrderCalcMarginData` nesnesini döndürür.

**OrderCalcMarginData alanları:**

| Alan    | Tür     | Açıklama                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Hesap para biriminde gereken teminat  |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `ENUM_ORDER_TYPE_TF`

Teminat hesaplamasında emir türünü belirtmek için `OrderCalcMarginRequest` içinde kullanılır.

| Constant adı                 | Değer | Açıklama                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Piyasa BUY emri                     |
| `ORDER_TYPE_TF_SELL`          | 1     | Piyasa SELL emri                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | BUY LIMIT bekleyen emri              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | SELL LIMIT bekleyen emri             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | BUY STOP bekleyen emri               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | SELL STOP bekleyen emri              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | BUY STOP LIMIT bekleyen emri         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | SELL STOP LIMIT bekleyen emri        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum değerlerine erişin
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Emir göndermez:** Bu metot yalnızca teminatı hesaplar; emir gerçekleştirmez.
* **Aynı request yapısı:** `order_send` ile aynı request yapısını kullanır.
* **Kaldıraç etkisi:** Sonuç, sembolün kaldıraç oranına ve hesap ayarlarına bağlıdır.
* **Anlık hesaplama:** Hesaplamada güncel piyasa fiyatları kullanılır.
* **`order_check` metodundan farkı:** Bu metot yalnızca teminatı döndürür; `order_check` emrin tamamını doğrular.

---

## 🔗 Kullanım örnekleri

### 1) Tek bir işlem için teminat hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # 0.10 lot EURUSD için teminatı hesaplayın
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Teminat hesabı:")
        print(f"  Sembol: EURUSD")
        print(f"  Hacim: 0.10 lot")
        print(f"  Gereken teminat: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Sembollerin teminat gereksinimlerini karşılaştırma

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"{volume} lot için teminat gereksinimi:\n")
        print(f"{'Sembol':<10} {'Teminat':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Gereken teminat, gerçek fiyata ve sembol özelliklerine bağlıdır:
            # Sabit fiyat yerine güncel kotasyonu kullanın.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) En büyük pozisyon büyüklüğünü hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Serbest teminatın X yüzdesini kullanarak en yüksek pozisyon büyüklüğünü hesaplar."""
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
        # Kullanılabilir teminatı alın
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"{symbol} için en yüksek pozisyon büyüklüğü hesaplanıyor:")
        print(f"  Serbest teminat: ${summary.account_margin_free:,.2f}")
        print(f"  Kullanılan: {margin_percent}% = ${available_margin:,.2f}\n")

        # Gereken teminat, sembolün gerçek fiyatına bağlıdır; güncel fiyat teklifini kullanın.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # İkili aramayla azami hacmi bul
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] En yüksek pozisyon büyüklüğü: {best_volume:.2f} lot")

        # Son hesabı doğrula
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Gereken teminat: ${final_result.margin:,.2f}")
        print(f"  Teminat kullanımı: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Portföy teminatını hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Planlanan portföy
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Güncel hesap durumunu al
        summary = await account.account_summary()

        print(f"Portföy teminat analizi\n")
        print(f"Güncel durum:")
        print(f"  Bakiye: ${summary.account_balance:,.2f}")
        print(f"  Serbest teminat: ${summary.account_margin_free:,.2f}\n")

        print(f"Planlanan işlem:")
        print(f"{'Sembol':<10} {'İşlem hacmi':<10} {'Teminat':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOPLAM':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Portföyün sınırlar içinde olup olmadığını kontrol et
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portföy sınırlar içinde!")
            print(f"  Teminat kullanımı: {usage_percent:.1f}%")
            print(f"  Kalan serbest teminat: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Yetersiz teminat!")
            print(f"  Gereken teminat: ${total_margin:,.2f}")
            print(f"  Kullanılabilir: ${summary.account_margin_free:,.2f}")
            print(f"  Eksik teminat: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Teminat kullanımına göre pozisyon büyüklüğünü belirleme

 > **Not:** Gereken teminat, işlemdeki **maksimum zarar** değildir. Bu örnek, bakiyenin yüzdesi olarak **teminat kullanımını** sınırlar. Gerçek riske (Stop Loss seviyesinde oluşabilecek zarara) göre pozisyon büyüklüğü belirlemek için SL fiyatıyla `order_calc_profit` kullanın..

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Teminat kullanımını bakiyenin X%’iyle sınırlayarak pozisyon büyüklüğünü hesapla."""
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
        # Hesap bakiyesini al
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Gereken teminat, sembolün gerçek fiyatına bağlıdır; güncel fiyat teklifini kullanın.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol} için teminat kullanımına göre pozisyon büyüklüğü:")
        print(f"  Hesap bakiyesi: ${summary.account_balance:,.2f}")
        print(f"  Maksimum teminat kullanımı: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Farklı hacimleri dene
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'İşlem hacmi':<10} {'Teminat':<15} {'Bakiye yüzdesi':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Teminat hesaplayıcı yardımcı sınıfı

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache calculations

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Teminatı önbellekten al."""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Gereken teminat, sembolün gerçek fiyatına bağlıdır; güncel fiyat teklifini kullanın.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Sembol için efektif kaldıraç oranını hesapla.

        contract_size, standart paritelerde (100000 değerini alan) sembolün sözleşme büyüklüğüdür;
        diğer enstrümanlar için sembolün gerçek sözleşme büyüklüğünü girin.
        """
        # Güncel fiyat (symbol_info_tick doğrudan tick verisini döndürür)
        tick = await self.account.symbol_info_tick(symbol)

        # Verilen hacim için teminatı hesaplayın
        margin = await self.get_margin(symbol, volume)

        # Sözleşme değeri = fiyat * contract_size * hacim
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # Teminatı hesaplayın
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Teminat için 0.10 lot EURUSD: ${margin:,.2f}")

        # Kaldıraç oranını hesapla
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Efektif kaldıraç: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Ayrıca bakınız

* [OrderCheck](./order_check.md) - emrin tümünü doğrulama (teminat dâhil)
* [OrderCalcProfit](./order_calc_profit.md) - olası kâr/zararı hesaplama
* [OrderSend](./order_send.md) - Emirleri gerçekleştirme
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hesabın teminat bilgilerini alın
