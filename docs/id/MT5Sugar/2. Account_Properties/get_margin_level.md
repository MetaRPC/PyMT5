# Mendapatkan Level Margin (`get_margin_level`)

> **Metode Sugar:** Mengembalikan persentase level margin (Equity/Margin × 100) dalam satu baris.

**Informasi API:**

* **Metode:** `sugar.get_margin_level()`
* **Mengembalikan:** Level margin sebagai `float` (persentase)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `margin_level` | `float` | Persentase level margin |

---

## 🏛️ Esensial

* **Apa ini:** Rasio equity terhadap margin terpakai yang dinyatakan sebagai persentase.
* **Mengapa Anda membutuhkannya:** Memantau kesehatan akun dan menghindari margin call.
* **Rumus:** Level Margin = (Equity / Margin Terpakai) × 100

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_margin_level()
    ↓ memanggil
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ memanggil
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Memanggil service dengan konstanta ACCOUNT_MARGIN_LEVEL
2. **Lapisan Service:** Meminta properti level margin
3. **Lapisan Account:** Panggilan gRPC ke terminal
4. **Hasil:** Level margin yang telah dihitung sebelumnya dari MT5

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kapan Digunakan

**Pemantauan risiko** - Memeriksa keamanan akun secara terus-menerus

**Pencegahan stop-out** - Menghindari penutupan posisi secara paksa

**Manajemen posisi** - Menentukan kapan menutup atau mengurangi posisi

**Batas trading** - Menetapkan ambang batas level margin minimum

**Sistem otomatis** - Memicu peringatan atau tindakan berdasarkan level

---

## 🔗 Contoh Penggunaan

### 1) Pemeriksaan level margin dasar

```python
margin_level = await sugar.get_margin_level()
print(f"Level Margin: {margin_level:.2f}%")

if margin_level < 200:
    print("PERINGATAN: Level margin rendah")
# Output: Level Margin: 450.00%
```

---

### 2) Manajemen posisi berbasis risiko

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITIS: Stop-out segera terjadi!")
    # Tutup posisi yang merugi
    await sugar.close_all_positions()
elif margin_level < 200:
    print("PERINGATAN: Kurangi eksposur")
    # Tutup 50% posisi
elif margin_level > 500:
    print("Aman untuk trading")
```

---

### 3) Dasbor margin lengkap

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("DASBOR KESEHATAN MARGIN")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Margin Terpakai:   ${margin:>10,.2f}")
print(f"Margin Bebas:   ${free_margin:>10,.2f}")
print(f"Level Margin:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Metode Terkait

**Metode analisis margin:**

* `get_equity()` - Nilai akun total
* `get_margin()` - Margin yang digunakan
* `get_free_margin()` - Margin yang tersedia
* `get_balance()` - Saldo akun
* `get_account_info()` - Semua data akun sekaligus

**Memahami level margin:**
```python
# Perhitungan manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Atau dapatkan langsung dari MT5
margin_level = await sugar.get_margin_level()

# Keduanya harus sama
```

---

## Jebakan Umum

### 1) Tidak memahami ambang batas level margin

```python
# SALAH - tidak mengetahui batas broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Perlu menutup posisi")  # Terlambat!

# BENAR - bertindak lebih awal
if margin_level < 200:
    print("Kurangi eksposur sekarang")
elif margin_level < 100:
    print("KRITIS: Tutup posisi segera")
```

### 2) Mengabaikan kasus margin nol

```python
# SALAH - pembagian dengan nol ketika tidak ada posisi
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error jika margin = 0!

# BENAR - gunakan get_margin_level() atau periksa terlebih dahulu
margin_level = await sugar.get_margin_level()
# Atau manual dengan pemeriksaan:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Tips Pro

1. **Ambang batas broker** - Level stop-out umum: 20-50%, margin call: 80-100%

2. **Pantau terus-menerus** - Dalam trading live, periksa setiap beberapa menit

3. **Atur peringatan** - Picu peringatan pada 200%, 150%, 100%

4. **Bertindak lebih awal** - Jangan menunggu margin call - kurangi posisi pada 200%

5. **Nol = Tidak ada posisi** - Level margin adalah 0 ketika Anda tidak memiliki posisi terbuka

---

## 📚 Lihat Juga

- [get_margin](get_margin.md) - Mendapatkan margin yang digunakan
- [get_free_margin](get_free_margin.md) - Mendapatkan margin yang tersedia untuk trading
- [get_equity](get_equity.md) - Mendapatkan equity (saldo + P/L mengambang)
