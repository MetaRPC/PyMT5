# Hantar order market atau pending order

> **Permintaan:** Hantar order market atau pending order ke pelayan trading.

**Maklumat API:**

- **API Python:** `MT5Account.order_send(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
- **Perkhidmatan gRPC:** `mt5_term_api.TradingHelper`
- **Takrifan Proto:** `OrderSend` (ditakrifkan dalam `mt5-term-api-trading-helper.proto`)
- **Enum dalam kaedah ini:** 2 enum dengan 13 pemalar (2 input)

### RPC

- **Perkhidmatan:** `mt5_term_api.TradingHelper`
- **Kaedah:** `OrderSend(OrderSendRequest) -> OrderSendReply`
- **Klien peringkat rendah (dijana):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Intipati sahaja

- **Apa itu:** Menghantar order market atau pending order ke pelayan trading MT5.
- **Mengapa anda memerlukannya:** Ia kaedah utama untuk membuka posisi dan meletakkan pending order.
- **Kod kejayaan:** Kod pulangan 10009 menunjukkan operasi berjaya dilaksanakan.

---

## 🎯 Tujuan

Gunakan kaedah ini untuk:

- Membuka posisi market (BUY atau SELL).
- Meletakkan pending order (LIMIT, STOP, STOP_LIMIT).
- Menetapkan tahap Stop Loss dan Take Profit.
- Menentukan tempoh luput order.
- Menambah komen dan nombor magic pada order.

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OrderSend - Cara ia berfungsi](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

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
        Menghantar order market atau pending order ke pelayan trading secara tak segerak.

        Returns:
            OrderSendData: Balasan dengan data pengesahan dagangan/order.
        """
```

**Mesej permintaan:**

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

| Parameter | Jenis | Penerangan |
|---|---|---|
| `request` | `OrderSendRequest` | Permintaan order (lihat medan di atas) |
| `deadline` | `Optional[datetime]` | Had masa untuk operasi (pilihan) |
| `cancellation_event` | `Optional[asyncio.Event]` | Acara untuk membatalkan permintaan (pilihan) |

---

## ⬆️ Output

Mengembalikan objek `OrderSendData`.

**Medan OrderSendData:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `returned_code` | `uint32` | Kod pulangan (10009 = kejayaan) |
| `deal` | `uint32` | Ticket dagangan (untuk order market) |
| `order` | `uint32` | Ticket order (untuk pending order) |
| `volume` | `double` | Volume dilaksanakan |
| `price` | `double` | Harga pelaksanaan |
| `bid` | `double` | Harga Bid semasa |
| `ask` | `double` | Harga Ask semasa |
| `comment` | `string` | Komen broker |
| `request_id` | `uint32` | ID permintaan |
| `ret_code_external` | `uint64` | Kod pulangan luaran |
| `returned_string_code` | `string` | Kod pulangan dalam bentuk rentetan |
| `returned_code_description` | `string` | Penerangan kod pulangan |

---

## 🧱 Enum berkaitan (daripada proto)

### `TMT5_ENUM_ORDER_TYPE`

Digunakan dalam `OrderSendRequest` untuk menentukan jenis order.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `TMT5_ORDER_TYPE_BUY` | 0 | Order beli market |
| `TMT5_ORDER_TYPE_SELL` | 1 | Order jual market |
| `TMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `TMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `TMT5_ORDER_TYPE_BUY_STOP` | 4 | Pending order Buy Stop |
| `TMT5_ORDER_TYPE_SELL_STOP` | 5 | Pending order Sell Stop |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `TMT5_ORDER_TYPE_CLOSE_BY` | 8 | Tutup melalui posisi bertentangan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Akses nilai enum
trading_pb2.TMT5_ORDER_TYPE_BUY              # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL             # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT        # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT       # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP         # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP        # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT   # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT  # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY         # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Digunakan dalam `OrderSendRequest` untuk menentukan jangka hayat order.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `TMT5_ORDER_TIME_GTC` | 0 | Sah sehingga dibatalkan |
| `TMT5_ORDER_TIME_DAY` | 1 | Sah sehingga akhir hari trading semasa |
| `TMT5_ORDER_TIME_SPECIFIED` | 2 | Sah sehingga tarikh yang ditentukan |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Sah sehingga hari yang ditentukan |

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

