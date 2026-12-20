# Mendapatkan Margin Bebas (`get_free_margin`)

> **Metode Sugar:** Mengembalikan margin yang tersedia untuk posisi baru dalam satu baris.

**Informasi API:**

* **Metode:** `sugar.get_free_margin()`
* **Mengembalikan:** Margin bebas sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `free_margin` | `float` | Margin yang tersedia untuk trading |

---

## 🏛️ Esensial

* **Apa ini:** Equity dikurangi margin yang digunakan - dana yang tersedia untuk membuka posisi baru.
* **Mengapa Anda membutuhkannya:** Memverifikasi Anda memiliki cukup margin sebelum membuka trade.
* **Rumus:** Margin Bebas = Equity - Margin Terpakai

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_free_margin()
    ↓ memanggil
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ memanggil
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Memanggil service dengan konstanta ACCOUNT_MARGIN_FREE
2. **Lapisan Service:** Meminta properti tertentu dari account
3. **Lapisan Account:** Panggilan gRPC dengan enum properti
4. **Hasil:** Margin yang tersedia dihitung oleh MT5

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kapan Digunakan

**Sebelum trading** - Selalu periksa sebelum membuka posisi baru

**Penentuan ukuran posisi** - Menghitung volume aman maksimum

**Manajemen risiko** - Memastikan buffer margin yang cukup

**Beberapa order** - Memverifikasi margin untuk trade yang direncanakan

**Mencegah kegagalan** - Menghindari error "not enough money"

---

## 🔗 Contoh Penggunaan

### 1) Periksa sebelum membuka posisi

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Margin tidak cukup untuk trading")
    return

# Aman untuk melanjutkan
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Menghitung ukuran posisi maksimum

```python
free_margin = await sugar.get_free_margin()
# Asumsikan 1 lot membutuhkan ~1000 margin
max_lots = free_margin / 1000

print(f"Margin Bebas:  ${free_margin:.2f}")
print(f"Lot Maks:     {max_lots:.2f}")

# Lebih baik: gunakan calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Memantau kesehatan margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Margin Terpakai:  ${margin:.2f}")
print(f"Margin Bebas:  ${free_margin:.2f}")
print(f"Level Margin: {margin_level:.0f}%")

if free_margin < 500:
    print("PERINGATAN: Margin bebas rendah!")
```

---

## Metode Terkait

**Metode terkait margin:**

* `get_margin()` - Margin yang sedang digunakan
* `get_equity()` - Nilai akun total
* `get_margin_level()` - Persentase level margin
* `calculate_required_margin()` - Menghitung margin untuk trade yang direncanakan
* `can_open_position()` - Memvalidasi apakah trade memungkinkan

**Pola pemeriksaan margin:**
```python
# Pemeriksaan manual
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Aman untuk trading
    pass

# Atau gunakan helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Jebakan Umum

### 1) Tidak memeriksa margin sebelum trading

```python
# SALAH - trading tanpa pemeriksaan margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # Bisa gagal!

# BENAR - verifikasi margin bebas terlebih dahulu
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Perkiraan kasar
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Menggunakan nilai margin yang usang

```python
# SALAH - memeriksa sekali dan menggunakan ulang
free_margin = await sugar.get_free_margin()
# ... nanti ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin mungkin sudah berubah!

# BENAR - periksa sebelum setiap trade
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Tips Pro

1. **Selalu periksa** - Jangan pernah trading tanpa memverifikasi margin bebas

2. **Gunakan calculate_required_margin()** - Lebih akurat daripada perkiraan kasar

3. **Sisakan buffer** - Jangan gunakan 100% margin bebas (sisakan 20-30% untuk keamanan)

4. **Margin berubah** - Margin bebas diperbarui pada setiap tick harga

5. **Gunakan can_open_position()** - Menggabungkan pemeriksaan margin dengan validasi lainnya

---

## 📚 Lihat Juga

- [get_margin](get_margin.md) - Mendapatkan margin yang digunakan
- [get_margin_level](get_margin_level.md) - Mendapatkan persentase level margin
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Menghitung margin yang dibutuhkan untuk suatu trade
