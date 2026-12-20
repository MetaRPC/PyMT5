# MT5Service - Ikhtisar API Tingkat Menengah

---

## ⚠️ Pemahaman Penting

**MT5Service adalah middleware arsitektur** - ia berada di antara MT5Account (protobuf gRPC) dan MT5Sugar (logika bisnis).

### Arsitektur Tiga Lapisan:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Logika bisnis, pola siap pakai, operasi satu baris       │
└────────────────────┬─────────────────────────────────────┘
                     │  memakai metode Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← Anda di sini                    │
│ Membongkar protobuf menjadi dataclass                    │
│ (sebagian metode menambah nilai, sebagian pass-through)  │
└────────────────────┬─────────────────────────────────────┘
                     │  memanggil metode Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Panggilan gRPC langsung, mengembalikan objek protobuf Data│
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     Terminal MT5
```

### Pemeriksaan Realitas Nilai

**Tidak semua metode MT5Service menambah nilai yang sama:**

- ✅ **Nilai TINGGI/SANGAT TINGGI** - Pembongkaran protobuf kompleks + konversi dataclass

- ⚪ **Nilai SEDANG/RENDAH** - Ekstraksi field protobuf sederhana

- ⚪ **TIDAK ADA nilai** - Pass-through langsung (`return await account.method()` atau `yield data`)

**Wawasan utama:** MT5Service ada terutama untuk **kebutuhan arsitektur MT5Sugar**. Untuk penggunaan langsung, evaluasi nilai pemrosesan aktual setiap metode.

---

## Navigasi Cepat - Ikhtisar Bagian

### [1. Account Information](./1.%20Account_Information.md)

**4 metode** - Saldo/equity/margin/leverage akun

- ✅ 1 nilai TINGGI: `get_account_summary()` - mengagregasi 5 panggilan RPC + konversi datetime

- ⚪ 3 nilai TIDAK ADA: Wrapper pass-through sederhana untuk konsistensi arsitektur

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 metode** - Properti simbol, kuotasi, kondisi trading

- ✅ 9 metode punya nilai - MT5Account mengembalikan protobuf Data yang perlu dibongkar (SANGAT TINGGI hingga RENDAH)
- ⚪ 4 metode nilai TIDAK ADA - Pass-through langsung untuk konsistensi arsitektur

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 metode** - Posisi terbuka, order tertunda, riwayat

- ✅ 1 nilai SEDANG: `get_opened_tickets()` - mengonversi protobuf repeated → list Python

- ⚪ 1 nilai RENDAH: Pembongkaran sederhana

- ⚪ 3 nilai TIDAK ADA: Pass-through langsung

### [4. Market Depth](./4.%20Market_Depth.md)

**3 metode** - Kuotasi Level II, order book (DOM)

- ✅ 1 nilai TINGGI: `get_market_depth()` - mengonversi protobuf repeated → List[BookInfo]

- ⚪ 2 nilai SEDANG: Pembongkaran bool sederhana

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 metode** - Eksekusi order, perhitungan margin

- ✅ 1 nilai SANGAT TINGGI: `check_order()` - mengekstrak struktur protobuf bersarang dalam

- ✅ 2 nilai TINGGI: `place_order()`, `modify_order()` - meratakan 10 field → dataclass

- ⚪ 3 nilai RENDAH: Ekstraksi satu field sederhana

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 async generator** - Tick, trade, keuntungan real-time

- ✅ 1 nilai TINGGI: `stream_ticks()` - konversi datetime + pembuatan dataclass

- ⚪ 4 nilai TIDAK ADA: Pass-through langsung (`yield data`)

---

## Semua 36 Metode - Dikelompokkan Berdasarkan Nilai

### ✅ Metode yang Layak Dipakai Langsung

**Nilai SANGAT TINGGI** (1 metode):

- `check_order()` - Mengekstrak `mql_trade_check_result` yang bersarang dalam → OrderCheckResult

**Nilai TINGGI** (7 metode):

- `get_account_summary()` - Mengagregasi 5 panggilan RPC + konversi datetime
- `get_symbol_params_many()` - Mengagregasi 17 field + membongkar list protobuf
- `get_symbol_tick()` - Unix timestamp → datetime + membongkar 8 field
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Meratakan 10 field protobuf → OrderResult dataclass
- `modify_order()` - Meratakan 10 field protobuf → OrderResult dataclass
- `get_market_depth()` - Mengonversi protobuf repeated → List[BookInfo] dataclass
- `stream_ticks()` - Mengonversi protobuf Timestamp → datetime + SymbolTick dataclass

**Nilai SEDANG** (3 metode):

- `get_symbol_margin_rate()` - Membongkar protobuf + membuat dataclass
- `get_opened_tickets()` - Mengonversi protobuf repeated → list Python
- `subscribe_market_depth()` - Membongkar `data.opened_successfully` dari protobuf
- `unsubscribe_market_depth()` - Membongkar `data.closed_successfully` dari protobuf

### ⚪ Metode dengan Nilai Minimal/Tidak Ada

**Nilai RENDAH** (8 metode) - Ekstraksi satu field sederhana:

- `get_symbols_total()` - Membongkar `data.total`
- `get_symbol_double()` - Membongkar `data.value`
- `get_symbol_integer()` - Membongkar `data.value`
- `get_symbol_string()` - Membongkar `data.value`
- `get_positions_total()` - Membongkar `data.total_positions`
- `close_order()` - Membongkar `data.returned_code`
- `calculate_margin()` - Membongkar `data.margin`
- `calculate_profit()` - Membongkar `data.profit`

**Nilai TIDAK ADA** (18 metode) - Pass-through langsung:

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

## Kapan Memakai MT5Service vs MT5Account

### Pakai MT5Service Saat:

- ✅ Metode menambah nilai signifikan (TINGGI/SANGAT TINGGI dari daftar di atas)
- ✅ Anda butuh API yang lebih bersih daripada protobuf (konversi datetime, dataclass)
- ✅ Bekerja dengan MT5Sugar (persyaratan arsitektur)

### Pakai MT5Account Langsung Saat:

- Metode punya nilai TIDAK ADA/RENDAH (pass-through langsung atau pembongkaran sederhana)
- Butuh kontrol penuh atas struktur protobuf
- Performa kritis (menghindari lapisan tambahan)
- Metode tidak tersedia di MT5Service

**Mengakses MT5Account dari MT5Service:**

```python
account = service.get_account()
# Sekarang panggil metode tingkat rendah langsung
```

---

## Pola Penggunaan

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Klien gRPC tingkat rendah
from pymt5.mt5_service import MT5Service  # Wrapper tingkat menengah
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Buat MT5Account (klien gRPC tingkat rendah)
    account = MT5Account(
        user=12345678,  # nomor login MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID opsional untuk instance terminal
    )

    # 2. Hubungkan ke server MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # nama server/cluster broker MT5
        base_chart_symbol="EURUSD",  # simbol untuk inisialisasi chart
        timeout_seconds=120
    )

    # 3. Bungkus dalam MT5Service (tingkat menengah)
    service = MT5Service(account)

    # 4. Pakai metode bernilai TINGGI
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Untuk metode bernilai TIDAK ADA, pertimbangkan memanggil Account langsung
    # Alih-alih: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Panggilan langsung: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Tutup koneksi saat selesai
    await account.disconnect()

asyncio.run(main())
```

