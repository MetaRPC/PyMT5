# Mengirim Order Pasar atau Tertunda

> **Permintaan:** Mengirim order pasar atau tertunda ke server perdagangan.

**Informasi API:**

* **Python API:** `MT5Account.order_send(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradingHelper`
* **Definisi proto:** `OrderSend` (didefinisikan di `mt5-term-api-trading-helper.proto`)
* **Enum di metode ini:** 2 enum dengan 13 konstanta (2 input)

### RPC

* **Layanan:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Klien level rendah (dihasilkan):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Hanya hal yang penting

* **Apa ini.** Mengirim order pasar atau tertunda ke server perdagangan MT5.
* **Mengapa Anda membutuhkannya.** Metode utama untuk membuka posisi dan menempatkan order tertunda.
* **Kode keberhasilan.** Kode pengembalian 10009 berarti berhasil.

---

## 🎯 Tujuan

Gunakan untuk:

* Membuka posisi pasar (BUY atau SELL)
* Menempatkan order tertunda (LIMIT, STOP, STOP_LIMIT)
* Mengatur level Stop Loss dan Take Profit
* Menentukan kedaluwarsa order
* Menambahkan komentar order dan magic number

---

## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**[OrderSend - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Mengirim order pasar atau tertunda ke server perdagangan secara asinkron.

        Mengembalikan:
            OrderSendData: Balasan dengan data konfirmasi deal/order.
        """
```

**Pesan permintaan:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Input

| Parameter            | Tipe                           | Deskripsi                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Permintaan order (lihat field di atas)        |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

---

## ⬆️ Output

Mengembalikan objek `OrderSendData`.

**Field OrderSendData:**

| Field                         | Tipe      | Deskripsi                            |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Kode pengembalian (10009 = berhasil) |
| `deal`                        | `uint32`  | Ticket Deal (untuk order pasar)      |
| `order`                       | `uint32`  | Ticket order (untuk order tertunda)  |
| `volume`                      | `double`  | Volume yang dieksekusi               |
| `price`                       | `double`  | Harga eksekusi                       |
| `bid`                         | `double`  | Harga Bid saat ini                   |
| `ask`                         | `double`  | Harga Ask saat ini                   |
| `comment`                     | `string`  | Komentar broker                      |
| `request_id`                  | `uint32`  | ID permintaan                        |
| `ret_code_external`           | `uint64`  | Kode pengembalian eksternal          |
| `returned_string_code`        | `string`  | Kode pengembalian berupa string      |
| `returned_code_description`   | `string`  | Deskripsi kode pengembalian          |

---

## 🧱 Enum terkait (dari proto)

### `TMT5_ENUM_ORDER_TYPE`

Digunakan di `OrderSendRequest` untuk menentukan tipe order.

| Nama Konstanta                    | Nilai | Deskripsi                            |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Order beli pasar                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Order jual pasar                     |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Order tertunda buy limit             |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Order tertunda sell limit            |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Order tertunda buy stop              |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Order tertunda sell stop             |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Order tertunda buy stop limit        |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Order tertunda sell stop limit       |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Tutup dengan posisi berlawanan       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Akses nilai enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Digunakan di `OrderSendRequest` untuk menentukan masa berlaku order.

| Nama Konstanta                  | Nilai | Deskripsi                            |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Berlaku sampai dibatalkan            |
| `TMT5_ORDER_TIME_DAY`           | 1     | Berlaku sampai akhir hari perdagangan ini |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Berlaku sampai tanggal yang ditentukan |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Berlaku sampai hari yang ditentukan  |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Akses nilai enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_with_reconnect`.
* **Kode pengembalian:** Selalu periksa `returned_code == 10009` untuk memverifikasi keberhasilan.
* **Pasar vs Tertunda:** Gunakan operation 0 (BUY) atau 1 (SELL) untuk order pasar, kode lain untuk order tertunda.
* **Slippage:** Atur slippage yang sesuai untuk order pasar guna memberi ruang pergerakan harga.
* **Volume:** Volume ditentukan dalam lots (mis., 0.01 = 1 micro lot).
* **SL/TP:** Dapat diatur saat penempatan order atau dimodifikasi kemudian.
* **Magic number:** Gunakan `expert_id` untuk mengidentifikasi order dari EA Anda.
* **Hasil (deal/order):** `order_send` mengembalikan `deal` (ID deal) dan `order` (ticket order tertunda). Untuk memodifikasi atau menutup **posisi** yang dihasilkan, jangan gunakan `deal` sebagai ticket posisi: ambil ticket dari `opened_orders().position_infos`.
* **Validasi:** Gunakan `order_check` sebelum mengirim untuk memvalidasi order.

---

## 🔗 Contoh Penggunaan

### 1) Mengirim order pasar BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # Buat request order market BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 untuk order market
            slippage=20,  # slippage maksimum 20 points
            stop_loss=0,  # Tanpa SL
            take_profit=0,  # Tanpa TP
            comment="Market BUY",
            expert_id=12345
        )

        # Kirim order
        result = await account.order_send(request)

        # Periksa hasil
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order dieksekusi!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Harga: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Kode: {result.returned_code}")
            print(f"  Deskripsi: {result.returned_code_description}")
            print(f"  Komentar: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Mengirim order pasar dengan SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Ambil harga saat ini terlebih dahulu
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Hitung level SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips di bawah
        tp_price = current_ask + (50 * pip_size)  # 50 pips di atas

        # Buat order BUY dengan SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order dengan SL/TP dieksekusi!")
            print(f"  Entry: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Menempatkan order tertunda BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Ambil harga saat ini
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Tempatkan BUY LIMIT 20 pips di bawah harga saat ini
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Buat order BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Tidak digunakan untuk order tertunda
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order BUY LIMIT ditempatkan!")
            print(f"  Order: #{result.order}")
            print(f"  Harga: {limit_price:.5f}")
            print(f"  Saat ini: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Menempatkan order BUY STOP dengan kedaluwarsa

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Ambil harga saat ini
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Tempatkan BUY STOP 20 pips di atas harga saat ini
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Atur kedaluwarsa ke 1 jam dari sekarang
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Buat order BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order BUY STOP ditempatkan!")
            print(f"  Order: #{result.order}")
            print(f"  Harga: {stop_price:.5f}")
            print(f"  Kedaluwarsa: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Beberapa order dengan penanganan error

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Berhasil: {successful}, Gagal: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Order dengan logika retry

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # detik

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Order dieksekusi pada percobaan {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Harga: {result.price}")
                break
            else:
                print(f"[FAILED] Kode: {result.returned_code}")
                print(f"  Deskripsi: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Mencoba lagi dalam {retry_delay} detik...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Batas retry tercapai. Menyerah.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Lihat juga

* [OrderCheck](./order_check.md) - Memvalidasi order sebelum mengirim
* [OrderModify](./order_modify.md) - Memodifikasi order yang ada
* [OrderClose](./order_close.md) - Menutup posisi
* [OrderCalcMargin](./order_calc_margin.md) - Menghitung margin yang dibutuhkan
* [OrderCalcProfit](./order_calc_profit.md) - Menghitung potensi keuntungan/kerugian
