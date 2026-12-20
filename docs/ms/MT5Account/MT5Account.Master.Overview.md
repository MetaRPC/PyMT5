# MT5Account - Gambaran Keseluruhan Induk

> Satu halaman untuk **orientasi pantas**: apa yang berada di mana, cara memilih API yang betul, dan pautan lompat ke setiap **gambaran keseluruhan** dan **spesifikasi kaedah** dalam set dokumen ini.

---

## 🚦 Mula di sini - Gambaran Keseluruhan Bahagian

* **[1. Account Information - Overview](./1.%20Account_Information/Account_Information.Overview.md)**
  Baki/Equity/margin/leveraj akaun, snapshot lengkap atau sifat tunggal.

* **[2. Symbol Information - Overview](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Sebut harga, sifat simbol, peraturan dagangan, pengurusan Market Watch.

* **[3. Positions & Orders - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Posisi terbuka, pending order, dagangan sejarah, sejarah order.

* **[4. Market Depth (DOM) - Overview](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Sebut harga Level II, data buku order, langganan kedalaman pasaran.

* **[5. Trading Operations - Overview](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Pelaksanaan order, pengurusan posisi, pengiraan margin, pengesahan dagangan.

* **[6. Streaming Methods - Overview](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Penstriman masa nyata: tick, dagangan, kemas kini keuntungan, log transaksi.

---

## 🧭 Cara memilih API

| Jika anda perlukan...            | Pergi ke...                   | Kaedah tipikal                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Snapshot akaun                   | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Sebut harga & sifat simbol       | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Posisi & order semasa            | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Dagangan sejarah                 | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Nilai tick untuk pengiraan P/L   | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / Buku order            | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Operasi dagangan                 | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Pengiraan pra-dagangan           | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Kemas kini masa nyata            | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Corak penggunaan (Python async/await)

Setiap kaedah mengikut corak async dengan gRPC di sebalik tabir:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Cipta instance MT5Account menggunakan create() - DISYORKAN
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Sambung ke terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Panggil kaedah async - menggunakan account_summary() (DISYORKAN)
        summary = await account.account_summary()
        print(f"Baki: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Sentiasa tutup sambungan
        await account.channel.close()

asyncio.run(main())
```

---

Setiap kaedah mengikut bentuk yang sama:

* **Async/Await:** Kaedah permintaan-balasan adalah `async` - panggil dengan `await`. Kaedah penstriman mengembalikan penjana async dan digunakan dengan `async for` (bukan `await`)
* **Penyambungan semula automatik:** Panggilan RPC biasa menggunakan pembalut `execute_with_reconnect`; kaedah penstriman menggunakan `execute_stream_with_reconnect`
* **Mesej protobuf:** Permintaan/Balasan menggunakan struktur protobuf di sebalik tabir
* **Kod pulangan:** Operasi dagangan mengembalikan kod status (10009 = berjaya)
* **Kaedah penstriman:** Gunakan `async for` untuk menggunakan strim data masa nyata

**Cap masa:** Cap masa Unix (saat sejak epoch) atau objek `datetime`.

**Kaedah penstriman:** Mengembalikan penjana async - gunakan gelung `async for` untuk menerima kemas kini.

---

# 📚 Indeks Penuh - Semua Spesifikasi Kaedah

---

## 📄 1. Account Information

* **Gambaran Keseluruhan:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Snapshot Lengkap

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Semua maklumat akaun sekali gus (baki, Equity, margin, dll.)

### Sifat Individu

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Nilai double tunggal (baki, Equity, margin, keuntungan, dll.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Nilai integer tunggal (login, leveraj, had order, dll.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Nilai string tunggal (nama, pelayan, mata wang, syarikat)

---

## 📊 2. Symbol Information

* **Gambaran Keseluruhan:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Pengurusan Simbol

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Bilangan simbol yang tersedia
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Semak sama ada simbol wujud pada platform
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Dapatkan nama simbol mengikut kedudukan indeks
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Tambah/buang simbol daripada Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Semak sama ada data simbol diselaraskan

### Sifat Simbol

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Sifat double tunggal (BID, ASK, POINT, dll.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Sifat integer tunggal (DIGITS, SPREAD, dll.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Sifat string tunggal (DESCRIPTION, CURRENCY_BASE, dll.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Data tick semasa (BID, ASK, volume, masa)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Semua parameter simbol sekali gus (DISYORKAN)

### Syarat Dagangan

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Kadar margin untuk simbol dan jenis order
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Masa sesi sebut harga untuk hari dalam minggu
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Masa sesi dagangan untuk hari dalam minggu

---

## 📦 3. Positions & Orders

* **Gambaran Keseluruhan:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Posisi & Order Semasa

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Bilangan posisi terbuka (ringan)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Butiran penuh semua order/posisi terbuka
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - ID tiket sahaja (muatan lebih ringan)

### Data Sejarah

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Order/dagangan sejarah dalam julat masa
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Posisi tertutup sejarah

### Pengiraan

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Nilai tick dan saiz kontrak untuk pengiraan P/L

---

## 📈 4. Market Depth (DOM)

* **Gambaran Keseluruhan:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Sebut Harga Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Langgan Market Depth untuk simbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Dapatkan data buku order semasa
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Nyahlanggan daripada Market Depth

---

## 🛠 5. Trading Operations

* **Gambaran Keseluruhan:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Pelaksanaan & Pengurusan Order

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Letak order market atau pending
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Ubah suai SL/TP atau parameter order
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Tutup posisi (penuh atau separa)

### Pengiraan Pra-Dagangan

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Kira margin yang diperlukan untuk dagangan
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Sahkan permintaan dagangan sebelum pelaksanaan

---

## 📡 6. Streaming Methods

* **Gambaran Keseluruhan:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Kemas Kini Harga Masa Nyata

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Strim tick masa nyata untuk simbol

### Peristiwa Dagangan

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Perubahan posisi/order (dibuka, ditutup, diubah suai)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Log transaksi terperinci (jejak audit lengkap)

### Pemantauan Posisi

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Kemas kini keuntungan/kerugian berkala
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Senarai tiket berkala (ringan)

---

## 🎯 Navigasi Pantas mengikut Kes Penggunaan

| Saya mahu...                          | Guna kaedah ini                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **MAKLUMAT AKAUN**                    |                                                                              |
| Dapatkan snapshot akaun lengkap       | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Dapatkan baki akaun                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Dapatkan Equity akaun                 | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Dapatkan leveraj akaun                | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Dapatkan mata wang akaun              | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSISI & ORDER**                    |                                                                              |
| Dapatkan bilangan posisi terbuka      | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Dapatkan semua order/posisi terbuka   | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Dapatkan ID tiket sahaja              | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Dapatkan sejarah order                | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Dapatkan sejarah posisi tertutup      | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Dapatkan nilai tick untuk pengiraan P/L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Langgan sebut harga Level II          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Dapatkan data buku order              | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Nyahlanggan daripada Level II         | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **OPERASI DAGANGAN**                  |                                                                              |
| Buka posisi market BUY                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Buka posisi market SELL               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Letak order BUY LIMIT                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Letak order SELL LIMIT                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Letak order BUY STOP                  | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Letak order SELL STOP                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Ubah suai SL/TP posisi                | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Tutup posisi                          | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Kira margin sebelum dagangan          | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Sahkan dagangan sebelum pelaksanaan   | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **LANGGANAN MASA NYATA**              |                                                                              |
| Strim harga langsung                  | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Pantau peristiwa dagangan             | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Jejak perubahan keuntungan            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Pantau perubahan tiket                | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Log transaksi terperinci              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Konsep Utama

### Kod Pulangan (Operasi Dagangan)

* **10009** = Berjaya / DONE
* **10004** = Requote
* **10006** = Permintaan ditolak
* **10013** = Permintaan tidak sah
* **10014** = Volume tidak sah
* **10015** = Harga tidak sah
* **10016** = Stops tidak sah
* **10018** = Pasaran ditutup
* **10019** = Wang tidak mencukupi
* **10031** = Tiada sambungan dengan pelayan dagangan

Sentiasa semak medan `returned_code` dalam keputusan operasi dagangan.

---

## Nota Penting

* **Semak kod pulangan:** Setiap operasi dagangan mengembalikan kod status (10009 = berjaya)
* **Sahkan parameter:** Gunakan `order_check()` sebelum `order_send()`
* **Kendalikan pengecualian:** Error rangkaian/protokol boleh berlaku
* **Konteks async:** Semua kaedah mesti dipanggil dalam konteks async
* **Pembersihan strim:** Batalkan strim dengan betul menggunakan `cancellation_event`
* **Cap masa:** Tidak semua masa adalah UTC. Medan `*_utc` (cth. `time_utc`, `time_msc_utc`) adalah UTC; `time`/`time_msc` menggunakan zon masa pelayan broker, dan masa sesi dagangan adalah setiap sesi. Semak jenis setiap medan.
* **Batasan broker:** Tidak semua broker menyokong semua ciri (DOM, hedging, dll.)
* **Penyambungan semula automatik:** Semua kaedah mempunyai logik penyambungan semula terbina dalam

---

"Berdagang dengan selamat, kodkan dengan kemas, dan semoga strim async anda sentiasa mengalir lancar."
