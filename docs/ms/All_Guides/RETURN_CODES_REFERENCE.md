# Rujukan Kod Pulangan MT5 (RetCodes) - Python

## 🛡️ Apakah itu RetCode?

**RetCode** (Return Code) ialah kod status yang dikembalikan oleh terminal MT5 selepas melaksanakan operasi dagangan. Kod itu menunjukkan kejayaan atau sebab kegagalan.

RetCode **muncul hanya dalam kaedah dagangan** kerana hanya operasi dagangan yang melalui broker dan boleh ditolak atas pelbagai sebab (margin tidak mencukupi, harga tidak sah, pasaran ditutup, dll.).

### Contoh Pantas: Pengendalian RetCode yang Betul

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Letakkan order
result = await service.place_order(request)

# ✅ SENTIASA semak returned_code secara eksplisit
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Dagangan berjaya! Order #{result.order}")
else:
    print(f"✗ Dagangan gagal: {get_retcode_message(result.returned_code)}")
    # Contoh: "Insufficient funds" (10019) atau "Market closed" (10018)
```

**Perkara utama:** Tiada pengecualian = API berfungsi, tetapi **semak RetCode** untuk mengetahui jika **dagangan berjaya**.

---

## Sumber RetCode

RetCode ialah **kod MQL5 standard** yang ditakrifkan dalam dokumentasi MetaQuotes rasmi:

**Dokumentasi MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Kod-kod ini adalah:

- **Disatukan merentas semua bahasa** (C#, Python, Java, Node.js, Go, PHP)
- **Disatukan dengan terminal MT5** - dikembalikan terus dari pelayan dagangan
- **Ditakrifkan dalam protobuf** - dikembalikan sebagai medan `uint32` `returned_code` dalam struktur hasil dagangan
- **Tersedia sebagai pemalar Python** - ditakrifkan dalam `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Di Mana RetCode Digunakan dalam API?

RetCode dikembalikan dalam **semua operasi dagangan** yang mengubah suai posisi atau order:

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
    # Semak jika ia error dagangan dengan RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Penerangan: {e.mql_error_trade_description()}")

# Menggunakan Service API (peringkat pertengahan)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order dibuka! Ticket: {result.order}")
else:
    print(f"[X] Order gagal: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (Mengubah Suai SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Menggunakan Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP berjaya diubah suai")
except ApiError as e:
    print(f"[X] Pengubahsuaian gagal: {e.mql_error_trade_description()}")

# Menggunakan Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP berjaya diubah suai")
else:
    print(f"[X] Pengubahsuaian gagal: {get_retcode_message(result.returned_code)}")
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

## 👁️ Mengapa RetCode Hanya dalam Kaedah Dagangan?

**Kaedah bermaklumat** (mendapatkan harga, simbol, baki) **TIDAK mengembalikan RetCode** kerana:

- Ia tidak melalui broker
- Ia tidak boleh "ditolak" - sama ada data wujud atau terdapat error gRPC
- Ia bekerja dengan data terminal tempatan

**Kaedah dagangan** mengembalikan RetCode kerana:

- Permintaan dihantar ke broker melalui pelayan dagangan
- Broker mengesahkan: margin, peraturan simbol, waktu dagangan, had
- Broker boleh menolak permintaan atas berpuluh-puluh sebab
- Setiap sebab mempunyai kod uniknya sendiri

---

## Senarai RetCode Lengkap

### Kod Kejayaan

| Kod | Pemalar Python | Penerangan | Bila Dikembalikan |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Permintaan selesai dengan jayanya** | Market order dibuka/ditutup |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Pelaksanaan separa** | Hanya sebahagian volume dilaksanakan |
| **10008** | `TRADE_RETCODE_PLACED` | **Pending order diletakkan** | Limit/Stop order diletakkan |

### Kod Requote (Cuba Semula Disyorkan)

| Kod | Pemalar Python | Penerangan | Tindakan |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Harga berubah, cuba semula permintaan |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Harga berubah** | Serupa dengan requote, cuba semula |

**Fungsi pembantu:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Cuba semula dengan harga yang dikemas kini
    pass
