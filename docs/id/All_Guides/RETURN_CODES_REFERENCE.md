# Referensi Return Code MT5 (RetCode) - Python

## 🛡️ Apa itu RetCode?

**RetCode** (Return Code) adalah kode status yang dikembalikan terminal MT5 setelah mengeksekusi operasi trading. Kode ini menunjukkan keberhasilan atau alasan kegagalan.

RetCode **hanya muncul di metode trading** karena hanya operasi trading yang melewati broker dan dapat ditolak karena berbagai alasan (margin tidak cukup, harga tidak valid, pasar tutup, dll.).

### Contoh Cepat: Penanganan RetCode yang Benar

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Pasang order
result = await service.place_order(request)

# ✅ SELALU periksa returned_code secara eksplisit
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade berhasil! Order #{result.order}")
else:
    print(f"✗ Trade gagal: {get_retcode_message(result.returned_code)}")
    # Contoh: "Insufficient funds" (10019) atau "Market closed" (10018)
```

**Poin kunci:** Tidak ada exception = API bekerja, tetapi **periksa RetCode** untuk mengetahui apakah **trade berhasil**.

---

## Sumber RetCode

RetCode adalah **kode MQL5 standar** yang didefinisikan dalam dokumentasi resmi MetaQuotes:

**Dokumentasi MQL5**: [Kode Hasil Trade (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Kode-kode ini:

- **Terpadu di semua bahasa** (C#, Python, Java, Node.js, Go, PHP)
- **Terpadu dengan terminal MT5** - dikembalikan langsung dari server trading
- **Didefinisikan dalam protobuf** - dikembalikan sebagai field `uint32` `returned_code` dalam struktur hasil trading
- **Tersedia sebagai konstanta Python** - didefinisikan di `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Di Mana RetCode Digunakan dalam API?

RetCode dikembalikan dalam **semua operasi trading** yang memodifikasi posisi atau order:

### 1. OrderSend (Membuka Order)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Menggunakan Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order dibuka: #{ticket}")
except ApiError as e:
    # Periksa apakah ini error trade dengan RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Deskripsi: {e.mql_error_trade_description()}")

# Menggunakan Service API (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order dibuka! Ticket: {result.order}")
else:
    print(f"[X] Order gagal: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (Mengubah SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Menggunakan Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP berhasil diubah")
except ApiError as e:
    print(f"[X] Modifikasi gagal: {e.mql_error_trade_description()}")

# Menggunakan Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP berhasil diubah")
else:
    print(f"[X] Modifikasi gagal: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (Menutup Posisi)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Menggunakan Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Posisi ditutup")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posisi sudah ditutup")
    else:
        print(f"[X] Penutupan gagal: {e}")

# Menggunakan Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Posisi ditutup")
```

---

## 👁️ Mengapa RetCode Hanya di Metode Trading?

**Metode informasional** (mengambil harga, simbol, saldo) **TIDAK mengembalikan RetCode** karena:

- Mereka tidak melewati broker
- Mereka tidak dapat "ditolak" - entah data ada atau terjadi error gRPC
- Mereka bekerja dengan data terminal lokal

**Metode trading** mengembalikan RetCode karena:

- Permintaan dikirim ke broker via server trading
- Broker memvalidasi: margin, aturan simbol, jam trading, batas
- Broker dapat menolak permintaan karena puluhan alasan
- Setiap alasan memiliki kode uniknya sendiri

---

## Daftar RetCode Lengkap

### Kode Berhasil

| Kode | Konstanta Python | Deskripsi | Kapan Dikembalikan |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Permintaan berhasil diselesaikan** | Order market dibuka/ditutup |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Eksekusi sebagian** | Hanya sebagian volume yang dieksekusi |
| **10008** | `TRADE_RETCODE_PLACED` | **Order tertunda dipasang** | Order Limit/Stop dipasang |

### Kode Requote (Coba Ulang Direkomendasikan)

| Kode | Konstanta Python | Deskripsi | Aksi |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Harga berubah, coba ulang permintaan |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Harga berubah** | Mirip dengan requote, coba ulang |

**Fungsi helper:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Coba ulang dengan harga yang diperbarui
    pass
```

### ⚠️ Error Validasi Permintaan

