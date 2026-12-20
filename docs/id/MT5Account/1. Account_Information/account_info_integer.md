# Mendapatkan Properti Integer Akun

> **Permintaan:** properti akun bertipe integer tertentu dari terminal **MT5** menggunakan pengidentifikasi properti.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.account_info_integer(...)` (didefinisikan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountInformation`
* **Definisi proto:** `AccountInfoInteger` (didefinisikan dalam `mt5-term-api-account-information.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Klien tingkat rendah (dihasilkan):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Mengambil properti akun bertipe integer tertentu berdasarkan ID (login, leverage, trade mode, dll.).
* **Mengapa Anda membutuhkannya.** Mendapatkan pengaturan akun individual tanpa mengambil semua data. Berguna untuk pemeriksaan konfigurasi.
* **Kapan menggunakannya.** Gunakan `account_summary()` untuk beberapa properti. Gunakan metode ini untuk kueri properti tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengkueri properti akun integer tertentu:

* Mendapatkan nomor login akun
* Memeriksa leverage akun
* Memverifikasi izin trading (trade allowed, expert allowed)
* Memeriksa trade mode akun (demo/real/contest)
* Mendapatkan batas maksimum order tertunda
* Memverifikasi mode perhitungan margin
* Memeriksa pengaturan FIFO close dan hedge

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [account_info_integer - Cara kerjanya](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Signature Metode

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Pesan permintaan:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Pesan balasan:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Input

| Parameter     | Tipe                              | Deskripsi                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Pengidentifikasi properti yang menentukan properti mana yang akan diambil |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                           |

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Dengan deadline (direkomendasikan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Dengan event pembatalan
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Tanpa deadline (menggunakan timeout default jika dikonfigurasi)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Output

| Field             | Tipe    | Tipe Python | Deskripsi                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Nilai properti akun yang diminta      |

**Nilai kembalian:** Metode ini langsung mengembalikan `int` (diekstrak dari `AccountInfoIntegerData.requested_value`).

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Tabel menampilkan nama konstanta yang disederhanakan agar mudah dibaca.
> Dalam kode Python, Anda dapat menggunakan bentuk lengkap atau singkat:
>
> **Format lengkap:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Format singkat:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Kedua bentuk valid dalam protobuf Python. Kami merekomendasikan **format singkat** untuk kesederhanaan.

### `AccountInfoIntegerPropertyType`

Didefinisikan dalam `mt5-term-api-account-information.proto`.

| Constant | Value | Deskripsi |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Nomor akun |
| `ACCOUNT_TRADE_MODE` | 1 | Trade mode akun (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Leverage akun |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Jumlah maksimum order tertunda aktif yang diizinkan |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Mode untuk menetapkan margin minimum yang diizinkan |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Trading diizinkan untuk akun saat ini |
| `ACCOUNT_TRADE_EXPERT` | 6 | Trading diizinkan untuk Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Mode perhitungan margin |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Jumlah digit setelah titik desimal untuk mata uang akun |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flag bahwa posisi hanya dapat ditutup dengan aturan FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging diizinkan |

**Penggunaan di Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Akses konstanta secara langsung
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# atau gunakan nama enum lengkap
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` adalah `None`, metode akan menunggu tanpa batas (atau hingga timeout server).
* **Lebih baik account_summary:** Untuk beberapa properti, gunakan `account_summary()` sebagai gantinya untuk menghindari beberapa round-trip.
* **Koneksi diperlukan:** Anda harus memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan metode ini.
* **Nilai boolean:** Properti seperti `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` mengembalikan 1 (true) atau 0 (false).
* **Keamanan thread:** Semua metode async aman dipanggil secara bersamaan dari beberapa task asyncio.
* **Penanganan UUID:** UUID instance terminal dibuat otomatis oleh server jika tidak disediakan. 
  Untuk kontrol eksplisit (mis., dalam skenario streaming), teruskan `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan leverage akun

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Buat instance akun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Hubungkan terlebih dahulu
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Atur deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Dapatkan leverage
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Leverage Akun: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Mendapatkan nomor login akun

```python
async def get_account_login(account: MT5Account) -> int:
    """Dapatkan nomor login akun"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Penggunaan:
login = await get_account_login(account)
print(f"Login Akun: {login}")
```

### 3) Memeriksa apakah trading diizinkan

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Periksa apakah trading diizinkan untuk akun ini.

    Returns:
        True jika trading diizinkan, False jika tidak
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Mengembalikan 1 (true) atau 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Trading diizinkan")
    else:
        print("[ERROR] Trading dinonaktifkan")

    return is_allowed

# Penggunaan:
if await is_trading_allowed(account):
    # Tempatkan order
    pass
else:
    print("Tidak dapat trading pada akun ini")
```

### 4) Memeriksa izin Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Periksa apakah Expert Advisor diizinkan untuk trading"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Penggunaan:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor dapat trading")
else:
    print("[ERROR] Expert Advisor dinonaktifkan")
```

### 5) Mendapatkan batas maksimum order tertunda

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Dapatkan jumlah maksimum order tertunda yang diizinkan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Penggunaan:
max_orders = await get_max_pending_orders(account)
print(f"Maksimum order tertunda: {max_orders}")

if max_orders == 0:
    print("[WARNING] Tidak ada batas pada order tertunda (atau tak terbatas)")
```

### 6) Memeriksa tipe akun (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Dapatkan trade mode akun.

    Returns:
        "DEMO", "CONTEST", atau "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Petakan ke nama yang mudah dibaca
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Tipe Akun: {mode_name}")

    return mode_name

# Penggunaan:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Berjalan pada akun demo")
elif account_type == "REAL":
    print("[CRITICAL] Berjalan pada akun real - hati-hati!")
```

### 7) Memeriksa pengaturan hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Periksa apakah hedging dan FIFO close diaktifkan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Periksa apakah hedging diizinkan
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Periksa aturan FIFO close
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Pengaturan Hedging:")
    print(f"  Hedging diizinkan: {'Ya' if hedge_allowed else 'Tidak'}")
    print(f"  FIFO close: {'Diaktifkan' if fifo_close else 'Dinonaktifkan'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Penggunaan:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Dapat membuka posisi berlawanan pada simbol yang sama")
else:
    print("[INFO] Tidak dapat hedging - hanya mode netting")
```

---

## Pola Umum

### Validasi pra-trade

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validasi akun siap untuk trading.

    Returns:
        True jika akun siap untuk trading
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Periksa trading diizinkan
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading dinonaktifkan pada akun ini")
        return False

    # Periksa leverage wajar
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Pengaturan leverage tidak valid")
        return False

    print(f"[OK] Akun siap untuk trading (Leverage: 1:{leverage})")
    return True
```

### Pemeriksa tipe akun

```python
async def require_demo_account(account: MT5Account):
    """Pastikan kita berjalan pada akun demo (pemeriksaan keamanan)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Skrip ini memerlukan akun DEMO! Mode saat ini: {trade_mode}"
        )

    print("[OK] Terkonfirmasi: Berjalan pada akun DEMO")
```

---

## 📚 Lihat juga

* [account_summary](./account_summary.md) - Dapatkan semua properti akun dalam satu panggilan (DIREKOMENDASIKAN)
* [account_info_double](./account_info_double.md) - Dapatkan properti akun double tertentu
* [account_info_string](./account_info_string.md) - Dapatkan properti akun string tertentu
