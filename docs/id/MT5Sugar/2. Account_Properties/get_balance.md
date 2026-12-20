# Mendapatkan Saldo Akun (`get_balance`)

> **Metode Sugar:** Mengembalikan saldo akun saat ini dalam satu baris.

**Informasi API:**

* **Metode:** `sugar.get_balance()`
* **Mengembalikan:** Saldo saat ini sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `balance` | `float` | Saldo akun saat ini |

---

## 🏛️ Esensial

* **Apa ini:** Mendapatkan saldo akun Anda - uang yang Anda miliki sebelum memperhitungkan posisi terbuka.
* **Mengapa Anda membutuhkannya:** Memeriksa dana yang tersedia, menghitung jumlah risiko, memvalidasi sebelum trading.
* **Pemeriksaan kewajaran:** Saldo <= Equity (equity mencakup P/L mengambang).

---

## ⚡ Di Balik Layar

Metode ini mendemonstrasikan arsitektur tiga lapis dalam praktiknya:

```
MT5Sugar.get_balance()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Metode async sederhana tanpa parameter
2. **Lapisan Service:** Memanggil `account_summary()` dan mengekstrak field `balance` dari dataclass AccountSummary
3. **Lapisan Account:** Melakukan panggilan gRPC ke terminal MT5, mengembalikan objek Data protobuf
4. **Hasil:** Nilai float bersih yang siap digunakan

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kapan Digunakan

**Sebelum trading** - Memeriksa apakah Anda memiliki cukup dana

**Perhitungan risiko** - Menghitung ukuran posisi berdasarkan saldo

**Pemantauan** - Melacak nilai akun

**Pelaporan** - Menghasilkan laporan akun

**Validasi** - Memastikan dana cukup untuk trading

---

## 🔗 Contoh Penggunaan

### 1) Penggunaan dasar

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Output: Saldo: $10000.00
```

---

### 2) Periksa sebelum trading

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Saldo tidak cukup untuk trading")
    return

print("Saldo cukup - melanjutkan trade")
```

---

### 3) Menghitung jumlah risiko

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:     ${balance:.2f}")
print(f"Risiko (2%):   ${risk_amount:.2f}")

# Lebih baik: gunakan calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Ukuran lot:    {lot_size:.2f}")
```

---

## Metode Terkait

**Metode saldo lainnya:**

* `get_equity()` - Saldo + P/L mengambang
* `get_margin()` - Margin yang digunakan
* `get_free_margin()` - Margin yang tersedia untuk trading
* `get_floating_profit()` - Keuntungan/kerugian mengambang saat ini
* `get_account_info()` - Mendapatkan semua data akun sekaligus

**Pola yang direkomendasikan:**

```python
# Alih-alih memanggil get_balance, get_equity, dll. secara terpisah:
account_info = await sugar.get_account_info()
# Sekarang Anda memiliki: balance, equity, margin, free_margin, profit, dll.
```

---

## Jebakan Umum

### 1) Tertukar antara Balance dan Equity

```python
# SALAH - menggunakan Saldo padahal Anda membutuhkan Equity
balance = await sugar.get_balance()  # Tidak mencakup posisi terbuka!

# BENAR - gunakan Equity untuk nilai akun total
equity = await sugar.get_equity()  # Mencakup P/L mengambang
```

### 2) Tidak menggunakan await

```python
# SALAH - lupa await
balance = sugar.get_balance()  # Mengembalikan coroutine, bukan float!

# BENAR - selalu await metode async
balance = await sugar.get_balance()
```

---

## Tips Pro

1. **Gunakan get_account_info()** - Lebih efisien daripada memanggil banyak metode

2. **Saldo untuk perhitungan risiko** - Gunakan saldo (bukan equity) untuk penentuan ukuran posisi

3. **Periksa sebelum trading** - Selalu verifikasi saldo yang cukup

4. **Lacak perubahan** - Pantau saldo untuk mengukur kinerja

5. **Equity adalah kenyataan** - Saldo bersifat historis, Equity bersifat terkini

---

## 📚 Lihat Juga

- [get_equity](get_equity.md) - Mendapatkan equity (saldo + P/L mengambang)
- [get_account_info](get_account_info.md) - Mendapatkan semua data akun sekaligus