---

## Indeks Lengkap Metode

### 1. Account Information (4 metode)

**Ikhtisar:** [Account_Information.md](./1.%20Account_Information.md)

| Metode | Nilai | Apa yang Dilakukan |
|--------|-------|--------------|
| `get_account_summary()` | ✅ TINGGI | Mengagregasi 5 panggilan RPC + konversi datetime |
| `get_account_double()` | ⚪ TIDAK ADA | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ TIDAK ADA | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ TIDAK ADA | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 metode)

**Ikhtisar:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metode | Nilai | Apa yang Dilakukan |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ SANGAT TINGGI | Mengagregasi 17 field + membongkar list protobuf |
| `get_symbol_tick()` | ✅ TINGGI | Unix timestamp → datetime + membongkar 8 field |
| `get_symbol_session_quote()` | ✅ TINGGI | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ TINGGI | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ SEDANG | Membongkar protobuf + membuat dataclass |
| `get_symbols_total()` | ⚪ RENDAH | Membongkar `data.total` dari protobuf |
| `get_symbol_double()` | ⚪ RENDAH | Membongkar `data.value` dari protobuf |
| `get_symbol_integer()` | ⚪ RENDAH | Membongkar `data.value` dari protobuf |
| `get_symbol_string()` | ⚪ RENDAH | Membongkar `data.value` dari protobuf |
| `symbol_exist()` | ⚪ TIDAK ADA | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ TIDAK ADA | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ TIDAK ADA | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ TIDAK ADA | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 metode)

