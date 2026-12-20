# MT5Account - Ikhtisar Utama

> Satu halaman untuk **berorientasi dengan cepat**: apa yang ada di mana, bagaimana memilih API yang tepat, dan tautan lompat ke setiap **ikhtisar** dan **spesifikasi metode** dalam kumpulan dokumentasi ini.

---

## 🚦 Mulai di sini - Ikhtisar Bagian

* **[1. Account Information - Ikhtisar](./1.%20Account_Information/Account_Information.Overview.md)**
  Balance/equity/margin/leverage akun, snapshot lengkap atau properti tunggal.

* **[2. Symbol Information - Ikhtisar](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Kuotasi, properti simbol, aturan trading, pengelolaan Market Watch.

* **[3. Positions & Orders - Ikhtisar](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Posisi terbuka, order tertunda, Deal historis, riwayat order.

* **[4. Market Depth (DOM) - Ikhtisar](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Kuotasi Level II, data order book, langganan market depth.

* **[5. Trading Operations - Ikhtisar](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Eksekusi order, pengelolaan posisi, perhitungan margin, validasi trade.

* **[6. Streaming Methods - Ikhtisar](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Stream real-time: tick, trade, pembaruan keuntungan, log transaksi.

---

## 🧭 Cara memilih API

| Jika Anda membutuhkan...         | Buka ke...                    | Metode umum                                                                  |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Snapshot akun                    | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Kuotasi & properti simbol        | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Posisi & order saat ini          | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Trade historis                   | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Nilai tick untuk perhitungan P/L | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / Order book            | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Operasi trading                  | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Perhitungan pra-trade            | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Pembaruan real-time              | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Pola penggunaan (Python async/await)

Setiap metode mengikuti pola async dengan gRPC di baliknya:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Buat instance MT5Account menggunakan create() - DISARANKAN
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Hubungkan ke terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Panggil metode async - menggunakan account_summary() (DISARANKAN)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Selalu tutup koneksi
        await account.channel.close()

asyncio.run(main())
```

---

Setiap metode mengikuti bentuk yang sama:

* **Async/Await:** Metode request-response bersifat `async` - panggil dengan `await`. Metode streaming mengembalikan async generator dan dikonsumsi dengan `async for` (bukan `await`)
* **Reconnection otomatis:** Panggilan RPC biasa menggunakan wrapper `execute_with_reconnect`; metode streaming menggunakan `execute_stream_with_reconnect`
* **Pesan protobuf:** Request/Response menggunakan struktur protobuf di baliknya
* **Kode kembalian:** Operasi trading mengembalikan kode status (10009 = sukses)
* **Metode streaming:** Gunakan `async for` untuk mengonsumsi stream data real-time

**Timestamp:** Unix timestamp (detik sejak epoch) atau objek `datetime`.

**Metode streaming:** Mengembalikan async generator - gunakan loop `async for` untuk menerima pembaruan.

---

# 📚 Indeks Lengkap - Semua Spesifikasi Metode

---

## 📄 1. Account Information

* **Ikhtisar:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Snapshot Lengkap

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Semua info akun sekaligus (balance, equity, margin, dll.)

### Properti Individual

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Nilai double tunggal (balance, equity, margin, profit, dll.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Nilai integer tunggal (login, leverage, limit orders, dll.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Nilai string tunggal (name, server, currency, company)

---

## 📊 2. Symbol Information

* **Ikhtisar:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Pengelolaan Simbol

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Jumlah simbol yang tersedia
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Memeriksa apakah simbol ada di platform
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Mendapatkan nama simbol berdasarkan posisi indeks
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Menambah/menghapus simbol dari Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Memeriksa apakah data simbol tersinkronisasi

### Properti Simbol

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Properti double tunggal (BID, ASK, POINT, dll.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Properti integer tunggal (DIGITS, SPREAD, dll.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Properti string tunggal (DESCRIPTION, CURRENCY_BASE, dll.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Data tick saat ini (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Semua parameter simbol sekaligus (DISARANKAN)

### Kondisi Trading

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Margin rate untuk simbol dan tipe order
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Waktu sesi kuotasi untuk hari dalam seminggu
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Waktu sesi trade untuk hari dalam seminggu

---

## 📦 3. Positions & Orders

* **Ikhtisar:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Posisi & Order Saat Ini

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Jumlah posisi terbuka (ringan)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Detail lengkap semua order/posisi terbuka
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Hanya ID ticket (payload lebih ringan)

### Data Historis

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Order/Deal historis dalam rentang waktu
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Posisi tertutup historis

### Perhitungan

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Nilai tick dan ukuran kontrak untuk perhitungan P/L

---

## 📈 4. Market Depth (DOM)

* **Ikhtisar:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Kuotasi Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Berlangganan Market Depth untuk simbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Mendapatkan data order book saat ini
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Berhenti berlangganan Market Depth

---

## 🛠 5. Trading Operations

* **Ikhtisar:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Eksekusi & Pengelolaan Order

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Memasang order market atau tertunda
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Memodifikasi SL/TP atau parameter order
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Menutup posisi (penuh atau sebagian)

### Perhitungan Pra-Trade

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Menghitung margin yang dibutuhkan untuk trade
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Memvalidasi permintaan trade sebelum eksekusi

---

## 📡 6. Streaming Methods

* **Ikhtisar:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Pembaruan Harga Real-Time

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Stream tick real-time untuk simbol

### Event Trading

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Perubahan posisi/order (dibuka, ditutup, dimodifikasi)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Log transaksi terperinci (jejak audit lengkap)

### Pemantauan Posisi

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Pembaruan profit/loss berkala
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Daftar ticket berkala (ringan)

---

## 🎯 Navigasi Cepat berdasarkan Kasus Penggunaan

| Saya ingin...                         | Gunakan metode ini                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| Mendapatkan snapshot akun lengkap     | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Mendapatkan saldo akun                | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Mendapatkan equity akun               | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Mendapatkan leverage akun             | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Mendapatkan mata uang akun            | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| Mendapatkan jumlah posisi terbuka     | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Mendapatkan semua order/posisi terbuka | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Mendapatkan hanya ID ticket           | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Mendapatkan riwayat order             | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Mendapatkan riwayat posisi tertutup   | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Mendapatkan nilai tick untuk perhitungan P/L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Berlangganan kuotasi Level II         | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Mendapatkan data order book           | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Berhenti berlangganan Level II        | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| Membuka posisi market BUY             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Membuka posisi market SELL            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Memasang order BUY LIMIT              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Memasang order SELL LIMIT             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Memasang order BUY STOP               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Memasang order SELL STOP              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Memodifikasi SL/TP posisi             | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Menutup posisi                        | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Menghitung margin sebelum trade       | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Memvalidasi trade sebelum eksekusi    | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| Stream harga langsung                 | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Memantau event trade                  | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Melacak perubahan keuntungan          | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Memantau perubahan ticket             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Log transaksi terperinci              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Konsep Utama

### Kode Kembalian (Operasi Trading)

* **10009** = Sukses / DONE
* **10004** = Requote
* **10006** = Request ditolak
* **10013** = Request tidak valid
* **10014** = Volume tidak valid
* **10015** = Harga tidak valid
* **10016** = Stops tidak valid
* **10018** = Market tutup
* **10019** = Uang tidak cukup
* **10031** = Tidak ada koneksi dengan server trade

Selalu periksa field `returned_code` dalam hasil operasi trading.

---

## Catatan Penting

* **Periksa kode kembalian:** Setiap operasi trading mengembalikan kode status (10009 = sukses)
* **Validasi parameter:** Gunakan `order_check()` sebelum `order_send()`
* **Tangani exception:** Error jaringan/protokol dapat terjadi
* **Konteks async:** Semua metode harus dipanggil dalam konteks async
* **Pembersihan stream:** Batalkan stream dengan benar menggunakan `cancellation_event`
* **Timestamp:** Tidak semua waktu adalah UTC. Field `*_utc` (mis. `time_utc`, `time_msc_utc`) adalah UTC; `time`/`time_msc` menggunakan zona waktu server broker, dan waktu sesi trading bersifat per-sesi. Periksa tipe setiap field.
* **Batasan broker:** Tidak semua broker mendukung semua fitur (DOM, hedging, dll.)
* **Reconnection otomatis:** Semua metode memiliki logika reconnection bawaan

---

"Trade dengan aman, kode dengan bersih, dan semoga async stream Anda selalu mengalir dengan lancar."
