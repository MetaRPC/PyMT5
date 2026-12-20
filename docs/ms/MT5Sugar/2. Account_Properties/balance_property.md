# Property Baki (`balance`)

> **Property Async:** Sintaks alternatif untuk `get_balance()`.

**Maklumat API:**

* **Property:** `await sugar.balance`
* **Pulangan:** Baki semasa sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Property

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `balance` | `float` | Baki akaun semasa |

---

## 🏛️ Perkara Asas

* **Apa ia:** Sintaks property Python untuk mendapatkan baki.
* **Mengapa guna:** Sintaks lebih bersih, lebih Pythonic daripada `get_balance()`.
* **Perbezaan:** `await sugar.balance` vs `await sugar.get_balance()` - kedua-duanya sama.

---

## ⚡ Di Sebalik Tabir

```
await sugar.balance
    ↓ memanggil secara dalaman
sugar.get_balance()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil
MT5Account.account_summary()
    ↓ gRPC protobuf
Terminal MT5
```

**Apa yang berlaku:**

1. **Property:** Memajukan ke kaedah `get_balance()`
2. **Rantaian sama:** Sama seperti memanggil `get_balance()` secara langsung

**Fail berkaitan:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Bila Hendak Guna

**Sintaks lebih bersih** - Apabila anda lebih suka gaya property

**Akses pantas** - Kod lebih pendek untuk pemeriksaan baki

**Kod Pythonic** - Sintaks Python lebih semula jadi

---

## 🔗 Contoh penggunaan

### 1) Sintaks property vs kaedah

```python
# Menggunakan property (lebih bersih)
balance = await sugar.balance
print(f"Baki: ${balance:.2f}")

# Menggunakan kaedah (tradisional)
balance = await sugar.get_balance()
print(f"Baki: ${balance:.2f}")

# Kedua-duanya SAMA
```

---

### 2) Guna dalam ungkapan

```python
# Sintaks property kelihatan lebih bersih
if await sugar.balance < 1000:
    print("Baki rendah")

# vs sintaks kaedah
if await sugar.get_balance() < 1000:
    print("Baki rendah")
```

---

### 3) Berbilang property bersama

```python
# Sangat bersih dengan property
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Baki: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Keuntungan:  ${profit:+.2f}")
```

---

## Property Berkaitan

**Property async lain:**

* `equity` - Equity semasa
* `margin` - Margin digunakan
* `free_margin` - Margin bebas
* `margin_level` - Tahap margin %
* `profit` - Keuntungan/kerugian terapung

**Kaedah setara:**

* `get_balance()` - Keputusan sama, sintaks berbeza
* `get_account_info()` - Dapatkan semua data akaun sekali gus

---

## Perangkap Lazim

### 1) Terlupa await

```python
# SALAH - await hilang
balance = sugar.balance  # Mengembalikan coroutine!

# BETUL - sentiasa await property
balance = await sugar.balance
```

### 2) Cuba menetapkan property

```python
# SALAH - property hanya-baca
sugar.balance = 10000  # Tidak dibenarkan!

# Property adalah untuk MEMBACA sahaja
balance = await sugar.balance  # Betul
```

---

## Petua Pro

1. **Pilih gaya anda** - Property vs kaedah - kedua-duanya berfungsi sama

2. **Masih async** - Mesti await property sama seperti kaedah

3. **Hanya-baca** - Tidak boleh menetapkan nilai melalui property

4. **Sokongan IDE** - Property muncul dalam auto-lengkap

5. **Guna get_account_info()** - Lebih cekap untuk berbilang nilai

---

## 📚 Lihat Juga

- [get_balance](get_balance.md) - Akses gaya kaedah kepada baki
- [get_equity](get_equity.md) - Dapatkan equity (baki + P/L terapung)
