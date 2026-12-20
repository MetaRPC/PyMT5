# Strim Peristiwa Transaksi Trading

> **Permintaan:** langgan peristiwa transaksi trading masa nyata (jejak audit terperinci).

**Maklumat API:**

* **API Python:** `MT5Account.on_trade_transaction(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.SubscriptionService`
* **Takrif Proto:** `OnTradeTransaction` (ditakrifkan dalam `mt5-term-api-subscriptions.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.SubscriptionService`
* **Kaedah:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Klien peringkat rendah (dijana):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Melanggan peristiwa transaksi trading masa nyata.

        Menghasilkan:
            OnTradeTransactionData: Data transaksi trading.
        """
```

**Mesej permintaan:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Intipati

* **Apa itu.** Strim masa nyata peristiwa transaksi trading terperinci (paling menyeluruh).
* **Mengapa anda memerlukannya.** Jejak audit lengkap, pengelogan transaksi terperinci, pengesahan dagangan.
* **Dipacu peristiwa.** Kemaskini dicetuskan serta-merta pada setiap peristiwa transaksi.

---

## 🎯 Tujuan

Gunakannya untuk:

* Bina log audit trading lengkap
* Jejaki kitaran hayat transaksi terperinci
* Pantau perubahan keadaan order secara terperinci
* Sahkan pelaksanaan dagangan
* Nyahpepijat operasi trading
* Laksanakan logik berasaskan transaksi
* Cipta jurnal trading terperinci

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Peristiwa untuk membatalkan penstriman (pilihan)          |

---

## ⬆️ Output - Penjana Tak Segerak

Mengembalikan penjana tak segerak yang menghasilkan objek `OnTradeTransactionData`.

**Medan OnTradeTransactionData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Jenis transaksi                      |
| `trade_transaction`           | `MqlTradeTransaction`     | Maklumat transaksi terperinci        |
| `trade_request`               | `MqlTradeRequest`         | Permintaan trading asal              |
| `trade_result`                | `MqlTradeResult`          | Keputusan pelaksanaan dagangan       |
| `account_info`                | `OnEventAccountInfo`      | Keadaan akaun semasa                 |
| `terminal_instance_guid_id`   | `str`                     | Pengecam instance terminal           |

**Enum jenis order (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Order beli pasaran                   |
| `SUB_ORDER_TYPE_SELL`             | 1     | Order jual pasaran                   |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Pending order Buy Limit              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Pending order Sell Limit             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Pending order Buy Stop               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Pending order Sell Stop              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Pending order Buy Stop Limit         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Pending order Sell Stop Limit        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Tutup dengan posisi bertentangan     |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum keadaan order (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order disemak, tetapi belum diterima |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order diterima                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order dibatalkan oleh klien          |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order dilaksanakan sebahagian        |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order dilaksanakan sepenuhnya        |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order ditolak                        |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order tamat tempoh                   |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order sedang didaftarkan             |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order sedang diubah suai             |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order sedang dipadam                 |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum jenis dagangan (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Dagangan beli                        |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Dagangan jual                        |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operasi baki                         |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Operasi kredit                       |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Caj tambahan                         |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Pembetulan                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Komisen                              |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Komisen harian                       |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Komisen bulanan                      |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Komisen harian ejen                  |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Komisen bulanan ejen                 |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Kadar faedah                         |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Dagangan beli dibatalkan             |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Dagangan jual dibatalkan             |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum kemasukan dagangan (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Kemasukan ke dalam posisi            |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Keluar dari posisi                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Pembalikan posisi                    |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Tutup dengan posisi bertentangan     |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum sebab dagangan (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Dagangan dibuat dari terminal desktop |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Dagangan dibuat dari aplikasi mudah alih |
| `SUB_DEAL_REASON_WEB`                 | 2     | Dagangan dibuat dari terminal web    |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Dagangan dibuat oleh Expert Advisor  |
| `SUB_DEAL_REASON_SL`                  | 4     | Dagangan disebabkan oleh pengaktifan Stop Loss |
| `SUB_DEAL_REASON_TP`                  | 5     | Dagangan disebabkan oleh pengaktifan Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Dagangan disebabkan oleh Stop Out    |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Dagangan disebabkan oleh rollover    |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Dagangan disebabkan oleh margin variasi |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Dagangan disebabkan oleh pecahan     |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Dagangan disebabkan oleh tindakan korporat |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum jenis masa order (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Sah sehingga dibatalkan              |
| `SUB_ORDER_TIME_DAY`           | 1     | Sah sehingga hari trading semasa     |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Sah sehingga tarikh ditentukan       |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Sah sehingga hari ditentukan         |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum jenis pengisian order (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Laksana atau batal (Fill or Kill)    |
| `SUB_ORDER_FILLING_IOC`      | 1     | Laksana segera atau batal (Immediate or Cancel) |
| `SUB_ORDER_FILLING_BOC`      | 2     | Daftar dalam buku atau batal (Book or Cancel) |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Kembalikan                           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum sebab order (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order dibuat dari terminal desktop   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order dibuat dari aplikasi mudah alih |
| `SUB_ORDER_REASON_WEB`       | 3     | Order dibuat dari terminal web       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order dibuat oleh Expert Advisor     |
| `SUB_ORDER_REASON_SL`        | 5     | Order dicetuskan oleh Stop Loss      |
| `SUB_ORDER_REASON_TP`        | 6     | Order dicetuskan oleh Take Profit    |
| `SUB_ORDER_REASON_SO`        | 7     | Order dicetuskan oleh Stop Out       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum jenis posisi (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Posisi beli                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | Posisi jual                          |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum sebab posisi (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posisi dari terminal desktop         |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Posisi dari aplikasi mudah alih      |
| `SUB_POSITION_REASON_WEB`      | 3     | Posisi dari terminal web             |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Posisi dari Expert Advisor           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Medan MqlTradeTransaction (senarai separa):**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Nombor tiket dagangan                    |
| `order_ticket`             | `uint64` | Nombor tiket order                       |
| `symbol`                   | `string` | Simbol trading                           |
| `type`                     | `enum`   | Jenis transaksi                          |
| `order_type`               | `enum`   | Jenis order (pasaran, limit, stop, dll.) |
| `order_state`              | `enum`   | Keadaan order (dimulakan, diletakkan, dll.) |
| `deal_type`                | `enum`   | Jenis dagangan (beli, jual)              |
| `order_time_type`          | `enum`   | Jenis masa order (GTC, DAY, dll.)        |
| `price`                    | `double` | Harga                                    |
| `price_stop_loss`          | `double` | Harga Stop Loss                          |
| `price_take_profit`        | `double` | Harga Take Profit                        |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | Tiket posisi                             |

**Medan MqlTradeRequest:**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Jenis operasi trading                    |
| `magic`       | `uint64` | ID Expert Advisor                        |
| `order`       | `uint64` | Tiket order                              |
| `symbol`      | `string` | Simbol trading                           |
| `volume`      | `double` | Volume diminta                           |
| `price`       | `double` | Harga                                    |

**Medan MqlTradeResult:**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Kod pulangan dalaman                     |
| `trade_return_code`            | `uint32` | Kod pulangan operasi                     |
| `deal_ticket`                  | `uint64` | Tiket dagangan                           |
| `order_ticket`                 | `uint64` | Tiket order                              |
| `deal_volume`                  | `double` | Volume dagangan                          |
| `deal_price`                   | `double` | Harga dagangan                           |
| `current_bid`                  | `double` | Harga Bid semasa                         |
| `current_ask`                  | `double` | Harga Ask semasa                         |
| `broker_comment_to_operation`  | `string` | Komen broker                             |
| `terminal_dispatch_request_id` | `uint32` | ID permintaan terminal                   |
| `return_code_external`         | `int32`  | Kod pulangan luaran (broker)             |

---


## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OnTradeTransaction - Cara ia berfungsi](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah penstriman `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_stream_with_reconnect`.
* **Penjana tak segerak:** Kaedah mengembalikan penjana tak segerak - gunakan `async for` untuk menggunakan data.
* **Paling terperinci:** Ini ialah strim transaksi yang paling menyeluruh - merangkumi data permintaan/keputusan penuh.
* **Tiada parameter:** Melanggan SEMUA transaksi trading secara automatik.
* **Dipacu peristiwa:** Kemaskini tiba serta-merta apabila transaksi berlaku (bukan berkala).
* **Kitaran hayat lengkap:** Menjejaki peletakan, pengubahsuaian, pelaksanaan dan pembatalan order.
* **Termasuk kegagalan:** Menerima peristiwa untuk transaksi berjaya dan gagal.
* **Intensif sumber:** Strim paling terperinci - gunakan `on_trade` jika anda tidak perlukan tahap perincian ini.

---

## 🔗 Contoh Penggunaan

### 1) Monitor transaksi asas

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   Jenis: {tx.type}")
            print(f"   Simbol: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Dagangan: #{tx.deal_ticket}")
            print(f"   Posisi: #{tx.position_ticket}")
            print(f"   Harga: {tx.price}")
            print(f"   Volume: {tx.volume}")
            print(f"   Keadaan order: {tx.order_state}")

            # Tunjukkan permintaan jika tersedia
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Permintaan:")
                print(f"     Simbol: {req.symbol}")
                print(f"     Volume: {req.volume}")
                print(f"     Harga: {req.price}")

            # Tunjukkan keputusan jika tersedia
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Keputusan:")
                print(f"     Kod pulangan: {res.trade_return_code}")
                print(f"     Komen: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nMenghentikan monitor transaksi...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Log audit transaksi lengkap

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Cap masa,Jenis,Simbol,Order,Dagangan,Posisi,Harga,Volume,Keadaan\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Tulis ke log audit
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Transaksi direkod: "
                      f"Order #{tx.order_ticket}, Dagangan #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nMenghentikan log audit...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Penjejak kitaran hayat order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> senarai keadaan

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Jejaki perubahan keadaan order
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Keadaan: {state['state']}, "
                          f"Jenis: {state['type']}, "
                          f"Harga: {state['price']}")

    except KeyboardInterrupt:
        print("\nMenghentikan penjejak kitaran hayat...")
        print(f"\nDijejaki {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor transaksi gagal

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Semak transaksi gagal
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Bukan DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   Kod pulangan: {res.trade_return_code}")
                print(f"   Komen: {res.broker_comment_to_operation}")
                print(f"   Simbol: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Volume diminta: {tx.volume}")
                print(f"   Harga: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Permintaan asal:")
                    print(f"     Tindakan: {req.action}")
                    print(f"     Simbol: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nMenghentikan monitor. Jumlah gagal: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Pengumpul statistik transaksi

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Semak berjaya/gagal
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Cetak statistik
        print("\n" + "=" * 70)
        print("LAPORAN STATISTIK TRANSAKSI")
        print("=" * 70)
        print(f"Jumlah transaksi:    {stats['total_transactions']:>6,}")
        print(f"Berjaya:             {stats['successful']:>6,}")
        print(f"Gagal:               {stats['failed']:>6,}")

        print("\nMengikut Jenis:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Jenis {tx_type}: {count:>6,}")

        print("\nMengikut Keadaan:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Keadaan {state}: {count:>6,}")

        print("\nMengikut Simbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Kumpul statistik selama 5 minit
asyncio.run(collect_transaction_stats(300))
```

### 6) Jurnal trading masa nyata

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Cipta entri jurnal
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Tambah maklumat keputusan jika tersedia
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Tambah baki akaun
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Paparkan entri
            print(f"\n{'=' * 70}")
            print(f"ENTRI JURNAL #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Masa:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Simbol:     {entry['symbol']}")
            print(f"Jenis:      {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Dagangan:   #{entry['deal_ticket']}")
            print(f"Posisi:     #{entry['position_ticket']}")
            print(f"Harga:      {entry['price']}")
            print(f"Volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Keadaan:    {entry['order_state']}")

            if 'balance' in entry:
                print(f"Baki:       ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Simpan jurnal secara berkala
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} entri ke jurnal")

    except KeyboardInterrupt:
        print(f"\n\nMenghentikan jurnal. Jumlah entri: {len(journal_entries)}")

        # Eksport jurnal
        with open('trade_journal.txt', 'w') as f:
            f.write("JURNAL TRADING\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entri #{i}\n")
                f.write(f"  Masa: {entry['timestamp']}\n")
                f.write(f"  Simbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Harga: {entry['price']}\n")
                f.write("\n")

        print(f"Jurnal dieksport ke trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Lihat juga

* [OnTrade](./on_trade.md) - Strim peristiwa trading yang lebih ringkas (kurang terperinci)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Hantar order trading
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Sahkan order sebelum menghantar
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Dapatkan order sejarah
