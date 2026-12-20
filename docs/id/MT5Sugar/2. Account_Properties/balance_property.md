# Properti Saldo (`balance`)

> **Properti Async:** Sintaks alternatif untuk `get_balance()`.

**Informasi API:**

* **Properti:** `await sugar.balance`
* **Mengembalikan:** Saldo saat ini sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Properti

```python
@property
async def balance(self) -> float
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

* **Apa ini:** Sintaks properti Python untuk memperoleh saldo.
* **Mengapa menggunakannya:** Sintaks yang lebih bersih dan lebih Pythonic daripada `get_balance()`.
* **Perbedaan:** `await sugar.balance` vs `await sugar.get_balance()` - keduanya identik.

---

## ⚡ Di Balik Layar

```
await sugar.balance
    ↓ memanggil secara internal
sugar.get_balance()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil
MT5Account.account_summary()
    ↓ gRPC protobuf
Terminal MT5
```

**Apa yang terjadi:**

1. **Properti:** Meneruskan ke metode `get_balance()`
2. **Rantai yang sama:** Identik dengan memanggil `get_balance()` secara langsung

**File terkait:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Kapan Digunakan

**Sintaks yang lebih bersih** - Ketika Anda lebih menyukai gaya properti

**Akses cepat** - Kode yang lebih pendek untuk pemeriksaan saldo

**Kode Pythonic** - Sintaks Python yang lebih alami

---

## 🔗 Contoh Penggunaan

### 1) Sintaks properti vs metode

```python
# Menggunakan properti (lebih bersih)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Menggunakan metode (tradisional)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Keduanya IDENTIK
```

---

### 2) Gunakan dalam ekspresi

```python
# Sintaks properti terlihat lebih bersih
if await sugar.balance < 1000:
    print("Saldo rendah")

# vs sintaks metode
if await sugar.get_balance() < 1000:
    print("Saldo rendah")
```

---

### 3) Beberapa properti sekaligus

```python
# Sangat bersih dengan properti
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Keuntungan:  ${profit:+.2f}")
```

---

## Properti Terkait

**Properti async lainnya:**

* `equity` - Equity saat ini
* `margin` - Margin yang digunakan
* `free_margin` - Margin bebas
* `margin_level` - Persentase level margin
* `profit` - Keuntungan/kerugian mengambang

**Metode yang setara:**

* `get_balance()` - Hasil sama, sintaks berbeda
* `get_account_info()` - Mendapatkan semua data akun sekaligus

---

## Jebakan Umum

### 1) Lupa await

```python
# SALAH - await tidak ada
balance = sugar.balance  # Mengembalikan coroutine!

# BENAR - selalu await properti
balance = await sugar.balance
```

### 2) Mencoba menetapkan properti

```python
# SALAH - properti bersifat read-only
sugar.balance = 10000  # Tidak diizinkan!

# Properti hanya untuk MEMBACA
balance = await sugar.balance  # Benar
```

---

## Tips Pro

1. **Pilih gaya Anda** - Properti vs metode - keduanya bekerja identik

2. **Tetap async** - Harus await properti sama seperti metode

3. **Read-only** - Tidak dapat menetapkan nilai melalui properti

4. **Dukungan IDE** - Properti muncul dalam pelengkapan otomatis

5. **Gunakan get_account_info()** - Lebih efisien untuk banyak nilai

---

## 📚 Lihat Juga

- [get_balance](get_balance.md) - Akses gaya metode ke saldo
- [get_equity](get_equity.md) - Mendapatkan equity (saldo + P/L mengambang)
