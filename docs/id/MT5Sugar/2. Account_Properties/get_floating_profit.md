# Mendapatkan Keuntungan Mengambang (`get_floating_profit`)

> **Metode Sugar:** Mengembalikan total P/L belum terealisasi dari semua posisi terbuka.

**Informasi API:**

* **Metode:** `sugar.get_floating_profit()`
* **Mengembalikan:** Keuntungan/kerugian mengambang sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `profit` | `float` | Total keuntungan mengambang (positif) atau kerugian (negatif) |

---

## 🏛️ Esensial

* **Apa ini:** Jumlah keuntungan/kerugian belum terealisasi dari semua posisi terbuka.
* **Mengapa Anda membutuhkannya:** Melacak kinerja secara real-time tanpa menutup posisi.
* **Rumus:** P/L Mengambang = Equity - Saldo

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_floating_profit()
    ↓ memanggil
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ memanggil
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Memanggil service dengan konstanta ACCOUNT_PROFIT
2. **Lapisan Service:** Meminta properti profit dari account
3. **Lapisan Account:** Panggilan gRPC ke terminal
4. **Hasil:** Jumlah P/L semua posisi terbuka, diperbarui pada setiap tick

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kapan Digunakan

**Pelacakan kinerja** - Memantau keuntungan tanpa menutup

**Manajemen risiko** - Memeriksa apakah kerugian melebihi batas

**Keputusan take profit** - Menentukan kapan menutup posisi yang menguntungkan

**Pemantauan stop loss** - Melacak apakah kerugian dapat diterima

**Tampilan dasbor** - Menampilkan P/L akun secara real-time

---

## 🔗 Contoh Penggunaan

### 1) Pemeriksaan P/L mengambang dasar

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Keuntungan: +${profit:.2f}")
else:
    print(f"Kerugian: ${profit:.2f}")

# Output: Keuntungan: +$125.50
```

---

### 2) Melacak kinerja vs saldo

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verifikasi: equity harus sama dengan balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Saldo Awal: ${balance:.2f}")
print(f"P/L Mengambang:     ${floating_pl:+.2f}")
print(f"Equity Saat Ini:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Imbal Hasil:           {profit_percent:+.2f}%")
```

---

### 3) Manajemen risiko - tutup jika batas kerugian terlampaui

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:      ${balance:.2f}")
print(f"P/L Mengambang: ${floating_pl:+.2f}")
print(f"Kerugian Maks:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Batas kerugian terlampaui - menutup semua posisi")
    await sugar.close_all_positions()
```

---

## Metode Terkait

**Metode pelacakan P/L:**

* `get_balance()` - Modal awal + trade yang ditutup
* `get_equity()` - Saldo + P/L mengambang
* `get_total_profit()` - Alias untuk get_floating_profit()
* `get_profit_by_symbol()` - P/L untuk simbol tertentu
* `get_profit()` - Keuntungan historis untuk suatu periode

**Hubungan P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Ini setara:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Jebakan Umum

### 1) Tertukar antara keuntungan mengambang dan terealisasi

```python
# SALAH - keuntungan mengambang BELUM terealisasi
floating_pl = await sugar.get_floating_profit()
print(f"Saya menghasilkan ${floating_pl:.2f}")  # Belum!

# BENAR - hanya ketika posisi ditutup
balance_before = await sugar.get_balance()
# ... tutup posisi ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Keuntungan terealisasi: ${realized_profit:.2f}")
```

### 2) Tidak menangani nilai negatif

```python
# SALAH - mengira keuntungan selalu positif
profit = await sugar.get_floating_profit()
print(f"Keuntungan: ${profit:.2f}")  # Membingungkan jika negatif!

# BENAR - tampilkan tanda secara eksplisit
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Keuntungan: +${profit:.2f}")
else:
    print(f"Kerugian: ${profit:.2f}")
```

---

## Tips Pro

1. **Diperbarui secara real-time** - P/L mengambang berubah pada setiap tick harga

2. **Belum terealisasi hingga ditutup** - Keuntungan mengambang bisa menghilang sebelum ditutup

3. **Gunakan untuk pemantauan** - Lacak tetapi jangan mengandalkannya untuk keputusan

4. **Rumus equity** - Equity = Saldo + P/L Mengambang (selalu)

5. **Pelacakan khusus simbol** - Gunakan `get_profit_by_symbol()` untuk simbol individual

---

## 📚 Lihat Juga

- [get_equity](get_equity.md) - Mendapatkan equity (saldo + P/L mengambang)
- [get_balance](get_balance.md) - Mendapatkan saldo akun saat ini
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Mendapatkan keuntungan untuk simbol tertentu
