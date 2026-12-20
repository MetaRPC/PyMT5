# Mendapatkan Properti Double Akun

> **Permintaan:** properti akun bertipe double tertentu dari terminal **MT5** menggunakan pengidentifikasi properti.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.account_info_double(...)` (didefinisikan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountInformation`
* **Definisi proto:** `AccountInfoDouble` (didefinisikan dalam `mt5-term-api-account-information.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Klien tingkat rendah (dihasilkan):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Mengambil properti akun bertipe double tertentu berdasarkan ID (saldo, Equity, margin, dll.).
* **Mengapa Anda membutuhkannya.** Mendapatkan metrik akun individual tanpa mengambil semua data. Berguna untuk pemeriksaan terfokus.
* **Kapan menggunakannya.** Gunakan `account_summary()` untuk beberapa properti. Gunakan metode ini untuk kueri properti tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengkueri properti akun numerik tertentu:

* Memeriksa saldo akun sebelum trading
* Memantau penggunaan margin dan level margin
* Memverifikasi ketersediaan margin bebas
* Melacak keuntungan/kerugian mengambang
* Memantau level margin call dan stop out

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [account_info_double - Cara kerjanya](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Signature Metode

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Pesan permintaan:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Pesan balasan:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Input

| Parameter     | Tipe                              | Deskripsi                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Pengidentifikasi properti yang menentukan properti mana yang akan diambil |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                           |

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Dengan deadline (direkomendasikan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Dengan event pembatalan
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Nanti: cancel_event.set()

# 3. Tanpa deadline (menggunakan timeout default jika dikonfigurasi)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Output

| Field             | Tipe      | Tipe Python | Deskripsi                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Nilai properti akun yang diminta      |

**Nilai kembalian:** Metode ini langsung mengembalikan `float` (diekstrak dari `AccountInfoDoubleData.requested_value`).

---

## 🧱 Enum terkait (dari proto)

> **💡 Catatan:** Tabel menampilkan nama konstanta yang disederhanakan agar mudah dibaca.
> Dalam kode Python, Anda dapat menggunakan bentuk lengkap atau singkat:
>
> **Format lengkap:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Format singkat:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Kedua bentuk valid dalam protobuf Python. Kami merekomendasikan **format singkat** untuk kesederhanaan.

### `AccountInfoDoublePropertyType`

Didefinisikan dalam `mt5-term-api-account-information.proto`.

| Constant | Value | Deskripsi |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Saldo akun dalam mata uang deposit |
| `ACCOUNT_CREDIT` | 1 | Kredit akun dalam mata uang deposit |
| `ACCOUNT_PROFIT` | 2 | Keuntungan akun saat ini dalam mata uang deposit |
| `ACCOUNT_EQUITY` | 3 | Equity akun dalam mata uang deposit |
| `ACCOUNT_MARGIN` | 4 | Margin akun yang digunakan dalam mata uang deposit |
| `ACCOUNT_MARGIN_FREE` | 5 | Margin bebas akun dalam mata uang deposit |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Level margin akun dalam persen |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Level margin call (dalam % atau mata uang deposit) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Level margin stop out (dalam % atau mata uang deposit) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Margin awal (dicadangkan untuk order tertunda) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Margin pemeliharaan (Equity minimum yang dicadangkan) |
| `ACCOUNT_ASSETS` | 11 | Aset akun saat ini |
| `ACCOUNT_LIABILITIES` | 12 | Liabilitas akun saat ini |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Jumlah komisi yang diblokir saat ini |

**Penggunaan di Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Akses konstanta secara langsung
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# atau gunakan nama enum lengkap
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` adalah `None`, metode akan menunggu tanpa batas (atau hingga timeout server).
* **Tipe properti:** Level margin call dan stop out dapat dalam persen atau mata uang deposit tergantung pengaturan akun.
* **Keamanan thread:** Semua metode async aman dipanggil secara bersamaan dari beberapa task asyncio.

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan saldo akun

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

        # Dapatkan saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Saldo Akun: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Mendapatkan Equity saat ini

```python
async def get_equity(account: MT5Account) -> float:
    """Dapatkan Equity akun saat ini"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Penggunaan:
equity = await get_equity(account)
print(f"Equity Saat Ini: ${equity:.2f}")
```

### 3) Memeriksa level margin sebelum trading

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Periksa apakah level margin di atas ambang minimum.

    Args:
        account: instance MT5Account
        min_level: Level margin minimum yang diperlukan (%)

    Returns:
        True jika level margin mencukupi

    Raises:
        ValueError: Jika level margin di bawah minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Level Margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Level margin {margin_level:.2f}% di bawah minimum {min_level:.2f}%"
        )

    return True

