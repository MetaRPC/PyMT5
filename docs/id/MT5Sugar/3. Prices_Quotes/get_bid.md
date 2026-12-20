# Mendapatkan Harga BID (`get_bid`)

> **Metode Sugar:** Mengembalikan harga BID simbol saat ini.

**Informasi API:**

* **Metode:** `sugar.get_bid(symbol)`
* **Mengembalikan:** Harga BID sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbol trading (mis. "EURUSD"). Menggunakan default_symbol jika None |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `bid` | `float` | Harga BID saat ini |

---

## 🏛️ Esensial

* **Apa ini:** Harga BID - harga di mana Anda dapat SELL (menutup long / membuka short).
* **Mengapa Anda membutuhkannya:** Memeriksa harga pasar saat ini, menghitung titik masuk/keluar.
* **Ingat:** BID < ASK selalu (Spread = ASK - BID)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_bid(symbol)
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ memanggil
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Memvalidasi simbol, mengekstrak field bid dari tick
2. **Lapisan Service:** Mengembalikan dataclass SymbolTick
3. **Lapisan Account:** Panggilan gRPC untuk mendapatkan tick terakhir
4. **Hasil:** Harga BID saat ini

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kapan Digunakan

**Menutup posisi long** - Menjual pada harga BID

**Membuka posisi short** - Harga masuk untuk short

**Pemantauan harga** - Melacak harga pasar saat ini

**Perhitungan Spread** - Membandingkan BID vs ASK

**Validasi order** - Memeriksa apakah harga menguntungkan

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan harga BID saat ini

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Memeriksa apakah harga menguntungkan sebelum menutup long

```python
# Anda memiliki posisi long pada 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Target tercapai! Keuntungan: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Menunggu... Keuntungan saat ini: {profit_pips:.1f} pips")
```

---

### 3) Menghitung Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Konversi ke pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Metode Terkait

**Metode harga:**

* `get_ask()` - Harga ASK (harga beli)
* `get_spread()` - Spread dalam points
* `get_price_info()` - Data harga lengkap (BID, ASK, spread, time)
* `wait_for_price()` - Menunggu pembaruan harga

**BID vs ASK:**

```python
# BID = harga di mana Anda SELL (menutup long, membuka short)
bid = await sugar.get_bid("EURUSD")

# ASK = harga di mana Anda BUY (membuka long, menutup short)
ask = await sugar.get_ask("EURUSD")

# Spread = komisi broker
spread = ask - bid
```

---

## Jebakan Umum

### 1) Menggunakan BID saat Anda membutuhkan ASK

```python
# SALAH - menggunakan BID untuk membuka posisi long
bid = await sugar.get_bid("EURUSD")
# Posisi long dibuka pada ASK, bukan BID!

# BENAR - gunakan ASK untuk membuka long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Tidak menentukan simbol

```python
# SALAH - tidak ada simbol default yang diatur
sugar = MT5Sugar(service)  # Tanpa default_symbol
bid = await sugar.get_bid()  # ValueError!

# BENAR - tentukan simbol atau atur default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Berfungsi
# ATAU
bid = await sugar.get_bid("EURUSD")  # Selalu berfungsi
```

---

## Tips Pro

1. **BID untuk menutup long** - Anda menjual pada harga BID

2. **BID untuk membuka short** - Masuk short pada BID

3. **Selalu lebih rendah dari ASK** - BID + Spread = ASK

4. **Gunakan get_price_info()** - Mendapatkan BID, ASK, Spread sekaligus

5. **Diperbarui secara real-time** - Harga berubah setiap tick

---

## 📚 Lihat Juga

- [get_ask](get_ask.md) - Mendapatkan harga ASK
- [get_spread](get_spread.md) - Mendapatkan Spread bid-ask
- [get_price_info](get_price_info.md) - Mendapatkan BID, ASK, dan Spread sekaligus
