# Dapatkan Equity Akaun (`get_equity`)

> **Kaedah Sugar:** Mengembalikan equity semasa (baki + P/L terapung) dalam satu baris.

**Maklumat API:**

* **Kaedah:** `sugar.get_equity()`
* **Pulangan:** Equity semasa sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_equity(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `equity` | `float` | Equity semasa (baki + keuntungan terapung) |

---

## 🏛️ Perkara Asas

* **Apa ia:** Nilai akaun semasa termasuk keuntungan/kerugian terapung posisi terbuka.
* **Mengapa anda perlukannya:** Nilai akaun masa nyata, pengiraan tahap margin, pengurusan risiko.
* **Formula:** Equity = Baki + Keuntungan Terapung - Kerugian Terapung

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_equity()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Terminal MT5
```

**Apa yang berlaku:**

1. **Lapisan Sugar:** Kaedah async ringkas mengekstrak medan equity
2. **Lapisan Service:** Mengembalikan dataclass AccountSummary
3. **Lapisan Account:** Panggilan gRPC ke terminal
4. **Keputusan:** Baki + P/L semua posisi terbuka

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Bila Hendak Guna

**Pengurusan risiko** - Kira tahap margin dan dana tersedia

**Pemantauan posisi** - Jejak nilai akaun masa nyata

**Pencegahan stop-out** - Pantau equity untuk mengelakkan margin call

**Penjejakan prestasi** - Lihat jumlah nilai akaun termasuk dagangan terbuka

**Sebelum berdagang** - Sahkan equity mencukupi untuk posisi baharu

---

## 🔗 Contoh penggunaan

### 1) Penggunaan asas

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Bandingkan baki vs equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Baki:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"P/L Terapung: ${floating_pl:+.2f}")

# Output:
# Baki:      $10000.00
# Equity:       $10250.50
# P/L Terapung: +$250.50
```

---

### 3) Pantau tahap margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Tahap Margin:  {margin_level:.2f}%")

    if margin_level < 100:
        print("AMARAN: Tahap margin rendah!")
```

---

## Kaedah Berkaitan

**Kaedah nilai akaun:**

* `get_balance()` - Baki tanpa posisi terbuka
* `get_floating_profit()` - Hanya P/L daripada posisi terbuka
* `get_margin()` - Margin digunakan
* `get_margin_level()` - Peratusan tahap margin
* `get_account_info()` - Semua data akaun sekali gus

**Perbezaan utama:**
```python
# Baki: Apa yang anda mulakan + dagangan ditutup
balance = await sugar.get_balance()

# Equity: Baki + P/L terapung (pemeriksaan realiti)
equity = await sugar.get_equity()

# Perbezaannya ialah P/L posisi terbuka anda
floating = equity - balance
```

---

## Perangkap Lazim

### 1) Menggunakan baki dan bukan equity untuk pemeriksaan margin

```python
# SALAH - baki tidak mencerminkan posisi terbuka
balance = await sugar.get_balance()
if balance < 1000:
    print("Dana rendah")  # Mungkin salah!

# BETUL - equity menunjukkan nilai akaun sebenar
equity = await sugar.get_equity()
if equity < 1000:
    print("Dana rendah")  # Pemeriksaan tepat
```

### 2) Tidak mengambil kira kerugian terapung

```python
# SALAH - hanya menyemak baki
balance = await sugar.get_balance()
print(f"Saya ada ${balance:.2f}")  # Mengelirukan jika posisi rugi

# BETUL - semak equity untuk realiti
equity = await sugar.get_equity()
print(f"Nilai sebenar: ${equity:.2f}")  # Menunjukkan situasi sebenar
```

---

## Petua Pro

1. **Equity ialah realiti** - Sentiasa guna equity untuk nilai akaun semasa

2. **Formula tahap margin** - (Equity / Margin) * 100

3. **Pemerhatian stop-out** - Broker menutup posisi apabila tahap margin jatuh di bawah ambang (biasanya 20-50%)

4. **Guna get_account_info()** - Dapatkan equity, baki, margin sekali gus

5. **Jejak perubahan equity** - Pantau equity dari masa ke masa untuk mengukur prestasi

---

## 📚 Lihat Juga

- [get_balance](get_balance.md) - Dapatkan baki akaun semasa
- [get_floating_profit](get_floating_profit.md) - Dapatkan keuntungan/kerugian terapung semasa
- [get_margin_level](get_margin_level.md) - Dapatkan peratusan tahap margin
