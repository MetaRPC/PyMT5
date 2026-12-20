# MT5Service - Gambaran Keseluruhan API Peringkat Pertengahan

---

## ⚠️ Pemahaman Kritikal

**MT5Service ialah middleware seni bina** - ia terletak antara MT5Account (protobuf gRPC) dan MT5Sugar (logik perniagaan).

### Seni Bina Tiga Lapisan:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  TINGGI                                      │
│ Logik perniagaan, corak sedia, operasi satu baris        │
└────────────────────┬─────────────────────────────────────┘
                     │  guna kaedah Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  PERTENGAHAN     ← anda di sini            │
│ Membuka protobuf ke dalam dataclass                      │
│ (sesetengah kaedah menambah nilai, sesetengah terus-lalu)│
└────────────────────┬─────────────────────────────────────┘
                     │  memanggil kaedah Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  RENDAH                                    │
│ Panggilan gRPC terus, mengembalikan objek protobuf Data  │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     Terminal MT5
```

### Semakan Realiti Nilai

**Tidak semua kaedah MT5Service menambah nilai yang sama:**

- ✅ **Nilai TINGGI/SANGAT TINGGI** - Pembukaan protobuf kompleks + penukaran dataclass

- ⚪ **Nilai SEDERHANA/RENDAH** - Pengekstrakan medan protobuf ringkas

- ⚪ **Nilai TIADA** - Terus-lalu secara langsung (`return await account.method()` atau `yield data`)

**Pandangan utama:** MT5Service wujud terutamanya untuk **keperluan seni bina MT5Sugar**. Untuk penggunaan langsung, nilaikan nilai pemprosesan sebenar setiap kaedah.

---

## Navigasi Pantas - Gambaran Keseluruhan Bahagian

### [1. Maklumat Akaun](./1.%20Account_Information.md)

**4 kaedah** - Baki/Equity/margin/leveraj akaun

- ✅ 1 nilai TINGGI: `get_account_summary()` - mengagregat 5 panggilan RPC + penukaran datetime

- ⚪ 3 nilai TIADA: Pembalut terus-lalu ringkas untuk konsistensi seni bina

### [2. Maklumat Simbol](./2.%20Symbol_Information.md)

**13 kaedah** - Sifat simbol, sebut harga, syarat dagangan

- ✅ 9 kaedah mempunyai nilai - MT5Account mengembalikan protobuf Data yang perlu dibuka (SANGAT TINGGI hingga RENDAH)
- ⚪ 4 kaedah nilai TIADA - Terus-lalu secara langsung untuk konsistensi seni bina

### [3. Posisi & Order](./3.%20Positions_Orders.md)

**5 kaedah** - Posisi terbuka, pending order, sejarah

- ✅ 1 nilai SEDERHANA: `get_opened_tickets()` - menukar protobuf repeated → senarai Python

- ⚪ 1 nilai RENDAH: Pembukaan ringkas

- ⚪ 3 nilai TIADA: Terus-lalu secara langsung

### [4. Market Depth](./4.%20Market_Depth.md)

**3 kaedah** - Sebut harga Level II, buku order (DOM)

- ✅ 1 nilai TINGGI: `get_market_depth()` - menukar protobuf repeated → List[BookInfo]

- ⚪ 2 nilai SEDERHANA: Pembukaan bool ringkas

### [5. Operasi Dagangan](./5.%20Trading_Operations.md)

**6 kaedah** - Pelaksanaan order, pengiraan margin

- ✅ 1 nilai SANGAT TINGGI: `check_order()` - mengekstrak struktur protobuf bersarang dalam

- ✅ 2 nilai TINGGI: `place_order()`, `modify_order()` - meratakan 10 medan → dataclass

- ⚪ 3 nilai RENDAH: Pengekstrakan medan tunggal ringkas

### [6. Kaedah Penstriman](./6.%20Streaming_Methods.md)

**5 penjana async** - Tick, dagangan, keuntungan masa nyata

- ✅ 1 nilai TINGGI: `stream_ticks()` - penukaran datetime + penciptaan dataclass

- ⚪ 4 nilai TIADA: Terus-lalu secara langsung (`yield data`)

---

## Kesemua 36 Kaedah - Dikumpulkan Mengikut Nilai

### ✅ Kaedah Berbaloi Digunakan Secara Langsung

**Nilai SANGAT TINGGI** (1 kaedah):

- `check_order()` - Mengekstrak `mql_trade_check_result` bersarang dalam → OrderCheckResult

**Nilai TINGGI** (7 kaedah):

- `get_account_summary()` - Mengagregat 5 panggilan RPC + penukaran datetime
- `get_symbol_params_many()` - Mengagregat 17 medan + membuka senarai protobuf
- `get_symbol_tick()` - Unix timestamp → datetime + membuka 8 medan
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Meratakan 10 medan protobuf → dataclass OrderResult
- `modify_order()` - Meratakan 10 medan protobuf → dataclass OrderResult
- `get_market_depth()` - Menukar protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` - Menukar protobuf Timestamp → datetime + dataclass SymbolTick

