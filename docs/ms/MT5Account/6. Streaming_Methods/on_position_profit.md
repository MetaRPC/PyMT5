# Strim Keuntungan/Kerugian Posisi Masa Nyata

> **Permintaan:** langgan kemaskini keuntungan/kerugian masa nyata untuk posisi terbuka.

**Maklumat API:**

* **API Python:** `MT5Account.on_position_profit(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.SubscriptionService`
* **Takrif Proto:** `OnPositionProfit` (ditakrifkan dalam `mt5-term-api-subscriptions.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.SubscriptionService`
* **Kaedah:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Klien peringkat rendah (dijana):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Intipati

* **Apa itu.** Strim berkala kemaskini keuntungan/kerugian posisi.
* **Mengapa anda memerlukannya.** Pantau P&L, laksanakan logik stop-loss, jejaki prestasi akaun.
* **Kemaskini berkala.** Kemaskini dihantar pada selang yang ditentukan (cth., setiap 500ms).

---

## 🎯 Tujuan

Gunakannya untuk:

* Pantau keuntungan/kerugian masa nyata untuk posisi terbuka
* Laksanakan logik stop-loss dan take-profit dinamik
* Jejaki prestasi akaun dalam masa nyata
* Sediakan amaran keuntungan/kerugian
* Bina papan pemuka P&L masa nyata
* Kesan perubahan posisi dengan segera

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OnPositionProfit - Cara ia berfungsi](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Melanggan kemaskini keuntungan masa nyata untuk posisi terbuka.

        Menghasilkan:
            OnPositionProfitData: Data kemaskini keuntungan.
        """
```

**Mesej permintaan:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Selang dalam milisaat untuk meninjau pelayan  |
| `ignore_empty`       | `bool`                         | Langkau bingkai tanpa perubahan (lalai: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Peristiwa untuk membatalkan penstriman (pilihan)          |

---

## ⬆️ Output - Penjana Tak Segerak

Mengembalikan penjana tak segerak yang menghasilkan objek `OnPositionProfitData`.

**Medan OnPositionProfitData:**

| Field                         | Type                                   | Description                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Jenis kemaskini                      |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Posisi yang baharu dibuka            |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Posisi dengan perubahan keuntungan   |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Posisi ditutup                       |
| `account_info`                | `OnEventAccountInfo`                   | Maklumat akaun semasa                |
| `terminal_instance_guid_id`   | `str`                                  | Pengecam instance terminal           |

**Medan OnPositionProfitPositionInfo:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Indeks posisi dalam senarai              |
| `ticket`          | `uint64` | Nombor tiket posisi                      |
| `profit`          | `double` | Keuntungan/kerugian semasa               |
| `position_symbol` | `string` | Simbol trading                           |

**Medan OnEventAccountInfo:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Baki akaun                               |
| `equity`          | `double` | Equity akaun                             |
| `profit`          | `double` | Jumlah keuntungan                        |
| `margin`          | `double` | Margin digunakan                         |
| `margin_free`     | `double` | Margin bebas                             |

**Enum jenis posisi (SUB_ENUM_POSITION_TYPE):**

| Name                      | Value | Description                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Posisi beli (long)                   |
| `SUB_POSITION_TYPE_SELL`  | 1     | Posisi jual (short)                  |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Akses nilai enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah penstriman `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_stream_with_reconnect`.
* **Penjana tak segerak:** Kaedah mengembalikan penjana tak segerak - gunakan `async for` untuk menggunakan data.
* **Selang tinjauan:** Pilih selang berdasarkan keperluan anda - selang lebih pendek = kemaskini lebih kerap tetapi beban lebih tinggi.
* **Abaikan kosong:** Tetapkan `ignore_empty=True` untuk melangkau kemaskini apabila tiada perubahan (disyorkan).
* **Tiga senarai:** Setiap kemaskini mengandungi `new_positions`, `updated_positions`, dan `deleted_positions`.
* **Maklumat akaun:** Setiap kemaskini merangkumi baki, Equity dan margin akaun semasa.
* **Pengurusan sumber:** Sentiasa batalkan strim apabila selesai untuk membebaskan sumber.

---

## 🔗 Contoh Penggunaan

### 1) Pantau P&L semua posisi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Tinjau setiap 500ms, langkau kemaskini kosong
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Posisi baharu
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Posisi #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posisi dikemaskini (keuntungan berubah)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Posisi #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posisi ditutup
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Posisi #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L akhir={pos.profit:.2f}")

            # Ringkasan akaun
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Baki={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Keuntungan={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Menghentikan strim...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Papan pemuka P&L jumlah masa nyata

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Jejaki semua posisi
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Tambah posisi baharu
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Kemas kini posisi sedia ada
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Alih keluar posisi ditutup
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Kira jumlah P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Paparkan papan pemuka
            print("\033[2J\033[H")  # Kosongkan skrin
            print("=" * 60)
            print(f"PAPAN PEMUKA P&L MASA NYATA")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Baki:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Bebas:    ${acc.free_margin:,.2f}")
                print(f"Keuntungan: ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPosisi Terbuka: {len(positions)}")
            print(f"Jumlah P&L: ${total_profit:,.2f}\n")

            # Tunjukkan posisi individu
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nMenghentikan papan pemuka...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Stop-loss automatik pada sasaran keuntungan

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Semak posisi dikemaskini untuk sasaran keuntungan
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Keuntungan dicapai untuk #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Tutup posisi
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Tutup semua
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Berjaya
                        print(f"[SUCCESS] Posisi #{pos.ticket} ditutup")
                    else:
                        print(f"[FAILED] Tidak dapat menutup #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nMenghentikan TP automatik...")

    finally:
        await account.channel.close()

# Tutup posisi apabila mencapai keuntungan $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Perlindungan had kerugian

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Semak kerugian berlebihan
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Had kerugian dilampaui untuk #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Tutup kecemasan
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Benarkan slippage lebih tinggi untuk kecemasan
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Posisi #{pos.ticket} ditutup")
                    else:
                        print(f"[FAILED] Tidak dapat menutup: {result.error.description}")

    except KeyboardInterrupt:
        print("\nMenghentikan perlindungan kerugian...")

    finally:
        await account.channel.close()

# Tutup posisi apabila rugi lebih daripada $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Penjejak statistik P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Storan statistik
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Tambah posisi baharu
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Kemas kini statistik
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Tanda posisi dipadam
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Cetak statistik
        print("\n" + "=" * 70)
        print("LAPORAN STATISTIK P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "DITUTUP" if s.get('closed') else "TERBUKA"
            print(f"\nPosisi #{ticket} ({s['symbol']}) - {status}")
            print(f"  Keuntungan maks:  ${s['max_profit']:>10,.2f}")
            print(f"  Kerugian maks:    ${s['max_loss']:>10,.2f}")
            print(f"  Kemaskini:        {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L akhir:        ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L semasa:       ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Jejaki statistik selama 5 minit
asyncio.run(track_pnl_stats(300))
```

### 6) Amaran keuntungan jumlah akaun

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Semak jika sasaran dicapai
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Jumlah keuntungan akaun: ${total_profit:.2f}")
                    print(f"Baki: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Tunjukkan kemajuan
                progress = (total_profit / target) * 100
                print(f"\rKeuntungan: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% daripada sasaran)", end="")

    except KeyboardInterrupt:
        print("\nMenghentikan amaran...")

    finally:
        await account.channel.close()

# Amaran apabila jumlah keuntungan mencapai $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Lihat juga

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Dapatkan butiran penuh posisi (syot kilat)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Tutup posisi
* [OnSymbolTick](./on_symbol_tick.md) - Strim kemaskini harga
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Dapatkan maklumat akaun (syot kilat)
