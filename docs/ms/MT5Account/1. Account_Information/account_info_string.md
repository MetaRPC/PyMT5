# Mendapatkan Sifat String Akaun

> **Permintaan:** sifat akaun jenis string tertentu daripada terminal **MT5** menggunakan pengecam sifat.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.account_info_string(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountInformation`
* **Takrifan proto:** `AccountInfoString` (ditakrifkan dalam `mt5-term-api-account-information.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountInformation`
* **Kaedah:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Klien peringkat rendah (dijana):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan sifat akaun jenis string tertentu mengikut ID (nama, pelayan, mata wang, syarikat).
* **Mengapa anda perlukannya.** Dapatkan sifat teks akaun individu tanpa mengambil semua data. Berguna untuk pengelogan dan konfigurasi.
* **Bila hendak guna.** Gunakan `account_summary()` untuk berbilang sifat. Gunakan kaedah ini untuk pertanyaan sifat tunggal.

---

## 🎯 Tujuan

Gunakannya untuk menanya sifat akaun string tertentu:

* Dapatkan nama pemilik akaun
* Dapatkan nama pelayan dagangan
* Dapatkan mata wang akaun (USD, EUR, dll.)
* Dapatkan nama broker/syarikat
* Sahkan sambungan pelayan
* Log butiran akaun

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Tandatangan Kaedah

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Mesej permintaan:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                             | Penerangan                                              |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Pengecam sifat yang menentukan sifat mana untuk diambil |
| `deadline`    | `datetime` (pilihan)              | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (pilihan)  | Event untuk membatalkan operasi                         |

**Pilihan deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Dengan deadline (disyorkan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Dengan cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Tiada deadline (guna timeout lalai jika dikonfigurasikan)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Output

| Medan             | Jenis    | Jenis Python | Penerangan                                       |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Nilai sifat akaun yang diminta                   |

**Nilai pulangan:** Kaedah ini terus mengembalikan `str` (diekstrak daripada `AccountInfoStringData.requested_value`).

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, anda patut menggunakan laluan kelas enum penuh untuk keselamatan jenis dan kejelasan:
>
> **Disyorkan:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Juga sah:** `account_info_pb2.ACCOUNT_CURRENCY` (akses terus)
>
> Kami mengesyorkan **format penuh** untuk sokongan IDE yang lebih baik dan untuk mengelakkan kekeliruan antara jenis sifat yang berbeza.

### `AccountInfoStringPropertyType`

Ditakrifkan dalam `mt5-term-api-account-information.proto`.

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Nama klien |
| `ACCOUNT_SERVER` | 1 | Nama pelayan dagangan |
| `ACCOUNT_CURRENCY` | 2 | Mata wang akaun (USD, EUR, dll.) |
| `ACCOUNT_COMPANY` | 3 | Nama syarikat yang berkhidmat untuk akaun |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Disyorkan: guna laluan kelas enum penuh
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Juga sah: akses terus (tetapi kurang jelas)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Nota & Petua

* **Utamakan account_summary:** Untuk berbilang sifat, guna `account_summary()` sebaliknya bagi mengelakkan berbilang pusingan ulang-alik.
* **Sambungan diperlukan:** Anda mesti memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan kaedah ini.
* **Format mata wang:** Mata wang dikembalikan sebagai kod 3-huruf (USD, EUR, GBP, dll.).

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan mata wang akaun

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Cipta instance akaun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Sambung dahulu
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Tetapkan deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Dapatkan mata wang
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Mata Wang Akaun: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Dapatkan nama pemilik akaun

```python
async def get_account_name(account: MT5Account) -> str:
    """Dapatkan nama pemilik akaun"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Penggunaan:
name = await get_account_name(account)
print(f"Nama Akaun: {name}")
```

### 3) Dapatkan nama pelayan dagangan

```python
async def get_server_name(account: MT5Account) -> str:
    """Dapatkan nama pelayan dagangan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Penggunaan:
server = await get_server_name(account)
print(f"Pelayan Dagangan: {server}")
```

### 4) Dapatkan nama syarikat broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """Dapatkan nama broker/syarikat"""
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

### 5) Log butiran akaun

```python
async def log_account_details(account: MT5Account):
    """Log semua sifat string akaun"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Dapatkan semua sifat string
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

    # Log butiran
    print(f"=" * 50)
    print(f"Butiran Akaun:")
    print(f"  Pemilik: {name}")
    print(f"  Pelayan: {server}")
    print(f"  Mata wang: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Penggunaan:
await log_account_details(account)
```

### 6) Sahkan sambungan pelayan

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Sahkan kita disambungkan ke pelayan yang dijangka.

    Args:
        account: instance MT5Account
        expected_server: Nama pelayan yang dijangka

    Returns:
        True jika disambungkan ke pelayan yang betul
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Disambungkan ke {server}, dijangka {expected_server}")
        return False

    print(f"[OK] Disahkan: Disambungkan ke {server}")
    return True

# Penggunaan:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Pelayan salah!")
```

### 7) Pemformatan berasaskan mata wang

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formatkan baki dengan simbol mata wang akaun.

    Args:
        account: instance MT5Account
        balance: Jumlah baki

    Returns:
        String baki yang diformatkan
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Peta kod mata wang ke simbol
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

    # Formatkan berdasarkan mata wang
    if currency == "JPY":
        # JPY tidak menggunakan tempat perpuluhan
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Penggunaan:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Baki: {formatted}")  # Output: Baki: $10000.50
```

### 8) Jana pengepala sesi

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
    """Dapatkan maklumat sesi yang menyeluruh untuk pengelogan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Dapatkan semua sifat string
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
print(f"Sesi bermula: {session.timestamp}")
print(f"Akaun: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Mata wang: {session.currency}")
```

---

## Corak Lazim

### Pengenalan akaun

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Jana pengecam akaun unik untuk pengelogan.

    Returns:
        String pengecam: "name@server (broker)"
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
print(f"Berdagang sebagai: {account_id}")
# Output: Berdagang sebagai: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Pengesah mata wang

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Sahkan mata wang akaun ada dalam senarai yang dibenarkan.

    Args:
        account: instance MT5Account
        allowed_currencies: Senarai kod mata wang yang dibenarkan (cth. ["USD", "EUR"])

    Returns:
        True jika mata wang dibenarkan
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Mata wang {currency} tidak dibenarkan. Dibenarkan: {allowed_currencies}")
        return False

    print(f"[OK] Mata wang {currency} sah")
    return True

# Penggunaan:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Mata wang akaun tidak disokong")
```

### Penyemak persekitaran pelayan

```python
async def get_environment(account: MT5Account) -> str:
    """
    Tentukan persekitaran (production/demo) berdasarkan nama pelayan.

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
print(f"Persekitaran: {env}")

if env == "PRODUCTION":
    print("[WARNING] Berdagang pada pelayan PRODUCTION!")
```

---

## 📚 Lihat juga

* [account_summary](./account_summary.md) - Dapatkan semua sifat akaun dalam satu panggilan (DISYORKAN)
* [account_info_double](./account_info_double.md) - Dapatkan sifat akaun double tertentu
* [account_info_integer](./account_info_integer.md) - Dapatkan sifat akaun integer tertentu
