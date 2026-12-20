# Modifikasi Order atau Posisi

> **Permintaan:** Modifikasi Stop Loss, Take Profit, price, atau kedaluwarsa dari sebuah order/posisi.

**Informasi API:**

* **Python API:** `MT5Account.order_modify(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradingHelper`
* **Definisi Proto:** `OrderModify` (didefinisikan di `mt5-term-api-trading-helper.proto`)
* **Enum di metode ini:** 1 enum dengan 4 konstanta (1 input)

### RPC

* **Layanan:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Klien tingkat rendah (dihasilkan):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Yang penting saja

* **Apa ini.** Memodifikasi SL/TP, price, atau kedaluwarsa dari order/posisi yang ada.
* **Mengapa Anda membutuhkannya.** Menyesuaikan level manajemen risiko atau parameter order tertunda.
* **Atur ke nol.** Gunakan 0 untuk menghapus SL atau TP.

---

## 🎯 Tujuan

Gunakan untuk:

* Menambah atau memodifikasi level Stop Loss
* Menambah atau memodifikasi level Take Profit
* Mengubah price order tertunda
* Memperbarui waktu kedaluwarsa order
* Menyesuaikan trailing stop
* Menghapus SL/TP (atur ke 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Memodifikasi order atau posisi yang ada secara asinkron.

        Mengembalikan:
            OrderModifyData: Balasan yang berisi info order/deal yang diperbarui.
        """
```

**Pesan permintaan:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Permintaan modifikasi (lihat field di atas)   |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

---

## ⬆️ Output

Mengembalikan objek `OrderModifyData`.

**Field OrderModifyData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Kode pengembalian (10009 = berhasil) |
| `returned_string_code`        | `string`  | Kode pengembalian dalam string       |
| `returned_code_description`   | `string`  | Deskripsi kode pengembalian          |
| `deal`                        | `uint64`  | Ticket deal (jika dieksekusi)        |
| `order`                       | `uint64`  | Ticket order                         |
| `volume`                      | `double`  | Volume                               |
| `price`                       | `double`  | Price eksekusi                       |
| `bid`                         | `double`  | Harga Bid saat ini                   |
| `ask`                         | `double`  | Harga Ask saat ini                   |
| `comment`                     | `string`  | Komentar broker                      |
| `request_id`                  | `uint64`  | ID permintaan                        |
| `ret_code_external`           | `uint32`  | Kode pengembalian eksternal          |

---

## 🧱 Enum terkait (dari proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Digunakan di `OrderModifyRequest` untuk menentukan tipe waktu kedaluwarsa.

| Constant Name                   | Value | Description                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Berlaku hingga dibatalkan            |
| `TMT5_ORDER_TIME_DAY`           | 1     | Berlaku hingga akhir hari trading saat ini |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Berlaku hingga tanggal yang ditentukan |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Berlaku hingga hari yang ditentukan  |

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


## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**[OrderModify - Cara kerjanya](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_with_reconnect`.
* **Nol untuk menghapus:** Atur `stop_loss=0` atau `take_profit=0` untuk menghapusnya.
* **Mempertahankan sebuah level:** Karena 0 menghapus level, untuk mengubah salah satu dan mempertahankan yang lain, kirim ulang nilai saat ini dari yang ingin Anda pertahankan (baca dari `opened_orders().position_infos`).
* **Ticket:** Untuk sebuah posisi gunakan ticket posisi; untuk sebuah order tertunda, ticket order. `deal` dari `order_send` dengan sendirinya bukanlah ticket posisi.
* **Order tertunda:** Dapat memodifikasi price dan kedaluwarsa order tertunda.
* **Posisi market:** Hanya dapat memodifikasi SL/TP untuk posisi market.
* **Jarak minimum:** Broker menerapkan jarak minimum dari price saat ini untuk SL/TP.
* **Freeze level:** Tidak dapat memodifikasi order yang terlalu dekat dengan price pasar (pengaturan broker).

---

## 🔗 Contoh penggunaan

### 1) Menambahkan Stop Loss ke posisi

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Atur SL 50 pips di bawah harga saat ini
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modifikasi posisi untuk menambah SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 menghapus TP (untuk mempertahankannya, kirim nilai saat ini)
            price=0         # Tidak digunakan untuk posisi market
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss ditambahkan di {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modifikasi SL dan TP sekaligus

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 pips (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP dimodifikasi!")
        print(f"  New SL: {new_sl:.5f}")
        print(f"  New TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Menghapus Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Atur SL ke 0 untuk menghapusnya
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Hapus SL
            take_profit=0,   # 0 menghapus TP (untuk mempertahankannya, kirim nilai saat ini)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss dihapus!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modifikasi price order tertunda

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Harga BUY LIMIT baru (15 pips di bawah harga saat ini)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket order tertunda
            stop_loss=0,
            take_profit=0,
            price=new_price  # Harga entry baru
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Price order tertunda diperbarui ke {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementasi trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Ambil harga saat ini
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Hitung SL baru
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Hanya perbarui jika SL baru lebih tinggi (untuk BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL diperbarui ke {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Periksa setiap detik

    except KeyboardInterrupt:
        print("\nTrailing stop dihentikan")

    finally:
        await account.channel.close()

# Trail stop 30 pips di belakang harga
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop loss break-even

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Ambil detail posisi
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Posisi #{ticket} tidak ditemukan")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Keuntungan dalam pips bergantung pada arah posisi
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Pindahkan SL ke breakeven
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Atur SL ke harga entry
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL dipindahkan ke entry price {entry_price:.5f}")
            print(f"  Current profit: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Profit {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Pindahkan ke breakeven saat keuntungan mencapai 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Lihat juga

* [OrderSend](./order_send.md) - Membuka posisi
* [OrderClose](./order_close.md) - Menutup posisi
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Mendapatkan detail posisi
