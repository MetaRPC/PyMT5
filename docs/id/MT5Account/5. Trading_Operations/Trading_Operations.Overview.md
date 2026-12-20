# MT5Account - Operasi Trading - Ikhtisar

> Eksekusi, modifikasi, dan kelola trade: kirim order, tutup posisi, validasi permintaan, hitung margin.

## 📁 Apa yang ada di sini

### Eksekusi Order

* **[order_send](./order_send.md)** - kirim order market atau order tertunda.
* **[order_close](./order_close.md)** - tutup posisi atau hapus order tertunda.
* **[order_modify](./order_modify.md)** - modifikasi SL/TP, harga, atau kedaluwarsa.

### Validasi & Kalkulasi Order

* **[order_check](./order_check.md)** - validasi order sebelum eksekusi.
* **[order_calc_margin](./order_calc_margin.md)** - hitung margin yang dibutuhkan.
* **[order_calc_profit](./order_calc_profit.md)** - hitung potensi keuntungan/kerugian.

---

## 📚 Tutorial langkah demi langkah

**Catatan:** Semua operasi trading adalah metode async. Periksa halaman metode masing-masing untuk contoh terperinci.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Contoh eksekusi order
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Pola penutupan posisi
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Contoh modifikasi SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Pola validasi order
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Contoh kalkulasi margin
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Contoh kalkulasi keuntungan/kerugian

---

## 🧭 Bahasa sederhana

* **order_send** -> **buka posisi** atau tempatkan order tertunda (BUY, SELL, LIMIT, STOP).
* **order_close** -> **tutup posisi** sepenuhnya atau sebagian, atau hapus order tertunda.
* **order_modify** -> **ubah SL/TP** atau modifikasi parameter order tertunda.
* **order_check** -> **validasi order** sebelum dikirim (periksa margin, parameter).
* **order_calc_margin** -> **hitung margin** yang dibutuhkan untuk trade yang direncanakan.
* **order_calc_profit** -> **hitung keuntungan/kerugian** untuk trade yang direncanakan (analisis risk/reward).

> Aturan praktis: **buka** -> `order_send`; **tutup** -> `order_close`; **sesuaikan** -> `order_modify`; **validasi** -> `order_check`; **rencanakan margin** -> `order_calc_margin`; **rencanakan keuntungan** -> `order_calc_profit`.

---

## Pilih cepat

| Jika Anda butuh...                               | Gunakan             | Mengembalikan              | Input utama                         |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Buka posisi market (BUY/SELL)                    | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Tempatkan order tertunda (LIMIT/STOP)            | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Tutup posisi sepenuhnya                          | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Tutup posisi sebagian                            | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Hapus order tertunda                             | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Tambah/modifikasi Stop Loss atau Take Profit     | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Ubah harga order tertunda                        | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validasi order sebelum dikirim                   | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| Hitung margin untuk trade yang direncanakan      | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Hitung keuntungan/kerugian untuk trade yang direncanakan          | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Catatan: setiap metode menerima objek `request`; nilai di kolom terakhir adalah **field di dalam request tersebut**, bukan argumen metode yang lepas.

---

## ℹ️ Referensi silang & jebakan

* **Kode pengembalian:** Selalu periksa `returned_code == 10009` untuk keberhasilan (order_send/close), `== 0` untuk metode validasi.
* **Metode async:** Semua operasi trading adalah async - gunakan `await`.
* **Rekoneksi otomatis:** Semua metode memiliki rekoneksi bawaan via `execute_with_reconnect`.
* **Volume = 0:** Di `order_close`, volume=0 berarti menutup seluruh posisi.
* **Ticket:** `order_send` mengembalikan `deal` (deal ID) dan `order` (order ticket); **keduanya tidak otomatis menjadi position ticket**. Untuk memodifikasi atau menutup posisi, dapatkan `ticket`-nya dari `opened_orders().position_infos`.
* **Slippage:** Tetapkan slippage yang sesuai untuk order market (mis., 20 points).
* **SL/TP = 0:** Di `order_modify`, gunakan 0 untuk menghapus SL atau TP.
* **Periksa sebelum kirim:** Selalu gunakan `order_check` sebelum `order_send` untuk order besar.
* **Kalkulasi margin:** `order_check` menyertakan margin, `order_calc_margin` hanya menghitung margin.
* **Kalkulasi keuntungan:** `order_calc_profit` menghitung potensi keuntungan/kerugian untuk analisis risk/reward.
* **Freeze level:** Tidak bisa memodifikasi order yang terlalu dekat dengan harga market (pengaturan broker).
* **Jarak minimum:** Broker memberlakukan jarak minimum dari harga saat ini untuk SL/TP.

---

## 🟢 Cuplikan minimal

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Kirim order market BUY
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
            print(f"[SUCCESS] Deal: #{result.deal}, Harga: {result.price}")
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
# Modifikasi Stop Loss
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
            take_profit=0,  # 0 menghapus TP; untuk mempertahankannya, berikan nilai saat ini
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL dimodifikasi menjadi {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Periksa order sebelum dikirim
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

        # Buat trade request
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Periksa dulu
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Kirim order
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Hitung margin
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
            print(f"Margin yang dibutuhkan: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Alur kerja trading lengkap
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

        # 1. Hitung margin
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. Periksa order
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
            print(f"[2] Pemeriksaan gagal: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order valid, free margin setelahnya: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Kirim order
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Pengiriman gagal: {send_result.returned_code_description}")
            return

        print(f"[3] Order terkirim! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modifikasi untuk menambahkan SL/TP
        await asyncio.sleep(1)  # Tunggu sejenak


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
        print(f"[4] SL/TP ditambahkan: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Nanti... tutup posisi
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
# Operasi batch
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
        # Buka beberapa posisi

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

* **Posisi:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - dapatkan posisi saat ini
* **Riwayat:** [order_history](../3.%20Positions_Orders/order_history.md) - dapatkan riwayat order
* **Akun:** [account_summary](../1.%20Account_Information/account_summary.md) - dapatkan state akun
* **Harga:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - dapatkan harga saat ini
