# Mendapatkan Sifat Double Akaun

> **Permintaan:** sifat akaun jenis double tertentu daripada terminal **MT5** menggunakan pengecam sifat.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.account_info_double(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountInformation`
* **Takrifan proto:** `AccountInfoDouble` (ditakrifkan dalam `mt5-term-api-account-information.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountInformation`
* **Kaedah:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Klien peringkat rendah (dijana):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan sifat akaun jenis double tertentu mengikut ID (baki, Equity, margin, dll.).
* **Mengapa anda perlukannya.** Dapatkan metrik akaun individu tanpa mengambil semua data. Berguna untuk semakan berfokus.
* **Bila hendak guna.** Gunakan `account_summary()` untuk berbilang sifat. Gunakan kaedah ini untuk pertanyaan sifat tunggal.

---

## 🎯 Tujuan

Gunakannya untuk menanya sifat akaun berangka tertentu:

* Semak baki akaun sebelum berdagang
* Pantau penggunaan margin dan tahap margin
* Sahkan ketersediaan margin bebas
* Jejak keuntungan/kerugian terapung
* Pantau tahap margin call dan stop out

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Tandatangan Kaedah

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Mesej permintaan:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                             | Penerangan                                              |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Pengecam sifat yang menentukan sifat mana untuk diambil |
| `deadline`    | `datetime` (pilihan)              | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (pilihan)  | Event untuk membatalkan operasi                         |

**Pilihan deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Dengan deadline (disyorkan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Dengan cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Kemudian: cancel_event.set()

# 3. Tiada deadline (guna timeout lalai jika dikonfigurasikan)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Output

| Medan             | Jenis     | Jenis Python | Penerangan                                       |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Nilai sifat akaun yang diminta                   |

**Nilai pulangan:** Kaedah ini terus mengembalikan `float` (diekstrak daripada `AccountInfoDoubleData.requested_value`).

---

## 🧱 Enum berkaitan (daripada proto)

> **💡 Nota:** Jadual menunjukkan nama pemalar yang dipermudahkan untuk kebolehbacaan.
> Dalam kod Python, anda boleh menggunakan sama ada bentuk penuh atau pendek:
>
> **Format penuh:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Format pendek:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Kedua-dua bentuk sah dalam protobuf Python. Kami mengesyorkan **format pendek** untuk kesederhanaan.

### `AccountInfoDoublePropertyType`

Ditakrifkan dalam `mt5-term-api-account-information.proto`.

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Baki akaun dalam mata wang deposit |
| `ACCOUNT_CREDIT` | 1 | Kredit akaun dalam mata wang deposit |
| `ACCOUNT_PROFIT` | 2 | Keuntungan semasa akaun dalam mata wang deposit |
| `ACCOUNT_EQUITY` | 3 | Equity akaun dalam mata wang deposit |
| `ACCOUNT_MARGIN` | 4 | Margin akaun yang digunakan dalam mata wang deposit |
| `ACCOUNT_MARGIN_FREE` | 5 | Margin bebas akaun dalam mata wang deposit |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Tahap margin akaun dalam peratus |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Tahap margin call (dalam % atau mata wang deposit) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Tahap margin stop out (dalam % atau mata wang deposit) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Margin awal (dikhususkan untuk pending order) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Margin penyelenggaraan (Equity minimum yang dikhususkan) |
| `ACCOUNT_ASSETS` | 11 | Aset semasa akaun |
| `ACCOUNT_LIABILITIES` | 12 | Liabiliti semasa pada akaun |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Jumlah komisen disekat semasa |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Akses pemalar secara terus
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# atau guna nama enum penuh
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Jenis sifat:** Tahap margin call dan stop out boleh dalam peratus atau mata wang deposit bergantung pada tetapan akaun.
* **Keselamatan thread:** Semua kaedah async selamat untuk dipanggil secara serentak daripada berbilang tugas asyncio.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan baki akaun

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

        # Dapatkan baki
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Baki Akaun: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Dapatkan Equity semasa

```python
async def get_equity(account: MT5Account) -> float:
    """Dapatkan Equity akaun semasa"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Penggunaan:
equity = await get_equity(account)
print(f"Equity Semasa: ${equity:.2f}")
```

### 3) Semak tahap margin sebelum berdagang

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Semak sama ada tahap margin melebihi ambang minimum.

    Args:
        account: instance MT5Account
        min_level: Tahap margin minimum yang diperlukan (%)

    Returns:
        True jika tahap margin mencukupi

    Raises:
        ValueError: Jika tahap margin di bawah minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Tahap Margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Tahap margin {margin_level:.2f}% di bawah minimum {min_level:.2f}%"
        )

    return True

# Penggunaan:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Selamat untuk berdagang")
except ValueError as e:
    print(f"[ERROR] Tidak boleh berdagang: {e}")
```

### 4) Dapatkan margin bebas

```python
async def get_free_margin(account: MT5Account) -> float:
    """Dapatkan margin bebas yang tersedia"""
    # Tiada deadline - guna timeout lalai
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Penggunaan:
free_margin = await get_free_margin(account)
print(f"Margin Bebas: ${free_margin:.2f}")
```

### 5) Pantau keuntungan/kerugian terapung

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Pantau P/L terapung setiap N saat"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Floating P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_profit(account, interval=5.0)  # Kemas kini setiap 5 saat
```

### 6) Semak berbilang sifat secara berurutan

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Dapatkan maklumat margin yang menyeluruh"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Dapatkan margin digunakan
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Dapatkan margin bebas
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Dapatkan tahap margin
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
print(f"Maklumat Margin:")
print(f"  Digunakan: ${info.used_margin:.2f}")
print(f"  Bebas: ${info.free_margin:.2f}")
print(f"  Tahap: {info.margin_level:.2f}%")

# Nota: Untuk prestasi lebih baik, guna account_summary() sebaliknya
# untuk mendapatkan semua sifat dalam satu panggilan
```

### 7) Dengan cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Dapatkan baki dengan sokongan pembatalan"""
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

# Mula operasi
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Batalkan selepas 1 saat
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Dibatalkan oleh pengguna")
```

---

## 🔧 Corak Lazim

### Semakan dagangan selamat

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Semak sama ada akaun mempunyai margin bebas yang cukup untuk berdagang.

    Args:
        account: instance MT5Account
        required_margin: Margin yang diperlukan untuk dagangan

    Returns:
        True jika margin mencukupi tersedia
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margin tidak mencukupi: perlu ${required_margin:.2f}, ada ${free_margin:.2f}")
        return False

    print(f"[OK] Margin mencukupi: ${free_margin:.2f} tersedia")
    return True
```

### Sistem amaran tahap margin

```python
async def check_margin_warning(account: MT5Account):
    """Semak tahap margin dan beri amaran jika terlalu rendah"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Tahap margin {level:.2f}% - Stop out hampir tiba!")
    elif level < 200:
        print(f"[WARNING] Tahap margin {level:.2f}% - Zon margin call")
    elif level < 500:
        print(f"[CAUTION] Tahap margin {level:.2f}% - Pantau dengan teliti")
    else:
        print(f"[OK] Tahap margin {level:.2f}%")
```

### Semakan kesihatan akaun

```python
async def check_account_health(account: MT5Account):
    """Semakan kesihatan akaun yang menyeluruh"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Dapatkan semua metrik kritikal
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

    print(f"Laporan Kesihatan Akaun:")
    print(f"  Baki: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Floating P/L: ${profit:+.2f}")
    print(f"  Tahap Margin: {margin_level:.2f}%")

    # Skor kesihatan
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Lihat juga

* [account_summary](./account_summary.md) - Dapatkan semua sifat akaun dalam satu panggilan (DISYORKAN)
* [account_info_integer](./account_info_integer.md) - Dapatkan sifat akaun integer tertentu
* [account_info_string](./account_info_string.md) - Dapatkan sifat akaun string tertentu