**Nilai SEDERHANA** (3 kaedah):

- `get_symbol_margin_rate()` - Membuka protobuf + mencipta dataclass
- `get_opened_tickets()` - Menukar protobuf repeated → senarai Python
- `subscribe_market_depth()` - Membuka `data.opened_successfully` daripada protobuf
- `unsubscribe_market_depth()` - Membuka `data.closed_successfully` daripada protobuf

### ⚪ Kaedah dengan Nilai Minimum/Tiada

**Nilai RENDAH** (8 kaedah) - Pengekstrakan medan tunggal ringkas:

- `get_symbols_total()` - Membuka `data.total`
- `get_symbol_double()` - Membuka `data.value`
- `get_symbol_integer()` - Membuka `data.value`
- `get_symbol_string()` - Membuka `data.value`
- `get_positions_total()` - Membuka `data.total_positions`
- `close_order()` - Membuka `data.returned_code`
- `calculate_margin()` - Membuka `data.margin`
- `calculate_profit()` - Membuka `data.profit`

**Nilai TIADA** (18 kaedah) - Terus-lalu secara langsung:

- `get_account_double()` - Hanya memanggil `account.account_info_double()`
- `get_account_integer()` - Hanya memanggil `account.account_info_integer()`
- `get_account_string()` - Hanya memanggil `account.account_info_string()`
- `symbol_exist()` - Hanya memanggil `account.symbol_exist()`
- `get_symbol_name()` - Hanya memanggil `account.symbol_name()`
- `symbol_select()` - Hanya memanggil `account.symbol_select()`
- `is_symbol_synchronized()` - Hanya memanggil `account.symbol_is_synchronized()`
- `get_opened_orders()` - Hanya memanggil `account.opened_orders()`
- `get_order_history()` - Hanya memanggil `account.order_history()`
- `get_positions_history()` - Hanya memanggil `account.positions_history()`
- `stream_trade_updates()` - Hanya `yield data`
- `stream_position_profits()` - Hanya `yield data`
- `stream_opened_tickets()` - Hanya `yield data`
- `stream_transactions()` - Hanya `yield data`

---

## Bila Menggunakan MT5Service vs MT5Account

### Gunakan MT5Service Apabila:

- ✅ Kaedah menambah nilai yang ketara (TINGGI/SANGAT TINGGI daripada senarai di atas)
- ✅ Anda perlukan API yang lebih bersih daripada protobuf (penukaran datetime, dataclass)
- ✅ Bekerja dengan MT5Sugar (keperluan seni bina)

### Gunakan MT5Account Secara Langsung Apabila:

- Kaedah mempunyai nilai TIADA/RENDAH (terus-lalu secara langsung atau pembukaan ringkas)
- Perlukan kawalan penuh atas struktur protobuf
- Prestasi kritikal (elakkan lapisan tambahan)
- Kaedah tidak tersedia dalam MT5Service

**Akses MT5Account daripada MT5Service:**

```python
account = service.get_account()
# Kini panggil kaedah peringkat rendah secara langsung
```

---