## 🧩 Nota dan petua

- **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina terhadap ralat gRPC sementara, dengan penyambungan semula automatik melalui `execute_with_reconnect`.
- **Kod pulangan:** Sentiasa semak `returned_code == 10009` untuk mengesahkan bahawa operasi berjaya dilaksanakan.
- **Market berbanding pending:** Guna operation 0 (BUY) atau 1 (SELL) untuk order market; guna kod lain untuk pending order.
- **Slippage:** Tetapkan nilai slippage yang sesuai untuk order market, membenarkan pergerakan harga.
- **Volume:** Volume dinyatakan dalam lots (contohnya, 0.01 = 1 micro lot).
- **SL/TP:** Boleh ditetapkan semasa penghantaran order atau diubah suai kemudian.
- **Nombor magic:** Guna `expert_id` untuk mengenal pasti order daripada EA anda.
- **Hasil (deal/order):** `order_send` mengembalikan `deal` (ID dagangan) dan `order` (ticket pending order). Untuk mengubah suai atau menutup **posisi** yang terhasil, jangan guna `deal` sebagai ticket posisi: dapatkan ticket dengan `opened_orders().position_infos`.
- **Pengesahan:** Guna `order_check` sebelum penghantaran untuk mengesahkan order.

---

## 🔗 Contoh penggunaan

### 1) Hantar order market BUY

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
        # Cipta permintaan order market BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,       # 0 untuk order market
            slippage=20,   # Slippage maksimum 20 points
            stop_loss=0,   # Tiada SL
            take_profit=0, # Tiada TP
            comment="Market BUY",
            expert_id=12345
        )

        # Hantar order
        result = await account.order_send(request)

        # Semak hasil
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order dilaksanakan!")
            print(f"  Dagangan: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Harga: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Penerangan: {result.returned_code_description}")
            print(f"  Komen: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Hantar order market dengan SL/TP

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
        # Dapatkan harga semasa dahulu
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Kira tahap SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips di bawah
        tp_price = current_ask + (50 * pip_size)  # 50 pips di atas

        # Cipta order BUY dengan SL/TP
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
            print(f"[SUCCESS] Order dengan SL/TP dilaksanakan!")
            print(f"  Masuk: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Letak pending order BUY LIMIT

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
        # Dapatkan harga semasa
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Letak BUY LIMIT 20 pips di bawah harga semasa
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Cipta order BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Tidak digunakan untuk pending order
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order BUY LIMIT diletakkan!")
            print(f"  Order: #{result.order}")
            print(f"  Harga: {limit_price:.5f}")
            print(f"  Semasa: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Letak order BUY STOP dengan tempoh luput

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
        # Dapatkan harga semasa
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Letak BUY STOP 20 pips di atas harga semasa
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Tetapkan tempoh luput kepada 1 jam dari sekarang
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Cipta order BUY STOP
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
            print(f"[SUCCESS] Order BUY STOP diletakkan!")
            print(f"  Order: #{result.order}")
            print(f"  Harga: {stop_price:.5f}")
            print(f"  Luput: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Berbilang order dengan pengendalian ralat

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
                    print(f"[OK] {symbol}: Dagangan #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Berjaya: {successful}, Gagal: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Order dengan logik cuba semula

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
    retry_delay = 1.0  # saat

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
            print(f"[CUBAAN {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Order dilaksanakan pada cubaan {attempt}!")
                print(f"  Dagangan: #{result.deal}")
                print(f"  Harga: {result.price}")
                break
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"  Penerangan: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Mencuba semula dalam {retry_delay} saat...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Cuba semula maksimum dicapai. Berputus asa.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Lihat juga

- [OrderCheck](./order_check.md) - Sahkan order sebelum menghantarnya.
- [OrderModify](./order_modify.md) - Ubah suai order sedia ada.
- [OrderClose](./order_close.md) - Tutup posisi.
- [OrderCalcMargin](./order_calc_margin.md) - Kira margin yang diperlukan.
- [OrderCalcProfit](./order_calc_profit.md) - Kira keuntungan/kerugian berpotensi.