```

### ⚠️ Error Pengesahan Permintaan

| Kod | Pemalar Python | Penerangan | Punca Biasa |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Permintaan tidak sah** | Parameter tidak betul |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume tidak sah** | Volume < MinVolume atau > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Harga tidak sah** | Harga tidak sepadan dengan peraturan simbol |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stops tidak sah** | SL/TP terlalu dekat dengan harga (semak StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Luput tidak sah** | Masa luput tidak betul |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Jenis pengisian order tidak sah** | Jenis fill tidak dibenarkan |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Jenis order tidak sah** | Jenis order dilarang untuk simbol |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volume penutupan tidak sah** | Volume penutupan melebihi volume posisi |

### 🚫 Sekatan Dagangan

| Kod | Pemalar Python | Penerangan | Sebab |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Dagangan dilumpuhkan** | Dagangan dilumpuhkan untuk simbol |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Pasaran ditutup** | Di luar waktu dagangan |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autodagangan dilumpuhkan oleh pelayan** | Pelayan melumpuhkan auto-dagangan |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autodagangan dilumpuhkan oleh klien** | Terminal melumpuhkan auto-dagangan |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Akaun real sahaja** | Tindakan tidak tersedia pada demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Hanya posisi long dibenarkan** | Posisi short dilarang |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Hanya posisi short dibenarkan** | Posisi long dilarang |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Hanya penutupan posisi dibenarkan** | Membuka posisi baharu dilarang |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Penutupan posisi hanya mengikut peraturan FIFO** | Peraturan FIFO dikuatkuasakan |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Posisi bertentangan dilarang** | Hedging dilumpuhkan |

### 💰 Had Sumber

| Kod | Pemalar Python | Penerangan | Penyelesaian |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Dana tidak mencukupi** | Semak margin bebas |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Had pending order** | Tutup beberapa pending order |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Had volume** | Kurangkan volume posisi |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Had posisi** | Tutup beberapa posisi |

### 🔄 Isu Teknikal (Boleh Cuba Semula)

| Kod | Pemalar Python | Penerangan | Boleh Cuba Semula |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Error pemprosesan** | Tidak |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Tamat masa permintaan** | Ya |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Tiada sebut harga** | Ya |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Pengehadan kadar** | Ya (dengan kelewatan) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Permintaan dikunci untuk pemprosesan** | Ya |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order atau posisi dibekukan** | Ya |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Tiada sambungan** | Ya |

**Fungsi pembantu:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Selamat untuk cuba semula dengan backoff eksponen
    await asyncio.sleep(2)
    # Cuba semula operasi...
```

### Pengurusan State

| Kod | Pemalar Python | Penerangan | Maksud |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **State order berubah** | Order sudah diubah suai/ditutup |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Tiada perubahan** | Parameter baharu = parameter semasa |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Posisi ditutup** | Posisi tidak wujud |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Close order wujud** | Tidak boleh menutup lebih daripada volume posisi |

### ❌ Kod Penolakan

| Kod | Pemalar Python | Penerangan | Sebab |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Permintaan ditolak** | Ditolak oleh broker |
| **10007** | `TRADE_RETCODE_CANCEL` | **Permintaan dibatalkan** | Dibatalkan oleh pedagang |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Pengaktifan pending order ditolak** | Pengaktifan ditolak dan dibatalkan |

---

## Pengendali Error Berpusat (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 menyediakan modul pengendalian error berpusat** yang memudahkan kerja dengan RetCode.

Daripada menyemak kod pulangan secara manual dan menulis mesej error anda sendiri, anda boleh menggunakan fungsi pembantu terbina dalam daripada `package/MetaRpcMT5/helpers/errors.py`:

### Apa yang Ada di Dalam

Modul ini mengandungi:

