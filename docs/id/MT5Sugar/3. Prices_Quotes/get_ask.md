# Mendapatkan Harga ASK (`get_ask`)

> **Metode Sugar:** Mengembalikan harga ASK simbol saat ini.

**Informasi API:**

* **Metode:** `sugar.get_ask(symbol)`
* **Mengembalikan:** Harga ASK sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbol trading (mis. "EURUSD"). Menggunakan default_symbol jika None |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `ask` | `float` | Harga ASK saat ini |

---

## 🏛️ Esensial

* **Apa ini:** Harga ASK - harga di mana Anda dapat BUY (membuka long / menutup short).
* **Mengapa Anda membutuhkannya:** Membuka posisi long, menutup posisi short, memeriksa harga eksekusi.
* **Ingat:** ASK > BID selalu (Anda membayar Spread)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_ask(symbol)
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ memanggil
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kapan Digunakan

**Membuka posisi long** - Membeli pada harga ASK

**Menutup posisi short** - Harga keluar untuk short

**Menghitung biaya masuk** - ASK + Spread

**Pemantauan Spread** - ASK - BID

**Validasi order** - Memverifikasi harga yang menguntungkan

---

## 🔗 Contoh Penggunaan

### 1) Membuka posisi long pada ASK saat ini

```python
ask = await sugar.get_ask("EURUSD")
print(f"Membuka long pada ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Posisi dibuka pada harga ASK
```

---

### 2) Menghitung total biaya masuk dengan Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Biaya:   ASK + spread = {ask:.5f}")
```

---

### 3) Menunggu harga ASK yang menguntungkan

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Harga bagus! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Metode Terkait

**Metode harga:**

* `get_bid()` - Harga BID (harga jual)
* `get_spread()` - Spread dalam points
* `get_price_info()` - Data harga lengkap
* `wait_for_price()` - Menunggu pembaruan harga

**Hubungan harga:**
```python
# ASK = harga di mana Anda BUY
ask = await sugar.get_ask("EURUSD")

# BID = harga di mana Anda SELL
bid = await sugar.get_bid("EURUSD")

# Selalu benar:
assert ask > bid
```

---

## Jebakan Umum

### 1) Menggunakan ASK saat Anda membutuhkan BID

```python
# SALAH - menggunakan ASK untuk menutup long
ask = await sugar.get_ask("EURUSD")
# Posisi long ditutup pada BID, bukan ASK!

# BENAR - tutup long pada BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Lupa biaya Spread

```python
# SALAH - tidak memperhitungkan Spread
ask = await sugar.get_ask("EURUSD")
# Untuk impas, harga harus bergerak sebesar Spread!

# BENAR - perhitungkan Spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Butuh {spread_pips:.1f} pips hanya untuk impas")
```

---

## Tips Pro

1. **ASK untuk membuka long** - Anda membeli pada harga ASK

2. **ASK untuk menutup short** - Keluar short pada ASK

3. **Selalu lebih tinggi dari BID** - ASK = BID + Spread

4. **Spread adalah biaya Anda** - Harus mengatasi Spread untuk mendapat keuntungan

5. **Gunakan get_price_info()** - Mendapatkan BID dan ASK sekaligus

---

## 📚 Lihat Juga

- [get_bid](get_bid.md) - Mendapatkan harga BID
- [get_spread](get_spread.md) - Mendapatkan Spread bid-ask
- [get_price_info](get_price_info.md) - Mendapatkan BID, ASK, dan Spread sekaligus
