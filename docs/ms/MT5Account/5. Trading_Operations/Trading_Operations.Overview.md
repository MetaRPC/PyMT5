# MT5Account - Operasi Trading - Gambaran Keseluruhan

> Laksanakan, ubah suai dan urus dagangan: hantar order, tutup posisi, sahkan permintaan dan kira margin.

## 📁 Kandungan bahagian ini

### Pelaksanaan order

* **[order_send](./order_send.md)** - hantar order market atau pending order.
* **[order_close](./order_close.md)** - tutup posisi atau padam pending order.
* **[order_modify](./order_modify.md)** - ubah suai SL/TP, harga atau tarikh luput.

### Pengesahan dan pengiraan order

* **[order_check](./order_check.md)** - sahkan order sebelum pelaksanaan.
* **[order_calc_margin](./order_calc_margin.md)** - kira margin yang diperlukan.
* **[order_calc_profit](./order_calc_profit.md)** - kira keuntungan atau kerugian berpotensi.

---

## 📚 Tutorial langkah demi langkah

**Nota:** Semua operasi trading ialah kaedah async. Semak halaman setiap kaedah untuk melihat contoh terperinci.

- **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - contoh pelaksanaan order.
- **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - corak untuk menutup posisi.
- **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - contoh pengubahsuaian SL/TP.
- **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - corak pengesahan order.
- **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - contoh pengiraan margin.
- **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - contoh pengiraan keuntungan dan kerugian.

---

## 🧭 Dalam bahasa mudah

- **order_send** -> **buka posisi** atau letak pending order (BUY, SELL, LIMIT, STOP).
- **order_close** -> **tutup posisi** sepenuhnya atau sebahagian, atau padam pending order.
- **order_modify** -> **ubah suai SL/TP** atau ubah parameter pending order.
- **order_check** -> **sahkan order** sebelum menghantarnya (semak margin dan parameter).
- **order_calc_margin** -> **kira margin** yang diperlukan untuk dagangan yang dirancang.
- **order_calc_profit** -> **kira keuntungan atau kerugian** bagi dagangan yang dirancang (analisis risiko/ganjaran).

> Petua umum: **buka** -> `order_send`; **tutup** -> `order_close`; **laras** -> `order_modify`; **sahkan** -> `order_check`; **rancang margin** -> `order_calc_margin`; **rancang keuntungan** -> `order_calc_profit`.

---

## Pilihan pantas

| Jika anda perlu...                                           | Guna                | Mengembalikan       | Parameter utama                             |
| ------------------------------------------------------------ | ------------------- | ------------------- | ------------------------------------------- |
| Buka posisi market (BUY/SELL)                                | `order_send`        | OrderSendData       | symbol, operation, volume, price            |
| Letak pending order (LIMIT/STOP)                             | `order_send`        | OrderSendData       | symbol, operation, volume, price            |
| Tutup posisi sepenuhnya                                      | `order_close`       | OrderCloseData      | ticket, volume=0, slippage                  |
| Tutup posisi sebahagian                                      | `order_close`       | OrderCloseData      | ticket, volume, slippage                    |
| Padam pending order                                          | `order_close`       | OrderCloseData      | ticket, volume=0                            |
| Tambah atau ubah suai Stop Loss atau Take Profit             | `order_modify`      | OrderModifyData     | ticket, stop_loss, take_profit              |
| Tukar harga pending order                                    | `order_modify`      | OrderModifyData     | ticket, price                               |
| Sahkan order sebelum menghantar                              | `order_check`       | OrderCheckData      | MrpcMqlTradeRequest (dalam OrderCheckRequest)  |
| Kira margin untuk dagangan yang dirancang                    | `order_calc_margin` | OrderCalcMarginData | symbol, order_type, volume, open_price      |
| Kira keuntungan atau kerugian untuk dagangan yang dirancang  | `order_calc_profit` | OrderCalcProfitData | order_type, symbol, volume, open_price, close_price |

> Nota: setiap kaedah menerima objek `request`; nilai dalam lajur terakhir ialah **medan di dalam permintaan tersebut**, bukan argumen kaedah yang terpisah.

---

## ℹ️ Rujukan silang dan perkara penting

- **Kod pulangan:** sentiasa semak `returned_code == 10009` untuk mengesahkan kejayaan operasi (order_send/close) dan `== 0` untuk kaedah pengesahan.
- **Kaedah async:** semua operasi trading adalah async; guna `await`.
- **Penyambungan semula automatik:** semua kaedah mempunyai penyambungan semula terbina melalui `execute_with_reconnect`.
- **Volume = 0:** dalam `order_close`, volume=0 bermaksud menutup keseluruhan posisi.
- **Tickets:** `order_send` mengembalikan `deal` (ID dagangan) dan `order` (ticket order); **tiada satu pun secara automatik menjadi ticket posisi**. Untuk mengubah suai atau menutup posisi, dapatkan `ticket`-nya daripada `opened_orders().position_infos`.
- **Slippage:** tetapkan slippage yang sesuai untuk order market (contohnya, 20 points).
- **SL/TP = 0:** dalam `order_modify`, guna 0 untuk membuang SL atau TP.
- **Semak sebelum menghantar:** sentiasa guna `order_check` sebelum `order_send` untuk order yang besar.
- **Pengiraan margin:** `order_check` termasuk margin, manakala `order_calc_margin` hanya mengira margin.
- **Pengiraan keuntungan:** `order_calc_profit` mengira keuntungan atau kerugian berpotensi untuk analisis risiko/ganjaran.
- **Freeze level:** tidak boleh mengubah suai order yang terlalu dekat dengan harga market (tetapan broker).
- **Jarak minimum:** broker menguatkuasakan jarak minimum daripada harga semasa untuk SL/TP.

---

## 🟢 Coretan minimum

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Hantar order market BUY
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
            print(f"[SUCCESS] Dagangan: #{result.deal}, Harga: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Tutup posisi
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
            volume=0,  # Tutup semua
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posisi ditutup")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Ubah suai Stop Loss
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
            take_profit=0,  # 0 membuang TP; untuk mengekalkannya, hantar nilai semasanya di sini
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL diubah suai kepada {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Semak order sebelum menghantarnya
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

        # Cipta permintaan dagangan
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Semak dahulu
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Hantar order
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Dagangan: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Kira margin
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
            print(f"Margin diperlukan: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Aliran kerja trading lengkap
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

        # 1. Kira margin
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. Semak order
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
            print(f"[2] Semakan gagal: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order sah, margin bebas selepas: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Hantar order
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Hantar gagal: {send_result.returned_code_description}")
            return

        print(f"[3] Order dihantar! Dagangan: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Ubah suai untuk menambah SL/TP
        await asyncio.sleep(1)  # Tunggu sebentar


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
        print(f"[4] SL/TP ditambah: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Kemudian... tutup posisi
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Posisi ditutup")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Operasi berkelompok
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
        # Buka berbilang posisi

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

        # Tunggu...
        await asyncio.sleep(10)

        # Tutup semua posisi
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

## 📚 Lihat juga

* **Posisi:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - dapatkan posisi semasa
* **Sejarah:** [order_history](../3.%20Positions_Orders/order_history.md) - dapatkan sejarah order
* **Akaun:** [account_summary](../1.%20Account_Information/account_summary.md) - dapatkan keadaan akaun
* **Harga:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - dapatkan harga semasa