# Penggunaan:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Aman untuk trading")
except ValueError as e:
    print(f"[ERROR] Tidak dapat trading: {e}")
```

### 4) Mendapatkan margin bebas

```python
async def get_free_margin(account: MT5Account) -> float:
    """Dapatkan margin bebas yang tersedia"""
    # Tanpa deadline - menggunakan timeout default
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Penggunaan:
free_margin = await get_free_margin(account)
print(f"Margin Bebas: ${free_margin:.2f}")
```

### 5) Memantau keuntungan/kerugian mengambang

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Pantau P/L Mengambang setiap N detik"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P/L Mengambang: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_profit(account, interval=5.0)  # Perbarui setiap 5 detik
```

### 6) Memeriksa beberapa properti secara berurutan

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Dapatkan informasi margin komprehensif"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Dapatkan margin terpakai
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Dapatkan margin bebas
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Dapatkan level margin
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Penggunaan:
info = await get_margin_info(account)
print(f"Info Margin:")
print(f"  Terpakai: ${info.used_margin:.2f}")
print(f"  Bebas: ${info.free_margin:.2f}")
print(f"  Level: {info.margin_level:.2f}%")

# Catatan: Untuk performa lebih baik, gunakan account_summary() sebagai gantinya
# untuk mendapatkan semua properti dalam satu panggilan
```

### 7) Dengan event pembatalan

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Dapatkan saldo dengan dukungan pembatalan"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operasi dibatalkan")
        raise

# Penggunaan:
cancel_event = asyncio.Event()

# Mulai operasi
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Batalkan setelah 1 detik
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Dibatalkan oleh pengguna")
```

---

## 🔧 Pola Umum

### Pemeriksaan trading yang aman

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Periksa apakah akun memiliki cukup margin bebas untuk trading.

    Args:
        account: instance MT5Account
        required_margin: Margin yang diperlukan untuk trade

    Returns:
        True jika margin yang tersedia mencukupi
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margin tidak cukup: butuh ${required_margin:.2f}, ada ${free_margin:.2f}")
        return False

    print(f"[OK] Margin cukup: ${free_margin:.2f} tersedia")
    return True
```

### Sistem peringatan level margin

```python
async def check_margin_warning(account: MT5Account):
    """Periksa level margin dan beri peringatan jika terlalu rendah"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Level margin {level:.2f}% - Stop out segera terjadi!")
    elif level < 200:
        print(f"[WARNING] Level margin {level:.2f}% - Zona margin call")
    elif level < 500:
        print(f"[CAUTION] Level margin {level:.2f}% - Pantau dengan cermat")
    else:
        print(f"[OK] Level margin {level:.2f}%")
```

### Pemeriksaan kesehatan akun

```python
async def check_account_health(account: MT5Account):
    """Pemeriksaan kesehatan akun komprehensif"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Dapatkan semua metrik kritis
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Laporan Kesehatan Akun:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  P/L Mengambang: ${profit:+.2f}")
    print(f"  Level Margin: {margin_level:.2f}%")

    # Skor kesehatan
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Lihat juga

* [account_summary](./account_summary.md) - Dapatkan semua properti akun dalam satu panggilan (DIREKOMENDASIKAN)
* [account_info_integer](./account_info_integer.md) - Dapatkan properti akun integer tertentu
* [account_info_string](./account_info_string.md) - Dapatkan properti akun string tertentu
