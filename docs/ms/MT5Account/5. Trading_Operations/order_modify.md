# Ubah Suai Order atau Posisi

> **Permintaan:** Ubah suai Stop Loss, Take Profit, harga atau tempoh luput sesuatu order/posisi.

**Maklumat API:**

- **API Python:** `MT5Account.order_modify(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
- **Perkhidmatan gRPC:** `mt5_term_api.TradingHelper`
- **Takrifan Proto:** `OrderModify` (ditakrifkan dalam `mt5-term-api-trading-helper.proto`)
- **Enum dalam kaedah ini:** 1 enum dengan 4 pemalar (1 input)

### RPC

- **Perkhidmatan:** `mt5_term_api.TradingHelper`
- **Kaedah:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
- **Klien peringkat rendah (dijana):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Intipati sahaja

- **Apa itu:** Mengubah suai SL/TP, harga atau tempoh luput order/posisi sedia ada.
- **Mengapa anda memerlukannya:** Melaraskan tahap pengurusan risiko atau parameter pending order.
- **Tetapkan kepada sifar:** Guna 0 untuk membuang SL atau TP.

---

## 🎯 Tujuan

Gunakan kaedah ini untuk:

- Menambah atau mengubah suai tahap Stop Loss.
- Menambah atau mengubah suai tahap Take Profit.
- Menukar harga pending order.
- Mengemas kini masa luput order.
- Melaraskan trailing stops.
- Membuang SL/TP (tetapkan kepada 0).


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
        Mengubah suai order atau posisi sedia ada secara tak segerak.

        Returns:
            OrderModifyData: Balasan yang mengandungi maklumat order/dagangan yang dikemas kini.
        """
```

**Mesej permintaan:**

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

| Parameter | Jenis | Penerangan |
|---|---|---|
| `request` | `OrderModifyRequest` | Permintaan pengubahsuaian (lihat medan di atas) |
| `deadline` | `Optional[datetime]` | Had masa untuk operasi (pilihan) |
| `cancellation_event` | `Optional[asyncio.Event]` | Acara untuk membatalkan permintaan (pilihan) |

---

## ⬆️ Output

Mengembalikan objek `OrderModifyData`.

**Medan OrderModifyData:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `returned_code` | `int32` | Kod pulangan (10009 = berjaya) |
| `returned_string_code` | `string` | Kod pulangan dalam format rentetan |
| `returned_code_description` | `string` | Penerangan kod pulangan |
| `deal` | `uint64` | Ticket dagangan (jika dilaksanakan) |
| `order` | `uint64` | Ticket order |
| `volume` | `double` | Volume |
| `price` | `double` | Harga pelaksanaan |
| `bid` | `double` | Harga Bid semasa |
| `ask` | `double` | Harga Ask semasa |
| `comment` | `string` | Komen broker |
| `request_id` | `uint64` | ID permintaan |
| `ret_code_external` | `uint32` | Kod pulangan luaran |

---

## 🧱 Enum berkaitan (daripada proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Digunakan dalam `OrderModifyRequest` untuk menentukan jenis masa luput.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `TMT5_ORDER_TIME_GTC` | 0 | Sah sehingga dibatalkan |
| `TMT5_ORDER_TIME_DAY` | 1 | Sah sehingga akhir hari dagangan semasa |
| `TMT5_ORDER_TIME_SPECIFIED` | 2 | Sah sehingga tarikh yang ditetapkan |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Sah sehingga hari yang ditetapkan |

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

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OrderModify - Cara ia berfungsi](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Nota dan petua

- **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina terhadap ralat gRPC sementara, dengan penyambungan semula automatik melalui `execute_with_reconnect`.
- **Sifar untuk membuang:** Tetapkan `stop_loss=0` atau `take_profit=0` untuk membuangnya.
- **Kekalkan satu tahap:** Oleh sebab 0 membuang tahap tersebut, untuk mengubah satu dan mengekalkan yang lain, hantar semula nilai semasa tahap yang ingin dikekalkan (baca ia daripada `opened_orders().position_infos`).
- **Tickets:** Untuk posisi, gunakan ticket posisi; untuk pending order, ticket order. `deal` daripada `order_send` bukan, dengan sendirinya, ticket posisi.
- **Pending order:** Boleh mengubah suai harga dan tempoh luput pending order.
- **Posisi market:** Hanya SL/TP boleh diubah suai untuk posisi market.
- **Jarak minimum:** Broker menguatkuasakan jarak minimum daripada harga semasa untuk SL/TP.
- **Freeze level:** Tidak boleh mengubah suai order yang terlalu dekat dengan harga market (tetapan broker).

---

## 🔗 Contoh penggunaan

### 1) Tambah Stop Loss pada posisi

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
        # Dapatkan harga semasa
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Tetapkan SL 50 pips di bawah harga semasa
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Ubah suai posisi untuk menambah SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 membuang TP (untuk mengekalkannya, hantar nilai semasanya)
            price=0         # Tidak digunakan untuk posisi market
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss ditambah pada {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Ubah suai kedua-dua SL dan TP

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
        # Dapatkan harga semasa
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
        print(f"[SUCCESS] SL/TP diubah suai!")
        print(f"  SL baharu: {new_sl:.5f}")
        print(f"  TP baharu: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Buang Stop Loss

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
        # Tetapkan SL kepada 0 untuk membuangnya
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Buang SL
            take_profit=0,   # 0 membuang TP (untuk mengekalkannya, hantar nilai semasanya)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss dibuang!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Ubah suai harga pending order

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
        # Dapatkan harga semasa
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Harga BUY LIMIT baharu (15 pips di bawah semasa)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket pending order
            stop_loss=0,
            take_profit=0,
            price=new_price  # Harga kemasukan baharu
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Harga pending order dikemas kini kepada {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Pelaksanaan trailing stop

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
            # Dapatkan harga semasa
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Kira SL baharu
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Kemas kini hanya jika SL baharu lebih tinggi (untuk BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL dikemas kini kepada {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Semak setiap saat

    except KeyboardInterrupt:
        print("\nTrailing stop dihentikan")

    finally:
        await account.channel.close()

# Trail stop 30 pips di belakang harga
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss pada titik pulang modal (Break-even)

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
        # Dapatkan butiran posisi
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Posisi #{ticket} tidak dijumpai")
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
            # Pindahkan SL ke titik pulang modal
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Tetapkan SL pada harga kemasukan
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL dipindahkan ke harga kemasukan {entry_price:.5f}")
            print(f"  Keuntungan semasa: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Keuntungan {profit_pips:.1f} pips < pencetus {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Pindah ke titik pulang modal apabila keuntungan mencapai 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Lihat juga

- [OrderSend](./order_send.md) - Buka posisi.
- [OrderClose](./order_close.md) - Tutup posisi.
- [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Dapatkan butiran posisi.