| Kode | Konstanta Python | Deskripsi | Penyebab Umum |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Permintaan tidak valid** | Parameter salah |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume tidak valid** | Volume < MinVolume atau > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Harga tidak valid** | Harga tidak sesuai aturan simbol |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stops tidak valid** | SL/TP terlalu dekat dengan harga (periksa StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Kedaluwarsa tidak valid** | Waktu kedaluwarsa salah |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Tipe filling order tidak valid** | Tipe filling tidak diizinkan |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Tipe order tidak valid** | Tipe order dilarang untuk simbol |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volume penutupan tidak valid** | Volume penutupan melebihi volume posisi |

### 🚫 Pembatasan Trading

| Kode | Konstanta Python | Deskripsi | Alasan |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading dinonaktifkan** | Trading dinonaktifkan untuk simbol |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Pasar tutup** | Di luar jam trading |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading dinonaktifkan oleh server** | Server menonaktifkan auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading dinonaktifkan oleh klien** | Terminal menonaktifkan auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Hanya akun real** | Aksi tidak tersedia pada demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Hanya posisi long yang diizinkan** | Posisi short dilarang |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Hanya posisi short yang diizinkan** | Posisi long dilarang |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Hanya penutupan posisi yang diizinkan** | Membuka posisi baru dilarang |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Penutupan posisi hanya dengan aturan FIFO** | Aturan FIFO diberlakukan |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Posisi berlawanan dilarang** | Hedging dinonaktifkan |

### 💰 Batas Resource

| Kode | Konstanta Python | Deskripsi | Solusi |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Dana tidak cukup** | Periksa margin bebas |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Batas order tertunda** | Tutup beberapa order tertunda |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Batas volume** | Kurangi volume posisi |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Batas posisi** | Tutup beberapa posisi |

### 🔄 Masalah Teknis (Dapat Dicoba Ulang)

| Kode | Konstanta Python | Deskripsi | Dapat Dicoba Ulang |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Error pemrosesan** | Tidak |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout permintaan** | Ya |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Tidak ada kuotasi** | Ya |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Pembatasan laju** | Ya (dengan jeda) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Permintaan dikunci untuk pemrosesan** | Ya |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order atau posisi dibekukan** | Ya |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Tidak ada koneksi** | Ya |

**Fungsi helper:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Aman untuk dicoba ulang dengan exponential backoff
    await asyncio.sleep(2)
    # Coba ulang operasi...
```

### Manajemen State

| Kode | Konstanta Python | Deskripsi | Arti |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **State order berubah** | Order sudah diubah/ditutup |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Tidak ada perubahan** | Parameter baru = parameter saat ini |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Posisi ditutup** | Posisi tidak ada |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Order penutupan sudah ada** | Tidak dapat menutup lebih dari volume posisi |

### ❌ Kode Penolakan

| Kode | Konstanta Python | Deskripsi | Alasan |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Permintaan ditolak** | Broker menolak |
| **10007** | `TRADE_RETCODE_CANCEL` | **Permintaan dibatalkan** | Dibatalkan oleh trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktivasi order tertunda ditolak** | Aktivasi ditolak dan dibatalkan |

---

## Error Handler Terpusat (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 menyediakan modul penanganan error terpusat** yang menyederhanakan pekerjaan dengan RetCode.

Alih-alih memeriksa return code secara manual dan menulis pesan error Anda sendiri, Anda dapat menggunakan fungsi helper bawaan dari `package/MetaRpcMT5/helpers/errors.py`:

### Apa yang Ada di Dalamnya

Modul ini berisi:

- **Semua konstanta RetCode** (mis., `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Fungsi helper** untuk memeriksa return code (`is_retcode_success`, `is_retcode_requote`, dll.)

- **Pesan error yang mudah dibaca** untuk semua RetCode

- **Logika penanganan error siap pakai** untuk skenario umum

### Mengapa Menggunakannya?

✅ **Tanpa magic number** - Gunakan konstanta bernama alih-alih `10009`, `10019`

✅ **Deskripsi error otomatis** - Dapatkan pesan yang mudah dibaca untuk RetCode apa pun

✅ **Kategorisasi cerdas** - Mudah mengidentifikasi requote, error yang dapat dicoba ulang, dll.

✅ **Penanganan error yang konsisten** - Gunakan logika yang sama di seluruh proyek Anda

### Kapan Harus Memeriksa RetCode Secara Eksplisit

**KRITIS:** Anda **HARUS memeriksa secara eksplisit** `returned_code` setelah setiap operasi trading:

```python
# ❌ SALAH - Hanya menangkap exception TIDAK cukup!
try:
    result = await service.place_order(request)
    print(f"Order dipasang: {result.order}")  # ← Ini tidak berarti berhasil!
except ApiError as e:
    print(f"Error: {e}")

# ✅ BENAR - Selalu periksa returned_code
try:
    result = await service.place_order(request)

    # HARUS memeriksa RetCode secara eksplisit
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order dipasang: {result.order}")
    else:
        print(f"✗ Order gagal: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Error API: {e}")
```

**Mengapa?** Karena:

- Tidak ada exception berarti **panggilan API berhasil** (koneksi OK, terminal merespons)

- Tetapi ini **TIDAK** berarti **trade berhasil** (broker mungkin telah menolaknya)

- Anda perlu memeriksa `returned_code` untuk mengetahui **hasil trade yang sebenarnya**

---

## Fungsi Helper Python

Modul `package/MetaRpcMT5/helpers/errors.py` menyediakan fungsi helper untuk bekerja dengan RetCode:

### is_retcode_success()

Memeriksa apakah RetCode menunjukkan eksekusi trade yang berhasil.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Penggunaan
if is_retcode_success(result.returned_code):
    print("Trade berhasil!")

# Mengembalikan True hanya untuk retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Memeriksa apakah RetCode menunjukkan perubahan harga (requote) - aman untuk langsung dicoba ulang.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Penggunaan
if is_retcode_requote(result.returned_code):
    print("Harga berubah, mencoba ulang...")
    # Coba ulang dengan harga yang diperbarui

# Mengembalikan True untuk 10004 atau 10020
```

### is_retcode_retryable()

Memeriksa apakah RetCode menunjukkan error sementara - aman untuk dicoba ulang dengan jeda.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Penggunaan
if is_retcode_retryable(result.returned_code):
    # Error ini bersifat sementara, coba ulang dengan jeda
    await asyncio.sleep(2)
    # Coba ulang operasi

# Mengembalikan True untuk: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Mengembalikan deskripsi yang mudah dibaca untuk RetCode apa pun.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Penggunaan
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Mengembalikan deskripsi yang mudah dibaca untuk RetCode apa pun
```

### check_retcode()

Mencetak pesan terformat dengan petunjuk dan mengembalikan `True` jika berhasil.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Penggunaan
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Mencetak pesan terformat dan petunjuk bermanfaat untuk error umum
```

---

## Contoh penggunaan

### Contoh 1: Penempatan Order Dasar dengan Pemeriksaan RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Buat instance MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Hubungkan ke server MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Buat service dan sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Pasang order buy market
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Order market
        )

        result = await service.place_order(request)

        # Periksa RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order berhasil dibuka!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Harga: {result.price:.5f}")
        else:
            print(f"[X] Order gagal!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Deskripsi: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Contoh 2: Menangani Error Umum (Pernyataan if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Order #{ticket} dibuka")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Dana tidak cukup!")
        print("   Solusi: Kurangi volume atau tambah margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Pasar tutup")
        print("   Solusi: Coba saat jam trading")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP terlalu dekat dengan harga pasar")
        print("   Solusi: Tingkatkan jarak (periksa StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Volume tidak valid")
        # Ambil batas simbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Harga berubah, mencoba ulang...")
        await asyncio.sleep(0.1)
        # Coba ulang order

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### Contoh 3: Logika Coba Ulang untuk Error Sementara

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Pasang order dengan logika coba ulang otomatis."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Berhasil
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - coba ulang segera
            if is_retcode_requote(retcode):
                print(f"Requote pada percobaan {attempt}, mencoba ulang...")
                await asyncio.sleep(0.1)
                continue

            # Error yang dapat dicoba ulang - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Error sementara pada percobaan {attempt}, "
                      f"menunggu {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Error permanen - berhenti mencoba ulang
            raise RuntimeError(
                f"Error permanen: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Error lain (jaringan, dll.)
            raise

    raise RuntimeError(f"Gagal setelah {max_retries} percobaan")

# Penggunaan
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order dipasang: #{ticket}")
except Exception as e:
    print(f"Gagal memasang order: {e}")
```

### Contoh 4: Menggunakan check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode mencetak pesan terformat dan mengembalikan True saat berhasil
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Output saat berhasil:
#   [OK] Penempatan order berhasil (RetCode: 10009)

# Output saat gagal (mis., pasar tutup):
#   [FAIL] Penempatan order gagal (RetCode: 10018)
#      Pasar tutup
#      Petunjuk: Pasar tutup - periksa jam trading
```

### Contoh 5: Mengubah SL/TP dengan Validasi

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP berhasil diperbarui")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP baru sama dengan saat ini - tidak ada aksi yang dilakukan")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posisi sudah ditutup oleh SL/TP atau secara manual")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Jarak SL/TP tidak valid")
        # Ambil stop level simbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Jarak minimum: {symbol_info.spread} points")

    else:
        print(f"[X] Modifikasi gagal: {get_retcode_message(retcode)}")
```

---

## Praktik Terbaik

### LAKUKAN:

1. **Selalu periksa returned_code** setelah operasi trading
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Berhasil
       pass
   ```

2. **Gunakan fungsi helper** untuk kode yang lebih bersih
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Coba ulang requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Coba ulang dengan harga yang diperbarui
       pass
   ```

4. **Periksa margin sebelum trading** untuk menghindari 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Margin tidak cukup!")
   ```

### ❌ JANGAN:

1. **Jangan abaikan returned_code** - menangkap hanya exception TIDAK cukup!
   ```python
   # ❌ SALAH - Berbahaya! Ini terlihat berhasil tetapi trade mungkin telah gagal!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← TIDAK! Ini mungkin 0 jika trade gagal
       # Pemeriksaan RetCode yang hilang = kegagalan senyap!
   except ApiError:
       pass

   # ✅ BENAR - Selalu periksa returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Sekarang kita TAHU trade berhasil
           print(f"Order: {result.order}")
       else:
           # Trade gagal - tangani error
           print(f"Gagal: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Tangani error API/koneksi
       print(f"Error API: {e}")
   ```

2. **Jangan gunakan magic number** - gunakan konstanta
   ```python
   # SALAH:
   if retcode == 10009: ...

   # BENAR:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Jangan coba ulang error permanen** (margin tidak cukup, pasar tutup)
   ```python
   # Gunakan is_retcode_retryable() untuk memeriksa
   if is_retcode_retryable(retcode):
       # Aman untuk dicoba ulang
       pass
   ```

4. **Jangan asumsikan tidak ada exception = berhasil**
   ```python
   # Perlu memeriksa baik exception MAUPUN RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade gagal: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Tangani error
       pass
   ```

---

## ℹ️ Tabel Referensi Cepat

| Kategori | RetCode | Aksi |
|----------|----------|--------|
| **Berhasil** | 10008, 10009, 10010 | Lanjutkan normal |
| **Requote** | 10004, 10020 | Coba ulang segera |
| **Sementara** | 10012, 10021, 10024, 10028, 10029, 10031 | Coba ulang dengan jeda |
| **Validasi** | 10013-10016, 10022, 10030, 10035, 10038 | Perbaiki parameter |
| **Pembatasan** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Periksa kondisi trading |
| **Batas** | 10019, 10033, 10034, 10040 | Kurangi volume/posisi |
| **State** | 10023, 10025, 10036, 10039 | Periksa state saat ini |
| **Penolakan** | 10006, 10007, 10041 | Periksa permintaan |
| **Teknis** | 10011 | Hubungi dukungan |

---

## Referensi Konstanta

Semua konstanta RetCode didefinisikan di `package/MetaRpcMT5/helpers/errors.py`:

```python
# Kode berhasil
TRADE_RETCODE_SUCCESS = 0           # Berhasil (generik, jarang digunakan - lebih baik DONE)
TRADE_RETCODE_DONE = 10009          # Permintaan berhasil diselesaikan
TRADE_RETCODE_DONE_PARTIAL = 10010  # Hanya sebagian permintaan yang diselesaikan
TRADE_RETCODE_PLACED = 10008        # Order dipasang (order tertunda diaktifkan)

# Kode requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (harga berubah, perlu coba ulang)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Harga berubah (sama seperti requote)

# Kode penolakan permintaan
TRADE_RETCODE_REJECT = 10006        # Permintaan ditolak oleh server
TRADE_RETCODE_CANCEL = 10007        # Permintaan dibatalkan oleh trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Permintaan tidak valid
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volume tidak valid dalam permintaan
TRADE_RETCODE_INVALID_PRICE = 10015         # Harga tidak valid dalam permintaan
TRADE_RETCODE_INVALID_STOPS = 10016         # Stops tidak valid (SL/TP terlalu dekat dengan harga)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Tanggal kedaluwarsa order tidak valid
TRADE_RETCODE_INVALID_FILL = 10030          # Tipe filling order tidak valid
TRADE_RETCODE_INVALID_ORDER = 10035         # Tipe order salah atau dilarang
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volume penutupan tidak valid

# Alias kompatibilitas mundur
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Kode pembatasan trading
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading dinonaktifkan
TRADE_RETCODE_MARKET_CLOSED = 10018     # Pasar tutup
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading dinonaktifkan oleh server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading dinonaktifkan oleh terminal klien
TRADE_RETCODE_ONLY_REAL = 10032         # Operasi hanya diizinkan untuk akun live
TRADE_RETCODE_LONG_ONLY = 10042         # Hanya posisi long yang diizinkan
TRADE_RETCODE_SHORT_ONLY = 10043        # Hanya posisi short yang diizinkan
TRADE_RETCODE_CLOSE_ONLY = 10044        # Hanya operasi penutupan posisi yang diizinkan
TRADE_RETCODE_FIFO_CLOSE = 10045        # Penutupan posisi hanya dengan aturan FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Posisi berlawanan dilarang (hedging dinonaktifkan)

# Kode batas resource
TRADE_RETCODE_NO_MONEY = 10019          # Uang tidak cukup (margin tidak cukup)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Jumlah order tertunda mencapai batas
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume order dan posisi mencapai batas
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Jumlah posisi terbuka mencapai batas

# Kode masalah teknis
TRADE_RETCODE_ERROR = 10011             # Error pemrosesan permintaan
TRADE_RETCODE_TIMEOUT = 10012           # Permintaan dibatalkan karena timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Tidak ada kuotasi untuk memproses permintaan
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Permintaan terlalu sering
TRADE_RETCODE_LOCKED = 10028            # Permintaan dikunci untuk pemrosesan
TRADE_RETCODE_FROZEN = 10029            # Order atau posisi dibekukan
TRADE_RETCODE_NO_CONNECTION = 10031     # Tidak ada koneksi dengan server trade

# Alias kompatibilitas mundur
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Kode manajemen state
TRADE_RETCODE_ORDER_CHANGED = 10023     # State order berubah selama permintaan
TRADE_RETCODE_NO_CHANGES = 10025        # Tidak ada perubahan dalam permintaan
TRADE_RETCODE_POSITION_CLOSED = 10036   # Posisi dengan ID yang ditentukan sudah ditutup
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Order penutupan sudah ada untuk posisi
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktivasi order tertunda ditolak dan dibatalkan
```


## Hasil trade tidak diketahui (kegagalan transport)

Sebuah panggilan trade — `order_send`, `order_modify`, `order_close` — dapat gagal di level **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` atau `INTERNAL`) **setelah permintaan mungkin sudah mencapai terminal**. Mengirim ulang dapat memasang trade **duplikat**, sehingga SDK **tidak** mencoba ulang secara otomatis — ia memunculkan `TradeOutcomeUnknownError` sebagai gantinya. Panggilan non-trade (read-only) tetap dicoba ulang/disambungkan ulang secara transparan.

`TradeOutcomeUnknownError` sekaligus merupakan `ApiError` (dengan `error_code` bernilai `"TRADE_OUTCOME_UNKNOWN"`) dan sebuah `grpc.aio.AioRpcError` yang `code()` / `details()`-nya membawa status transport asli, sehingga baik `except ApiError` maupun `except grpc.RpcError` menangkapnya. Atribut `operation`-nya menamai panggilan yang gagal.

**Jangan kirim ulang secara membabi buta.** Order mungkin sudah dieksekusi atau belum. Rekonsiliasikan dengan state sebenarnya terlebih dahulu (`order_history`, `opened_orders`) dan kirim ulang hanya jika Anda memastikan trade tidak berhasil diproses.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport gagal SETELAH permintaan mungkin sudah mencapai terminal - JANGAN kirim ulang.
    # Rekonsiliasikan dengan order_history / opened_orders sebelum coba ulang apa pun.
    print(f"Hasil tidak diketahui untuk {e.operation}: {e.code()} {e.details()}")
```
