# Dapatkan Margin Bebas (`get_free_margin`)

> **Kaedah Sugar:** Mengembalikan margin tersedia untuk posisi baharu dalam satu baris.

**Maklumat API:**

* **Kaedah:** `sugar.get_free_margin()`
* **Pulangan:** Margin bebas sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `free_margin` | `float` | Margin tersedia untuk berdagang |

---

## 🏛️ Perkara Asas

* **Apa ia:** Equity tolak margin digunakan - dana tersedia untuk membuka posisi baharu.
* **Mengapa anda perlukannya:** Sahkan anda mempunyai margin mencukupi sebelum membuka dagangan.
* **Formula:** Margin Bebas = Equity - Margin Digunakan

---

## ⚡ Di Sebalik Tabir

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

**Apa yang berlaku:**

1. **Lapisan Sugar:** Memanggil service dengan pemalar ACCOUNT_MARGIN_FREE
2. **Lapisan Service:** Meminta property tertentu daripada akaun
3. **Lapisan Account:** Panggilan gRPC dengan enum property
4. **Keputusan:** Margin tersedia dikira oleh MT5

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Bila Hendak Guna

**Sebelum berdagang** - Sentiasa semak sebelum membuka posisi baharu

**Penentuan saiz posisi** - Kira volume selamat maksimum

**Pengurusan risiko** - Pastikan penimbal margin mencukupi

**Berbilang order** - Sahkan margin untuk dagangan dirancang

**Cegah kegagalan** - Elakkan ralat "not enough money"

---

## 🔗 Contoh penggunaan

### 1) Semak sebelum membuka posisi

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Margin tidak mencukupi untuk berdagang")
    return

# Selamat untuk meneruskan
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Kira saiz posisi maksimum

```python
free_margin = await sugar.get_free_margin()
# Andaikan 1 lot memerlukan ~1000 margin
max_lots = free_margin / 1000

print(f"Margin Bebas:  ${free_margin:.2f}")
print(f"Lots Maks:     {max_lots:.2f}")

# Lebih baik: guna calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Pantau kesihatan margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Margin Digunakan:  ${margin:.2f}")
print(f"Margin Bebas:  ${free_margin:.2f}")
print(f"Tahap Margin: {margin_level:.0f}%")

if free_margin < 500:
    print("AMARAN: Margin bebas rendah!")
```

---

## Kaedah Berkaitan

**Kaedah berkaitan margin:**

* `get_margin()` - Margin yang sedang digunakan
* `get_equity()` - Jumlah nilai akaun
* `get_margin_level()` - Peratusan tahap margin
* `calculate_required_margin()` - Kira margin untuk dagangan dirancang
* `can_open_position()` - Sahkan jika dagangan boleh dilakukan

**Corak pemeriksaan margin:**
```python
# Pemeriksaan manual
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Selamat untuk berdagang
    pass

# Atau guna pembantu
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Perangkap Lazim

### 1) Tidak menyemak margin sebelum berdagang

```python
# SALAH - berdagang tanpa pemeriksaan margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # Mungkin gagal!

# BETUL - sahkan margin bebas dahulu
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Anggaran kasar
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Menggunakan nilai margin lapuk

```python
# SALAH - menyemak sekali dan guna semula
free_margin = await sugar.get_free_margin()
# ... kemudian ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin mungkin telah berubah!

# BETUL - semak sebelum setiap dagangan
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Petua Pro

1. **Sentiasa semak** - Jangan sekali-kali berdagang tanpa mengesahkan margin bebas

2. **Guna calculate_required_margin()** - Lebih tepat daripada anggaran kasar

3. **Simpan penimbal** - Jangan guna 100% margin bebas (simpan 20-30% keselamatan)

4. **Margin berubah** - Margin bebas dikemas kini dengan setiap tick harga

5. **Guna can_open_position()** - Menggabungkan pemeriksaan margin dengan pengesahan lain

---

## 📚 Lihat Juga

- [get_margin](get_margin.md) - Dapatkan margin digunakan
- [get_margin_level](get_margin_level.md) - Dapatkan peratusan tahap margin
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Kira margin diperlukan untuk dagangan
