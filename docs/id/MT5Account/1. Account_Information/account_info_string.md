# Mendapatkan Properti String Akun

> **Permintaan:** properti akun bertipe string tertentu dari terminal **MT5** menggunakan pengidentifikasi properti.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.account_info_string(...)` (didefinisikan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountInformation`
* **Definisi proto:** `AccountInfoString` (didefinisikan dalam `mt5-term-api-account-information.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Klien tingkat rendah (dihasilkan):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Mengambil properti akun bertipe string tertentu berdasarkan ID (name, server, currency, company).
* **Mengapa Anda membutuhkannya.** Mendapatkan properti teks akun individual tanpa mengambil semua data. Berguna untuk logging dan konfigurasi.
* **Kapan menggunakannya.** Gunakan `account_summary()` untuk beberapa properti. Gunakan metode ini untuk kueri properti tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengkueri properti akun string tertentu:

* Mendapatkan nama pemilik akun
* Mendapatkan nama server trading
* Mendapatkan mata uang akun (USD, EUR, dll.)
* Mendapatkan nama broker/perusahaan
* Memverifikasi koneksi server
* Mencatat detail akun

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [account_info_string - Cara kerjanya](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Signature Metode

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Pesan permintaan:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Pesan balasan:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Input

| Parameter     | Tipe                              | Deskripsi                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Pengidentifikasi properti yang menentukan properti mana yang akan diambil |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                           |

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Dengan deadline (direkomendasikan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Dengan event pembatalan
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Tanpa deadline (menggunakan timeout default jika dikonfigurasi)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Output

| Field             | Tipe     | Tipe Python | Deskripsi                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Nilai properti akun yang diminta      |

**Nilai kembalian:** Metode ini langsung mengembalikan `str` (diekstrak dari `AccountInfoStringData.requested_value`).

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, Anda sebaiknya menggunakan path kelas enum lengkap untuk keamanan tipe dan kejelasan:
>
> **Direkomendasikan:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Juga valid:** `account_info_pb2.ACCOUNT_CURRENCY` (akses langsung)
>
> Kami merekomendasikan **format lengkap** untuk dukungan IDE yang lebih baik dan untuk menghindari kebingungan antara tipe properti yang berbeda.

### `AccountInfoStringPropertyType`

Didefinisikan dalam `mt5-term-api-account-information.proto`.

| Constant | Value | Deskripsi |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Nama klien |
| `ACCOUNT_SERVER` | 1 | Nama trade server |
| `ACCOUNT_CURRENCY` | 2 | Mata uang akun (USD, EUR, dll.) |
| `ACCOUNT_COMPANY` | 3 | Nama perusahaan yang melayani akun |

**Penggunaan di Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Direkomendasikan: gunakan path kelas enum lengkap
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Juga valid: akses langsung (tetapi kurang jelas)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Catatan & Tips

* **Lebih baik account_summary:** Untuk beberapa properti, gunakan `account_summary()` sebagai gantinya untuk menghindari beberapa round-trip.
* **Koneksi diperlukan:** Anda harus memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan metode ini.
* **Format mata uang:** Mata uang dikembalikan sebagai kode 3 huruf (USD, EUR, GBP, dll.).

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan mata uang akun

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

        # Dapatkan mata uang
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Mata Uang Akun: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Mendapatkan nama pemilik akun

```python
async def get_account_name(account: MT5Account) -> str:
    """Dapatkan nama pemilik akun"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Penggunaan:
name = await get_account_name(account)
print(f"Nama Akun: {name}")
```

### 3) Mendapatkan nama server trading

```python
async def get_server_name(account: MT5Account) -> str:
    """Dapatkan nama server trading"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Penggunaan:
server = await get_server_name(account)
print(f"Server Trading: {server}")
```

### 4) Mendapatkan nama perusahaan broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """Dapatkan nama broker/perusahaan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Penggunaan:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Mencatat detail akun

```python
async def log_account_details(account: MT5Account):
    """Catat semua properti string akun"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Dapatkan semua properti string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Catat detail
    print(f"=" * 50)
    print(f"Detail Akun:")
    print(f"  Pemilik: {name}")
    print(f"  Server: {server}")
    print(f"  Mata Uang: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Penggunaan:
await log_account_details(account)
```

### 6) Memverifikasi koneksi server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verifikasi kita terhubung ke server yang diharapkan.

    Args:
        account: instance MT5Account
        expected_server: Nama server yang diharapkan

    Returns:
        True jika terhubung ke server yang benar
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Terhubung ke {server}, diharapkan {expected_server}")
        return False

    print(f"[OK] Terkonfirmasi: Terhubung ke {server}")
    return True

# Penggunaan:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Server salah!")
```

### 7) Pemformatan berbasis mata uang

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Format saldo dengan simbol mata uang akun.

    Args:
        account: instance MT5Account
        balance: Jumlah saldo

    Returns:
        String saldo yang diformat
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Petakan kode mata uang ke simbol
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Format berdasarkan mata uang
    if currency == "JPY":
        # JPY tidak menggunakan tempat desimal
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Penggunaan:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Output: Saldo: $10000.50
```

### 8) Membuat header sesi

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Dapatkan informasi sesi komprehensif untuk logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Dapatkan semua properti string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Penggunaan:
session = await get_session_info(account)
print(f"Sesi dimulai: {session.timestamp}")
print(f"Akun: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Mata Uang: {session.currency}")
```

---

## Pola Umum

### Identifikasi akun

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Buat pengidentifikasi akun unik untuk logging.

    Returns:
        String pengidentifikasi: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Penggunaan:
account_id = await get_account_identifier(account)
print(f"Trading sebagai: {account_id}")
# Output: Trading sebagai: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validator mata uang

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validasi mata uang akun ada dalam daftar yang diizinkan.

    Args:
        account: instance MT5Account
        allowed_currencies: Daftar kode mata uang yang diizinkan (mis., ["USD", "EUR"])

    Returns:
        True jika mata uang diizinkan
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Mata uang {currency} tidak diizinkan. Diizinkan: {allowed_currencies}")
        return False

    print(f"[OK] Mata uang {currency} valid")
    return True

# Penggunaan:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Mata uang akun tidak didukung")
```

### Pemeriksa lingkungan server

```python
async def get_environment(account: MT5Account) -> str:
    """
    Tentukan lingkungan (production/demo) berdasarkan nama server.

    Returns:
        "PRODUCTION", "DEMO", atau "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Penggunaan:
env = await get_environment(account)
print(f"Lingkungan: {env}")

if env == "PRODUCTION":
    print("[WARNING] Trading pada server PRODUCTION!")
```

---

## 📚 Lihat juga

* [account_summary](./account_summary.md) - Dapatkan semua properti akun dalam satu panggilan (DIREKOMENDASIKAN)
* [account_info_double](./account_info_double.md) - Dapatkan properti akun double tertentu
* [account_info_integer](./account_info_integer.md) - Dapatkan properti akun integer tertentu