- **Semua pemalar RetCode** (cth., `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Fungsi pembantu** untuk menyemak kod pulangan (`is_retcode_success`, `is_retcode_requote`, dll.)

- **Mesej error yang boleh dibaca manusia** untuk semua RetCode

- **Logik pengendalian error pra-bina** untuk senario biasa

### Mengapa Menggunakannya?

✅ **Tiada nombor ajaib** - Guna pemalar bernama dan bukannya `10009`, `10019`

✅ **Penerangan error automatik** - Dapatkan mesej yang boleh dibaca manusia untuk mana-mana RetCode

✅ **Pengkategorian pintar** - Mudah mengenal pasti requote, error yang boleh dicuba semula, dll.

✅ **Pengendalian error konsisten** - Guna logik yang sama merentas keseluruhan projek anda

### Bila Menyemak RetCode Secara Eksplisit

**KRITIKAL:** Anda **MESTI menyemak secara eksplisit** `returned_code` selepas setiap operasi dagangan:

```python
# ❌ SALAH - Menangkap pengecualian sahaja TIDAK mencukupi!
try:
    result = await service.place_order(request)
    print(f"Order diletakkan: {result.order}")  # ← Ini tidak bermaksud berjaya!
except ApiError as e:
    print(f"Error: {e}")

# ✅ BETUL - Sentiasa semak returned_code
try:
    result = await service.place_order(request)

    # MESTI semak RetCode secara eksplisit
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order diletakkan: {result.order}")
    else:
        print(f"✗ Order gagal: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Error API: {e}")
```

**Mengapa?** Kerana:

- Tiada pengecualian bermaksud **panggilan API berjaya** (sambungan OK, terminal membalas)

- Tetapi ia **TIDAK** bermaksud **dagangan berjaya** (broker mungkin telah menolaknya)

- Anda perlu menyemak `returned_code` untuk mengetahui **hasil dagangan sebenar**

---

## Fungsi Pembantu Python

Modul `package/MetaRpcMT5/helpers/errors.py` menyediakan fungsi pembantu untuk bekerja dengan RetCode:

### is_retcode_success()

Menyemak jika RetCode menunjukkan pelaksanaan dagangan yang berjaya.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Penggunaan
if is_retcode_success(result.returned_code):
    print("Dagangan berjaya!")

# Mengembalikan True hanya untuk retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Menyemak jika RetCode menunjukkan perubahan harga (requote) - selamat untuk cuba semula dengan serta-merta.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Penggunaan
if is_retcode_requote(result.returned_code):
    print("Harga berubah, mencuba semula...")
    # Cuba semula dengan harga yang dikemas kini

# Mengembalikan True untuk 10004 atau 10020
```

### is_retcode_retryable()

Menyemak jika RetCode menunjukkan error sementara - selamat untuk cuba semula dengan kelewatan.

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
    # Error ini sementara, cuba semula dengan kelewatan
    await asyncio.sleep(2)
    # Cuba semula operasi

# Mengembalikan True untuk: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Mengembalikan penerangan yang boleh dibaca manusia untuk mana-mana RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Penggunaan
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Mengembalikan penerangan yang boleh dibaca manusia untuk mana-mana RetCode
```

### check_retcode()

Mencetak mesej diformat dengan petunjuk dan mengembalikan `True` jika berjaya.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Penggunaan
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket order: {result.order}")

# Mencetak mesej diformat dan petunjuk berguna untuk error biasa
```

---

## Contoh Penggunaan

### Contoh 1: Peletakan Order Asas dengan Semakan RetCode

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
    # Cipta instance MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Sambung ke pelayan MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Cipta service dan sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Letakkan buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Semak RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order berjaya dibuka!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Harga: {result.price:.5f}")
        else:
            print(f"[X] Order gagal!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Penerangan: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Contoh 2: Mengendalikan Error Biasa (Pernyataan if/elif)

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
        print("[WARN] Dana tidak mencukupi!")
        print("   Penyelesaian: Kurangkan volume atau tambah margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Pasaran ditutup")
        print("   Penyelesaian: Cuba semasa waktu dagangan")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP terlalu dekat dengan harga pasaran")
        print("   Penyelesaian: Tingkatkan jarak (semak StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Volume tidak sah")
        # Dapatkan had simbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Harga berubah, mencuba semula...")
        await asyncio.sleep(0.1)
        # Cuba semula order

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### Contoh 3: Logik Cuba Semula untuk Error Sementara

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
    """Letakkan order dengan logik cuba semula automatik."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Berjaya
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - cuba semula serta-merta
            if is_retcode_requote(retcode):
                print(f"Requote pada percubaan {attempt}, mencuba semula...")
                await asyncio.sleep(0.1)
                continue

            # Error boleh cuba semula - backoff eksponen
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Error sementara pada percubaan {attempt}, "
                      f"menunggu {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Error kekal - berhenti mencuba semula
            raise RuntimeError(
                f"Error kekal: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Error lain (rangkaian, dll.)
            raise

    raise RuntimeError(f"Gagal selepas {max_retries} percubaan")

# Penggunaan
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order diletakkan: #{ticket}")
except Exception as e:
    print(f"Gagal meletakkan order: {e}")
```

### Contoh 4: Menggunakan check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode mencetak mesej diformat dan mengembalikan True jika berjaya
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket order: {result.order}")

# Output apabila berjaya:
#   [OK] Peletakan order berjaya (RetCode: 10009)

# Output apabila gagal (cth., pasaran ditutup):
#   [FAIL] Peletakan order gagal (RetCode: 10018)
#      Pasaran ditutup
#      Petunjuk: Pasaran ditutup - semak waktu dagangan
```

### Contoh 5: Mengubah Suai SL/TP dengan Pengesahan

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
    print("[OK] SL/TP berjaya dikemas kini")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP baharu sama dengan semasa - tiada tindakan diambil")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posisi sudah ditutup oleh SL/TP atau secara manual")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Jarak SL/TP tidak sah")
        # Dapatkan stop level simbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Jarak minimum: {symbol_info.spread} points")

    else:
        print(f"[X] Pengubahsuaian gagal: {get_retcode_message(retcode)}")
```

---

## Amalan Terbaik

### LAKUKAN:

1. **Sentiasa semak returned_code** selepas operasi dagangan
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Berjaya
       pass
   ```

2. **Guna fungsi pembantu** untuk kod yang lebih bersih
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Cuba semula requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Cuba semula dengan harga yang dikemas kini
       pass
   ```

4. **Semak margin sebelum berdagang** untuk mengelakkan 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Margin tidak mencukupi!")
   ```

### ❌ JANGAN:

1. **Jangan abaikan returned_code** - menangkap pengecualian sahaja TIDAK mencukupi!
   ```python
   # ❌ SALAH - Bahaya! Ini kelihatan seperti berjaya tetapi dagangan mungkin gagal!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← TIDAK! Ini mungkin 0 jika dagangan gagal
       # Tiada semakan RetCode = kegagalan senyap!
   except ApiError:
       pass

   # ✅ BETUL - Sentiasa semak returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Kini kita TAHU dagangan berjaya
           print(f"Order: {result.order}")
       else:
           # Dagangan gagal - kendalikan error
           print(f"Gagal: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Kendalikan error API/sambungan
       print(f"Error API: {e}")
   ```

2. **Jangan guna nombor ajaib** - guna pemalar
   ```python
   # SALAH:
   if retcode == 10009: ...

   # BETUL:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Jangan cuba semula error kekal** (margin tidak mencukupi, pasaran ditutup)
   ```python
   # Guna is_retcode_retryable() untuk menyemak
   if is_retcode_retryable(retcode):
       # Selamat untuk cuba semula
       pass
   ```

4. **Jangan anggap tiada pengecualian = berjaya**
   ```python
   # Perlu semak kedua-dua pengecualian DAN RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Dagangan gagal: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Kendalikan error
       pass
   ```

---

## ℹ️ Jadual Rujukan Pantas

| Kategori | RetCodes | Tindakan |
|----------|----------|--------|
| **Kejayaan** | 10008, 10009, 10010 | Teruskan seperti biasa |
| **Requote** | 10004, 10020 | Cuba semula serta-merta |
| **Sementara** | 10012, 10021, 10024, 10028, 10029, 10031 | Cuba semula dengan kelewatan |
| **Pengesahan** | 10013-10016, 10022, 10030, 10035, 10038 | Betulkan parameter |
| **Sekatan** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Semak keadaan dagangan |
| **Had** | 10019, 10033, 10034, 10040 | Kurangkan volume/posisi |
| **State** | 10023, 10025, 10036, 10039 | Semak keadaan semasa |
| **Penolakan** | 10006, 10007, 10041 | Semak permintaan |
| **Teknikal** | 10011 | Hubungi sokongan |

---

## Rujukan Pemalar

Semua pemalar RetCode ditakrifkan dalam `package/MetaRpcMT5/helpers/errors.py`:

```python
# Kod kejayaan
TRADE_RETCODE_SUCCESS = 0           # Berjaya (generik, jarang digunakan - utamakan DONE)
TRADE_RETCODE_DONE = 10009          # Permintaan selesai dengan jayanya
TRADE_RETCODE_DONE_PARTIAL = 10010  # Hanya sebahagian permintaan diselesaikan
TRADE_RETCODE_PLACED = 10008        # Order diletakkan (pending order diaktifkan)

# Kod requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (harga berubah, perlu cuba semula)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Harga berubah (sama seperti requote)

# Kod penolakan permintaan
TRADE_RETCODE_REJECT = 10006        # Permintaan ditolak oleh pelayan
TRADE_RETCODE_CANCEL = 10007        # Permintaan dibatalkan oleh pedagang
TRADE_RETCODE_INVALID_REQUEST = 10013       # Permintaan tidak sah
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volume tidak sah dalam permintaan
TRADE_RETCODE_INVALID_PRICE = 10015         # Harga tidak sah dalam permintaan
TRADE_RETCODE_INVALID_STOPS = 10016         # Stops tidak sah (SL/TP terlalu dekat dengan harga)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Tarikh luput order tidak sah
TRADE_RETCODE_INVALID_FILL = 10030          # Jenis pengisian order tidak sah
TRADE_RETCODE_INVALID_ORDER = 10035         # Jenis order tidak betul atau dilarang
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volume penutupan tidak sah

# Alias keserasian ke belakang
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Kod sekatan dagangan
TRADE_RETCODE_TRADE_DISABLED = 10017    # Dagangan dilumpuhkan
TRADE_RETCODE_MARKET_CLOSED = 10018     # Pasaran ditutup
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autodagangan dilumpuhkan oleh pelayan
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autodagangan dilumpuhkan oleh terminal klien
TRADE_RETCODE_ONLY_REAL = 10032         # Operasi dibenarkan hanya untuk akaun live
TRADE_RETCODE_LONG_ONLY = 10042         # Hanya posisi long dibenarkan
TRADE_RETCODE_SHORT_ONLY = 10043        # Hanya posisi short dibenarkan
TRADE_RETCODE_CLOSE_ONLY = 10044        # Hanya operasi penutupan posisi dibenarkan
TRADE_RETCODE_FIFO_CLOSE = 10045        # Penutupan posisi hanya mengikut peraturan FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Posisi bertentangan dilarang (hedging dilumpuhkan)

# Kod had sumber
TRADE_RETCODE_NO_MONEY = 10019          # Wang tidak mencukupi (margin tidak mencukupi)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Bilangan pending order mencapai had
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume order dan posisi mencapai had
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Bilangan posisi terbuka mencapai had

# Kod isu teknikal
TRADE_RETCODE_ERROR = 10011             # Error pemprosesan permintaan
TRADE_RETCODE_TIMEOUT = 10012           # Permintaan dibatalkan kerana tamat masa
TRADE_RETCODE_NO_QUOTES = 10021         # Tiada sebut harga untuk memproses permintaan
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Permintaan terlalu kerap
TRADE_RETCODE_LOCKED = 10028            # Permintaan dikunci untuk pemprosesan
TRADE_RETCODE_FROZEN = 10029            # Order atau posisi dibekukan
TRADE_RETCODE_NO_CONNECTION = 10031     # Tiada sambungan dengan pelayan dagangan

# Alias keserasian ke belakang
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Kod pengurusan state
TRADE_RETCODE_ORDER_CHANGED = 10023     # State order berubah semasa permintaan
TRADE_RETCODE_NO_CHANGES = 10025        # Tiada perubahan dalam permintaan
TRADE_RETCODE_POSITION_CLOSED = 10036   # Posisi dengan ID yang ditentukan sudah ditutup
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Close order sudah wujud untuk posisi
TRADE_RETCODE_REJECT_CANCEL = 10041     # Pengaktifan pending order ditolak dan dibatalkan
```


## Hasil dagangan tidak diketahui (kegagalan pengangkutan)

Panggilan dagangan — `order_send`, `order_modify`, `order_close` — boleh gagal pada peringkat **pengangkutan** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` atau `INTERNAL`) **selepas permintaan mungkin sudah sampai ke terminal**. Menghantar semula boleh meletakkan dagangan **pendua**, jadi SDK **tidak** mencuba semulanya secara automatik — ia membangkitkan `TradeOutcomeUnknownError` sebaliknya. Panggilan bukan dagangan (baca sahaja) masih dicuba semula/disambung semula secara telus.

`TradeOutcomeUnknownError` ialah `ApiError` (`error_code` nya ialah `"TRADE_OUTCOME_UNKNOWN"`) dan pada masa yang sama `grpc.aio.AioRpcError` yang `code()` / `details()` nya membawa status pengangkutan asal, jadi kedua-dua `except ApiError` dan `except grpc.RpcError` menangkapnya. Atribut `operation` nya menamakan panggilan yang gagal.

**Jangan hantar semula secara membuta tuli.** Order itu mungkin atau mungkin tidak dilaksanakan. Selaraskan dengan keadaan sebenar dahulu (`order_history`, `opened_orders`) dan hantar semula hanya jika anda mengesahkan dagangan tidak dilaksanakan.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Pengangkutan gagal SELEPAS permintaan mungkin telah sampai ke terminal - JANGAN hantar semula.
    # Selaraskan dengan order_history / opened_orders sebelum sebarang cuba semula.
    print(f"Hasil tidak diketahui untuk {e.operation}: {e.code()} {e.details()}")
```