## Corak Penggunaan

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Klien gRPC peringkat rendah
from pymt5.mt5_service import MT5Service  # Pembalut peringkat pertengahan
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Cipta MT5Account (klien gRPC peringkat rendah)
    account = MT5Account(
        user=12345678,  # nombor log masuk MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # lalai "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID pilihan untuk contoh terminal
    )

    # 2. Sambung ke pelayan MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # nama pelayan/kluster broker MT5
        base_chart_symbol="EURUSD",  # simbol untuk pemulaan carta
        timeout_seconds=120
    )

    # 3. Balut dalam MT5Service (peringkat pertengahan)
    service = MT5Service(account)

    # 4. Guna kaedah bernilai TINGGI
    summary = await service.get_account_summary()
    print(f"Baki: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Untuk kaedah bernilai TIADA, pertimbangkan memanggil Account secara langsung
    # Daripada: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Panggilan langsung: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Tutup sambungan apabila selesai
    await account.disconnect()

asyncio.run(main())
```

---

## Indeks Kaedah Lengkap

### 1. Maklumat Akaun (4 kaedah)

**Gambaran Keseluruhan:** [Account_Information.md](./1.%20Account_Information.md)

| Kaedah | Nilai | Apa Yang Dilakukannya |
|--------|-------|--------------|
| `get_account_summary()` | ✅ TINGGI | Mengagregat 5 panggilan RPC + penukaran datetime |
| `get_account_double()` | ⚪ TIADA | Terus-lalu: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ TIADA | Terus-lalu: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ TIADA | Terus-lalu: `return await account.account_info_string()` |

---

### 2. Maklumat Simbol (13 kaedah)

**Gambaran Keseluruhan:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Kaedah | Nilai | Apa Yang Dilakukannya |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ SANGAT TINGGI | Mengagregat 17 medan + membuka senarai protobuf |
| `get_symbol_tick()` | ✅ TINGGI | Unix timestamp → datetime + membuka 8 medan |
| `get_symbol_session_quote()` | ✅ TINGGI | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ TINGGI | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ SEDERHANA | Membuka protobuf + mencipta dataclass |
| `get_symbols_total()` | ⚪ RENDAH | Membuka `data.total` daripada protobuf |
| `get_symbol_double()` | ⚪ RENDAH | Membuka `data.value` daripada protobuf |
| `get_symbol_integer()` | ⚪ RENDAH | Membuka `data.value` daripada protobuf |
| `get_symbol_string()` | ⚪ RENDAH | Membuka `data.value` daripada protobuf |
| `symbol_exist()` | ⚪ TIADA | Terus-lalu: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ TIADA | Terus-lalu: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ TIADA | Terus-lalu: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ TIADA | Terus-lalu: `return await account.symbol_is_synchronized()` |

---

### 3. Posisi & Order (5 kaedah)

**Gambaran Keseluruhan:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Kaedah | Nilai | Apa Yang Dilakukannya |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ SEDERHANA | Menukar protobuf repeated → senarai Python |
| `get_positions_total()` | ⚪ RENDAH | Membuka `data.total_positions` daripada protobuf |
| `get_opened_orders()` | ⚪ TIADA | Terus-lalu: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ TIADA | Terus-lalu: `return await account.order_history()` |
| `get_positions_history()` | ⚪ TIADA | Terus-lalu: `return await account.positions_history()` |

---

### 4. Market Depth (3 kaedah)

**Gambaran Keseluruhan:** [Market_Depth.md](./4.%20Market_Depth.md)

| Kaedah | Nilai | Apa Yang Dilakukannya |
|--------|-------|--------------|
| `get_market_depth()` | ✅ TINGGI | Menukar protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ SEDERHANA | Membuka `data.opened_successfully` daripada protobuf |
| `unsubscribe_market_depth()` | ⚪ SEDERHANA | Membuka `data.closed_successfully` daripada protobuf |

---

### 5. Operasi Dagangan (6 kaedah)

**Gambaran Keseluruhan:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Kaedah | Nilai | Apa Yang Dilakukannya |
|--------|-------|--------------|
| `check_order()` | ✅ SANGAT TINGGI | Mengekstrak `mql_trade_check_result` bersarang dalam → OrderCheckResult (8 medan) |
| `place_order()` | ✅ TINGGI | Meratakan 10 medan protobuf → dataclass OrderResult |
| `modify_order()` | ✅ TINGGI | Meratakan 10 medan protobuf → dataclass OrderResult |
| `close_order()` | ⚪ RENDAH | Membuka `data.returned_code` daripada protobuf → int |
| `calculate_margin()` | ⚪ RENDAH | Membuka `data.margin` daripada protobuf → float |
| `calculate_profit()` | ⚪ RENDAH | Membuka `data.profit` daripada protobuf → float |

---

### 6. Kaedah Penstriman (5 penjana async)

**Gambaran Keseluruhan:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Kaedah | Nilai | Apa Yang Dilakukannya |
|--------|-------|--------------|
| `stream_ticks()` | ✅ TINGGI | Menukar protobuf Timestamp → datetime + mencipta dataclass SymbolTick (8 medan) |
| `stream_trade_updates()` | ⚪ TIADA | Terus-lalu: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ TIADA | Terus-lalu: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ TIADA | Terus-lalu: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ TIADA | Terus-lalu: `async for data in account.on_trade_transaction(): yield data` |

---

## Amalan Terbaik

### 1. Guna Kaedah Bernilai TINGGI

```python
# BAIK - guna kaedah yang menambah nilai sebenar
summary = await service.get_account_summary()  # Mengagregat 5 panggilan RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Mengagregat 17 medan
result = await service.check_order(request)  # Mengekstrak protobuf bersarang dalam

# PERTIMBANGKAN - untuk kaedah bernilai TIADA, panggil Account secara langsung
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Daripada: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Sahkan Operasi Dagangan

```python
# SENTIASA guna check_order() sebelum place_order() - ia bernilai SANGAT TINGGI!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Berjaya! Order: {result.order}")
```

### 3. Kendalikan Error

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. Guna Event Pembatalan untuk Stream

```python
import asyncio

cancel_event = asyncio.Event()

# Guna stream_ticks() bernilai TINGGI
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time sudah pun datetime!
    if should_stop:
        cancel_event.set()
```

---


**Pilih dengan bijak berdasarkan nilai pemprosesan sebenar, bukan hanya peringkat API!**
