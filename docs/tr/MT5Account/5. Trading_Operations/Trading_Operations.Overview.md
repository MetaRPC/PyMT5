# MT5Account - İşlem operasyonları - Genel bakış

> İşlemleri gerçekleştirin, değiştirin ve yönetin: emir gönderin, pozisyon kapatın, request’leri doğrulayın ve teminatı hesaplayın.

## 📁 Bu bölümde neler var

### Emir gönderme ve yönetme

* **[order_send](./order_send.md)** - piyasa veya bekleyen emir gönderir.
* **[order_close](./order_close.md)** - pozisyonları kapatır veya bekleyen emirleri siler.
* **[order_modify](./order_modify.md)** - SL/TP değerlerini, fiyatı veya vade sonunu değiştirir.

### Emir doğrulama ve hesaplama

* **[order_check](./order_check.md)** - emirleri göndermeden önce doğrular.
* **[order_calc_margin](./order_calc_margin.md)** - gereken teminatı hesaplar.
* **[order_calc_profit](./order_calc_profit.md)** - olası kâr/zararı hesaplar.

---

## 📚 Adım adım kılavuzlar

**Not:** Tüm işlem operasyonları async metotlardır. Ayrıntılı örnekler için ilgili metot sayfalarına bakın.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Emir gönderme örnekleri
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Pozisyon kapatma örnekleri
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP değiştirme örnekleri
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Emir doğrulama örnekleri
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Teminat hesaplama örnekleri
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Kâr/zarar hesaplama örnekleri

---

## 🧭 Kısaca

* **order_send** -> **pozisyon açar** veya bekleyen emir gönderir (BUY, SELL, LIMIT, STOP).
* **order_close** -> pozisyonları tamamen veya kısmen **kapatır** ya da bekleyen emirleri siler.
* **order_modify** -> **SL/TP değerlerini değiştirir** veya bekleyen emir parametrelerini düzenler.
* **order_check** -> emirleri göndermeden önce doğrular (teminatı ve parametreleri kontrol eder).
* **order_calc_margin** -> planlanan işlemler için gereken teminatı hesaplar.
* **order_calc_profit** -> planlanan işlemlerin kâr/zararını hesaplar (risk/getiri analizi).

> Genel kural: **pozisyon açmak** için `order_send`; **kapatmak** için `order_close`; **düzenlemek** için `order_modify`; **doğrulamak** için `order_check`; **teminatı planlamak** için `order_calc_margin`; **kârı planlamak** için `order_calc_profit` kullanın.

---

## Hızlı seçim

| İhtiyacınız olan...                                   | Kullanılacak metot | Dönen değer                  | Temel parametreler                 |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Piyasa pozisyonu açma (BUY/SELL)                    | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Bekleyen emir gönderme (LIMIT/STOP)                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Pozisyonu tamamen kapatma                          | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Pozisyonu kısmen kapatma                           | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Bekleyen emri silme                                | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss veya Take Profit ekleme/değiştirme       | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Bekleyen emrin fiyatını değiştirme                 | `order_modify`      | OrderModifyData            | ticket, price                       |
| Emri göndermeden önce doğrulama                   | `order_check`       | OrderCheckData             | OrderCheckRequest içindeki MrpcMqlTradeRequest      |
| Planlanan işlem için teminat hesaplama             | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price |
| Planlanan işlem için kâr/zarar hesaplama            | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Not: Her metot bir `request` nesnesi alır; son sütundaki değerler ayrı metot argümanları değil, bu request’in içindeki **alanlardır**.

---

## ℹ️ İlgili bağlantılar ve dikkat edilmesi gerekenler

* **Dönüş kodları:** İşlemin başarılı olduğunu doğrulamak için order_send/close işlemlerinde `returned_code == 10009`, doğrulama metotlarında `== 0` değerini kontrol edin.
* **Async metotlar:** Tüm işlem operasyonları async’tir; `await` kullanın.
* **Otomatik yeniden bağlanma:** Tüm metotlarda `execute_with_reconnect` üzerinden yerleşik yeniden bağlanma desteği bulunur.
* **İşlem hacmi = 0:** `order_close` içinde volume=0, pozisyonun tamamını kapatır.
* **Ticket değerleri:** `order_send`, `deal` (deal ID) ve `order` (emir ticket’ı) döndürür; **bunların hiçbiri otomatik olarak pozisyon ticket’ı değildir**. Pozisyonu değiştirmek veya kapatmak için `ticket` değerini `opened_orders().position_infos` içinden alın.
* **Slippage:** Piyasa emirlerinde uygun slippage değerini ayarlayın (ör. 20 puan).
* **SL/TP = 0:** SL veya TP’yi kaldırmak için `order_modify` içinde 0 kullanın.
* **Göndermeden önce kontrol:** Büyük emirleri göndermeden önce her zaman `order_check` kullanın.
* **Teminat hesabı:** `order_check` teminat bilgisini de içerir; `order_calc_margin` yalnızca teminatı hesaplar.
* **Kâr hesabı:** `order_calc_profit`, risk/getiri analizi için olası kâr/zararı hesaplar.
* **Freeze level:** Aracı kurum ayarına bağlı olarak piyasa fiyatına çok yakın emirler değiştirilemeyebilir.
* **Asgari mesafe:** Aracı kurum, SL/TP için mevcut fiyata göre minimum mesafe uygular.

---

## 🟢 Kısa örnekler

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Piyasa BUY emri gönderin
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] İşlem: #{result.deal}, Fiyat: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Pozisyonu kapatın
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Tüm pozisyonları kapat
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pozisyon kapatıldı")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss değerini değiştir
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0, TP değerini kaldırır; korumak için mevcut değerini girin
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL şu değere güncellendi: {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Göndermeden önce emri kontrol edin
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # İşlem request’ini oluşturun
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Önce kontrol edin
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Teminat: ${check_result.mql_trade_check_result.margin:.2f}")

            # Emri gönderin
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] İşlem: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Teminatı hesaplayın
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Gereken teminat: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Uçtan uca işlem akışı
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Teminatı hesapla
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Teminat: ${margin_result.margin:.2f}")

        # 2. Emri kontrol et
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Kontrol başarısız: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Emir geçerli, işlem sonrası kullanılabilir teminat: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Emri gönder
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Gönderim başarısız: {send_result.returned_code_description}")
            return

        print(f"[3] Emir gönderildi! İşlem: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. SL/TP eklemek için emri değiştir
        await asyncio.sleep(1)  # Biraz bekle


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP eklendi: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Daha sonra pozisyonu kapat
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Pozisyon kapatıldı")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Toplu işlemler
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Birden fazla pozisyon aç

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Bekle...
        await asyncio.sleep(10)

        # Tüm pozisyonları kapat
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Ayrıca bakınız

* **Pozisyonlar:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - açık pozisyonları alma
* **Geçmiş:** [order_history](../3.%20Positions_Orders/order_history.md) - emir geçmişini alma
* **Hesap:** [account_summary](../1.%20Account_Information/account_summary.md) - hesap durumunu alma
* **Fiyatlar:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - güncel fiyatları alma
