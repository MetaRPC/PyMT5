# Hitung Potensi Keuntungan/Kerugian

> **Permintaan:** Hitung potensi keuntungan atau kerugian untuk operasi trade yang direncanakan.

**Informasi API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradeFunctions`
* **Definisi Proto:** `OrderCalcProfit` (didefinisikan di `mt5-term-api-trade-functions.proto`)
* **Enum di metode ini:** 1 enum dengan 9 konstanta (1 input)

### RPC

* **Layanan:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Klien tingkat rendah (dihasilkan):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Yang penting saja

* **Apa itu.** Menghitung potensi keuntungan/kerugian untuk sebuah trade tanpa mengeksekusinya.
* **Mengapa Anda membutuhkannya.** Merencanakan trade, menghitung rasio risk/reward, penentuan ukuran posisi.
* **Mata uang akun.** Mengembalikan keuntungan/kerugian dalam mata uang akun Anda (USD, EUR, dll.).

---

## 🎯 Tujuan

Gunakan untuk:

* Menghitung keuntungan/kerugian sebelum membuka trade
* Menentukan rasio risk/reward
* Merencanakan strategi keluar
* Membandingkan profitabilitas antar simbol
* Menghitung nilai pip untuk berbagai ukuran lot
* Proyeksi keuntungan/kerugian portofolio

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**[OrderCalcProfit - Cara kerjanya](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Menghitung potensi keuntungan/kerugian untuk operasi trade yang direncanakan.

        Returns:
            OrderCalcProfitData: Potensi keuntungan/kerugian dalam mata uang akun.
        """
```

**Pesan permintaan:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Permintaan kalkulasi keuntungan               |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

**Field OrderCalcProfitRequest:**

| Field         | Type                 | Description                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Tipe order (enum)                    |
| `symbol`      | `string`             | Nama simbol (mis., "EURUSD")         |
| `volume`      | `double`             | Volume trade dalam lots             |
| `open_price`  | `double`             | Harga masuk                          |
| `close_price` | `double`             | Harga keluar                         |

---

## ⬆️ Output

Mengembalikan objek `OrderCalcProfitData`.

**Field OrderCalcProfitData:**

| Field    | Type     | Description                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Keuntungan/kerugian dalam mata uang akun (negatif = kerugian) |

---

## 🧱 Enum terkait (dari proto)

### `ENUM_ORDER_TYPE_TF`

Digunakan di `OrderCalcProfitRequest` untuk menentukan tipe order.

| Constant Name            | Value | Description                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Order market buy                     |
| `ORDER_TYPE_TF_SELL`        | 1     | Order market sell                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Order tertunda buy limit             |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Order tertunda sell limit            |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Order tertunda buy stop              |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Order tertunda sell stop             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Order tertunda buy stop limit        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Order tertunda sell stop limit       |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Tutup dengan posisi berlawanan       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis via `execute_with_reconnect`.
* **Kode pengembalian:** Periksa `returned_code == 0` untuk keberhasilan (metode validasi menggunakan 0, bukan 10009).
* **Positif/Negatif:** Keuntungan positif = untung, keuntungan negatif = rugi.
* **Mata uang akun:** Hasil selalu dalam mata uang akun (USD, EUR, dll.).
* **Spread tidak termasuk:** Ini menghitung keuntungan teoretis - keuntungan aktual dapat berbeda karena spread dan komisi.
* **Gunakan untuk perencanaan:** Bagus untuk menghitung risk/reward sebelum memasuki trade.
* **Nilai pip:** Gunakan untuk menghitung berapa nilai 1 pip untuk ukuran lot Anda.

---

## 🔗 Contoh penggunaan

### 1) Hitung keuntungan untuk trade BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Hitung keuntungan untuk BUY 0.10 lots EURUSD
        # Masuk: 1.10000, Keluar: 1.10100 (keuntungan 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Masuk: 1.10000")
        print(f"  Keluar: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Keuntungan: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Hitung kerugian untuk trade SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Hitung kerugian untuk SELL 0.01 lots EURUSD
        # Masuk: 1.10000, Keluar: 1.10050 (kerugian 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Harga bergerak melawan kita
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Masuk: 1.10000")
        print(f"  Keluar: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Kerugian: ${result.profit:.2f}")  # Akan negatif

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Hitung rasio risk/reward

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips
        take_profit = 1.10100  # TP 10 pips

        # Hitung potensi kerugian (mencapai SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Hitung potensi keuntungan (mencapai TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Risiko yang dihitung adalah 0; tidak dapat menghitung rasio R:R.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Masuk: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  Rasio R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Hitung nilai pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Hitung nilai 1 pip untuk 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Pergerakan 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Simbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Bandingkan profitabilitas antar simbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("Pergerakan pip yang sama (10 pips), ukuran lot yang sama (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Penentuan ukuran posisi berdasarkan risiko

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Risiko maksimum $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips

        # Uji berbagai ukuran lot untuk menemukan ukuran yang sesuai
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Volume: {volume} lots -> Risiko: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Bahkan volume minimum melebihi risiko maks ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Gunakan {recommended_size} lots untuk risiko maks ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Lihat juga

* [OrderCalcMargin](./order_calc_margin.md) - Hitung margin yang dibutuhkan
* [OrderCheck](./order_check.md) - Validasi order sebelum dikirim
* [OrderSend](./order_send.md) - Kirim order market atau order tertunda
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Dapatkan harga saat ini
