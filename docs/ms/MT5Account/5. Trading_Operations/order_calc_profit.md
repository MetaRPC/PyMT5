# Kira Keuntungan/Kerugian Berpotensi

> **Permintaan:** Kira keuntungan atau kerugian berpotensi bagi operasi trading yang dirancang.

**Maklumat API:**

- **API Python:** `MT5Account.order_calc_profit(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
- **Perkhidmatan gRPC:** `mt5_term_api.TradeFunctions`
- **Takrifan Proto:** `OrderCalcProfit` (ditakrifkan dalam `mt5-term-api-trade-functions.proto`)
- **Enum dalam kaedah ini:** 1 enum dengan 9 pemalar (1 parameter input)

### RPC

- **Perkhidmatan:** `mt5_term_api.TradeFunctions`
- **Kaedah:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
- **Klien peringkat rendah (dijana):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Intipati sahaja

- **Apa itu.** Mengira keuntungan atau kerugian berpotensi bagi dagangan tanpa melaksanakannya.
- **Mengapa anda memerlukannya.** Merancang dagangan, mengira nisbah risiko/ganjaran dan menentukan saiz posisi.
- **Mata wang akaun.** Mengembalikan keuntungan atau kerugian dalam mata wang akaun anda (USD, EUR, dll.).

---

## 🎯 Tujuan

Gunakannya untuk:

- Mengira keuntungan atau kerugian sebelum membuka dagangan.
- Menentukan nisbah risiko/ganjaran.
- Merancang strategi keluar.
- Membandingkan keuntungan antara simbol yang berbeza.
- Mengira nilai pip untuk saiz lot yang berbeza.
- Membuat unjuran keuntungan dan kerugian portfolio.

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris, dengan contoh, lihat:
**[OrderCalcProfit - Cara ia berfungsi](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        Mengira keuntungan atau kerugian berpotensi bagi operasi trading yang dirancang.

        Returns:
            OrderCalcProfitData: Keuntungan atau kerugian berpotensi dalam mata wang akaun.
        """
```

**Mesej permintaan:**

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

| Parameter | Jenis | Penerangan |
|---|---|---|
| `request` | `OrderCalcProfitRequest` | Permintaan pengiraan keuntungan |
| `deadline` | `Optional[datetime]` | Had masa operasi (pilihan) |
| `cancellation_event` | `Optional[asyncio.Event]` | Acara untuk membatalkan permintaan (pilihan) |

**Medan OrderCalcProfitRequest:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `order_type` | `ENUM_ORDER_TYPE_TF` | Jenis order (enum) |
| `symbol` | `string` | Nama simbol (cth., "EURUSD") |
| `volume` | `double` | Volume trading dalam lots |
| `open_price` | `double` | Harga kemasukan |
| `close_price` | `double` | Harga keluar |

---

## ⬆️ Output

Mengembalikan objek `OrderCalcProfitData`.

**Medan OrderCalcProfitData:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `profit` | `double` | Keuntungan atau kerugian dalam mata wang akaun (nilai negatif menunjukkan kerugian) |

---

## 🧱 Enum berkaitan (daripada proto)

### `ENUM_ORDER_TYPE_TF`

Digunakan dalam `OrderCalcProfitRequest` untuk menentukan jenis order.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `ORDER_TYPE_TF_BUY` | 0 | Order beli market |
| `ORDER_TYPE_TF_SELL` | 1 | Order jual market |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | Pending order Buy Stop |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | Pending order Sell Stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | Tutup melalui posisi bertentangan |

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


## 🧩 Nota dan petua

- **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terhadap ralat gRPC sementara melalui penyambungan semula automatik menerusi `execute_with_reconnect`.
- **Kod pulangan:** Semak bahawa `returned_code == 0` untuk mengesahkan kejayaan (kaedah pengesahan menggunakan 0, bukan 10009).
- **Nilai positif dan negatif:** Keuntungan positif mewakili untung; keuntungan negatif mewakili kerugian.
- **Mata wang akaun:** Hasil sentiasa dinyatakan dalam mata wang akaun (USD, EUR, dll.).
- **Spread tidak termasuk:** Kaedah ini mengira keuntungan teori; keuntungan sebenar mungkin berbeza disebabkan spread dan komisen.
- **Guna untuk perancangan:** Berguna untuk mengira risiko dan ganjaran sebelum membuka dagangan.
- **Nilai pip:** Gunakannya untuk mengira berapa nilai 1 pip untuk saiz lot yang dipilih.

---

## 🔗 Contoh penggunaan

### 1) Kira keuntungan untuk dagangan BUY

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
        # Kira keuntungan untuk dagangan BUY 0.10 lots EURUSD
        # Kemasukan: 1.10000, Keluar: 1.10100 (keuntungan 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Kemasukan: 1.10000")
        print(f"  Keluar: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Keuntungan: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Kira kerugian untuk dagangan SELL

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
        # Kira kerugian untuk dagangan SELL 0.01 lots EURUSD
        # Kemasukan: 1.10000, Keluar: 1.10050 (kerugian 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Harga bergerak menentang kita
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Kemasukan: 1.10000")
        print(f"  Keluar: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Kerugian: ${result.profit:.2f}")  # Akan menjadi nilai negatif

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Kira nisbah risiko/ganjaran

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

        # Kira kerugian berpotensi (jika SL dicapai)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Kira keuntungan berpotensi (jika TP dicapai)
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
            print("[WARNING] Risiko yang dikira ialah 0; nisbah R:R tidak dapat dikira.")
            return

        rr_ratio = reward / risk

        print(f"[ANALISIS RISIKO/GANJARAN]")
        print(f"  Kemasukan: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Ganjaran: ${reward:.2f})")
        print(f"  Nisbah R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Kira nilai pip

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
        # Kira nilai 1 pip untuk 0.10 lots EURUSD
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

### 5) Bandingkan keuntungan antara simbol yang berbeza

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
        print("Pergerakan harga yang sama (10 pips), saiz lot yang sama (0.10)")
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

### 6) Penentuan saiz posisi berdasarkan risiko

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

        # Uji saiz lot yang berbeza untuk mencari yang sesuai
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
            print(f"[WARNING] Walaupun volume minimum melebihi risiko maksimum ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Gunakan {recommended_size} lots untuk risiko maksimum ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Lihat juga

- [OrderCalcMargin](./order_calc_margin.md) - Kira margin yang diperlukan.
- [OrderCheck](./order_check.md) - Sahkan order sebelum menghantar.
- [OrderSend](./order_send.md) - Hantar order market atau pending order.
- [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Dapatkan harga semasa.