**Ikhtisar:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metode | Nilai | Apa yang Dilakukan |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ SEDANG | Mengonversi protobuf repeated → list Python |
| `get_positions_total()` | ⚪ RENDAH | Membongkar `data.total_positions` dari protobuf |
| `get_opened_orders()` | ⚪ TIDAK ADA | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ TIDAK ADA | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ TIDAK ADA | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 metode)

**Ikhtisar:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metode | Nilai | Apa yang Dilakukan |
|--------|-------|--------------|
| `get_market_depth()` | ✅ TINGGI | Mengonversi protobuf repeated → List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ SEDANG | Membongkar `data.opened_successfully` dari protobuf |
| `unsubscribe_market_depth()` | ⚪ SEDANG | Membongkar `data.closed_successfully` dari protobuf |

---

### 5. Trading Operations (6 metode)

**Ikhtisar:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metode | Nilai | Apa yang Dilakukan |
|--------|-------|--------------|
| `check_order()` | ✅ SANGAT TINGGI | Mengekstrak `mql_trade_check_result` yang bersarang dalam → OrderCheckResult (8 field) |
| `place_order()` | ✅ TINGGI | Meratakan 10 field protobuf → OrderResult dataclass |
| `modify_order()` | ✅ TINGGI | Meratakan 10 field protobuf → OrderResult dataclass |
| `close_order()` | ⚪ RENDAH | Membongkar `data.returned_code` dari protobuf → int |
| `calculate_margin()` | ⚪ RENDAH | Membongkar `data.margin` dari protobuf → float |
| `calculate_profit()` | ⚪ RENDAH | Membongkar `data.profit` dari protobuf → float |

---

### 6. Streaming Methods (5 async generator)

**Ikhtisar:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metode | Nilai | Apa yang Dilakukan |
|--------|-------|--------------|
| `stream_ticks()` | ✅ TINGGI | Mengonversi protobuf Timestamp → datetime + membuat SymbolTick dataclass (8 field) |
| `stream_trade_updates()` | ⚪ TIDAK ADA | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ TIDAK ADA | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ TIDAK ADA | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ TIDAK ADA | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Praktik Terbaik

### 1. Pakai Metode Bernilai TINGGI

```python
# BAIK - pakai metode yang menambah nilai nyata
summary = await service.get_account_summary()  # Mengagregasi 5 panggilan RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Mengagregasi 17 field
result = await service.check_order(request)  # Mengekstrak protobuf bersarang dalam

# PERTIMBANGKAN - untuk metode bernilai TIDAK ADA, panggil Account langsung
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Alih-alih: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validasi Operasi Trading

```python
# SELALU pakai check_order() sebelum place_order() - nilainya SANGAT TINGGI!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Sukses! Order: {result.order}")
```

### 3. Tangani Error

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. Pakai Cancellation Event untuk Stream

```python
import asyncio

cancel_event = asyncio.Event()

# Pakai stream_ticks() bernilai TINGGI
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time sudah berupa datetime!
    if should_stop:
        cancel_event.set()
```

---


**Pilih dengan bijak berdasarkan nilai pemrosesan aktual, bukan sekadar tingkat API!**
