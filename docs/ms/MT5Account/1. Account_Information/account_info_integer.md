# Mendapatkan Sifat Integer Akaun

> **Permintaan:** sifat akaun jenis integer tertentu daripada terminal **MT5** menggunakan pengecam sifat.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.account_info_integer(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountInformation`
* **Takrifan proto:** `AccountInfoInteger` (ditakrifkan dalam `mt5-term-api-account-information.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountInformation`
* **Kaedah:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Klien peringkat rendah (dijana):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan sifat akaun jenis integer tertentu mengikut ID (login, leveraj, mod dagangan, dll.).
* **Mengapa anda perlukannya.** Dapatkan tetapan akaun individu tanpa mengambil semua data. Berguna untuk semakan konfigurasi.
* **Bila hendak guna.** Gunakan `account_summary()` untuk berbilang sifat. Gunakan kaedah ini untuk pertanyaan sifat tunggal.

---

## 🎯 Tujuan

Gunakannya untuk menanya sifat akaun integer tertentu:

* Dapatkan nombor login akaun
* Semak leveraj akaun
* Sahkan kebenaran dagangan (dagangan dibenarkan, expert dibenarkan)
* Semak mod dagangan akaun (demo/real/contest)
* Dapatkan had pending order maksimum
* Sahkan mod pengiraan margin
* Semak tetapan FIFO close dan hedge

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Tandatangan Kaedah

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Mesej permintaan:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                             | Penerangan                                              |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Pengecam sifat yang menentukan sifat mana untuk diambil |
| `deadline`    | `datetime` (pilihan)              | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (pilihan)  | Event untuk membatalkan operasi                         |

**Pilihan deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Dengan deadline (disyorkan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Dengan cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Tiada deadline (guna timeout lalai jika dikonfigurasikan)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Output

| Medan             | Jenis   | Jenis Python | Penerangan                                       |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Nilai sifat akaun yang diminta                   |

**Nilai pulangan:** Kaedah ini terus mengembalikan `int` (diekstrak daripada `AccountInfoIntegerData.requested_value`).

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Jadual menunjukkan nama pemalar yang dipermudahkan untuk kebolehbacaan.
> Dalam kod Python, anda boleh menggunakan sama ada bentuk penuh atau pendek:
>
> **Format penuh:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Format pendek:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Kedua-dua bentuk sah dalam protobuf Python. Kami mengesyorkan **format pendek** untuk kesederhanaan.

### `AccountInfoIntegerPropertyType`

Ditakrifkan dalam `mt5-term-api-account-information.proto`.

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Nombor akaun |
| `ACCOUNT_TRADE_MODE` | 1 | Mod dagangan akaun (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Leveraj akaun |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Bilangan maksimum pending order aktif yang dibenarkan |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Mod untuk menetapkan margin minimum yang dibenarkan |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Dagangan dibenarkan untuk akaun semasa |
| `ACCOUNT_TRADE_EXPERT` | 6 | Dagangan dibenarkan untuk Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Mod pengiraan margin |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Bilangan digit selepas titik perpuluhan untuk mata wang akaun |
| `ACCOUNT_FIFO_CLOSE` | 9 | Bendera bahawa posisi hanya boleh ditutup mengikut peraturan FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging dibenarkan |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Akses pemalar secara terus
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# atau guna nama enum penuh
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Utamakan account_summary:** Untuk berbilang sifat, guna `account_summary()` sebaliknya bagi mengelakkan berbilang pusingan ulang-alik.
* **Sambungan diperlukan:** Anda mesti memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan kaedah ini.
* **Nilai boolean:** Sifat seperti `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` mengembalikan 1 (true) atau 0 (false).
* **Keselamatan thread:** Semua kaedah async selamat untuk dipanggil secara serentak daripada berbilang tugas asyncio.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak disediakan. 
  Untuk kawalan eksplisit (cth. dalam senario penstriman), hantar `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan leveraj akaun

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

        # Dapatkan leveraj
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Leveraj Akaun: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Dapatkan nombor login akaun

```python
async def get_account_login(account: MT5Account) -> int:
    """Dapatkan nombor login akaun"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Penggunaan:
login = await get_account_login(account)
print(f"Login Akaun: {login}")
```

### 3) Semak sama ada dagangan dibenarkan

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Semak sama ada dagangan dibenarkan untuk akaun ini.

    Returns:
        True jika dagangan dibenarkan, False jika sebaliknya
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Mengembalikan 1 (true) atau 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Dagangan dibenarkan")
    else:
        print("[ERROR] Dagangan dilumpuhkan")

    return is_allowed

# Penggunaan:
if await is_trading_allowed(account):
    # Letak order
    pass
else:
    print("Tidak boleh berdagang pada akaun ini")
```

### 4) Semak kebenaran Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Semak sama ada Expert Advisor dibenarkan untuk berdagang"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Penggunaan:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor boleh berdagang")
else:
    print("[ERROR] Expert Advisor dilumpuhkan")
```

### 5) Dapatkan had pending order maksimum

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Dapatkan bilangan maksimum pending order yang dibenarkan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Penggunaan:
max_orders = await get_max_pending_orders(account)
print(f"Pending order maksimum: {max_orders}")

if max_orders == 0:
    print("[WARNING] Tiada had pada pending order (atau tanpa had)")
```

### 6) Semak jenis akaun (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Dapatkan mod dagangan akaun.

    Returns:
        "DEMO", "CONTEST", atau "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Peta ke nama yang boleh dibaca
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Jenis Akaun: {mode_name}")

    return mode_name

# Penggunaan:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Berjalan pada akaun demo")
elif account_type == "REAL":
    print("[CRITICAL] Berjalan pada akaun real - berhati-hati!")
```

### 7) Semak tetapan hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Semak sama ada hedging dan FIFO close didayakan"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Semak sama ada hedging dibenarkan
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Semak peraturan FIFO close
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Tetapan Hedging:")
    print(f"  Hedging dibenarkan: {'Ya' if hedge_allowed else 'Tidak'}")
    print(f"  FIFO close: {'Didayakan' if fifo_close else 'Dilumpuhkan'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Penggunaan:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Boleh buka posisi bertentangan pada simbol yang sama")
else:
    print("[INFO] Tidak boleh hedge - hanya mod netting")
```

---

## Corak Lazim

### Pengesahan pra-dagangan

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Sahkan akaun sedia untuk berdagang.

    Returns:
        True jika akaun sedia untuk berdagang
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Semak dagangan dibenarkan
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Dagangan dilumpuhkan pada akaun ini")
        return False

    # Semak leveraj munasabah
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Tetapan leveraj tidak sah")
        return False

    print(f"[OK] Akaun sedia untuk berdagang (Leveraj: 1:{leverage})")
    return True
```

### Penyemak jenis akaun

```python
async def require_demo_account(account: MT5Account):
    """Pastikan kita berjalan pada akaun demo (semakan keselamatan)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Skrip ini memerlukan akaun DEMO! Mod semasa: {trade_mode}"
        )

    print("[OK] Disahkan: Berjalan pada akaun DEMO")
```

---

## 📚 Lihat juga

* [account_summary](./account_summary.md) - Dapatkan semua sifat akaun dalam satu panggilan (DISYORKAN)
* [account_info_double](./account_info_double.md) - Dapatkan sifat akaun double tertentu
* [account_info_string](./account_info_string.md) - Dapatkan sifat akaun string tertentu
