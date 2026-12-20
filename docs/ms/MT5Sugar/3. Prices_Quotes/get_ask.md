# Dapatkan Harga ASK (`get_ask`)

> **Kaedah Sugar:** Mengembalikan harga ASK semasa untuk sesuatu simbol.

**Maklumat API:**

* **Kaedah:** `sugar.get_ask(symbol)`
* **Pulangan:** Harga ASK sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbol dagangan (cth., "EURUSD"). Guna default_symbol jika None |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `ask` | `float` | Harga ASK semasa |

---

## 🏛️ Perkara Asas

* **Apa ia:** Harga ASK - harga di mana anda boleh BUY (buka long / tutup short).
* **Mengapa anda perlukannya:** Buka posisi long, tutup posisi short, semak harga pelaksanaan.
* **Ingat:** ASK > BID sentiasa (anda membayar spread)

---

## ⚡ Di Sebalik Tabir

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

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Bila Hendak Guna

**Buka posisi long** - Beli pada harga ASK

**Tutup posisi short** - Harga keluar untuk short

**Kira kos kemasukan** - ASK + spread

**Pemantauan spread** - ASK - BID

**Pengesahan order** - Sahkan harga menguntungkan

---

## 🔗 Contoh penggunaan

### 1) Buka posisi long pada ASK semasa

```python
ask = await sugar.get_ask("EURUSD")
print(f"Membuka long pada ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Posisi dibuka pada harga ASK
```

---

### 2) Kira jumlah kos kemasukan dengan spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Kos:   ASK + spread = {ask:.5f}")
```

---

### 3) Tunggu harga ASK menguntungkan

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

## Kaedah Berkaitan

**Kaedah harga:**

* `get_bid()` - Harga BID (harga jual)
* `get_spread()` - Spread dalam points
* `get_price_info()` - Data harga lengkap
* `wait_for_price()` - Tunggu kemas kini harga

**Hubungan harga:**
```python
# ASK = harga anda BUY
ask = await sugar.get_ask("EURUSD")

# BID = harga anda SELL
bid = await sugar.get_bid("EURUSD")

# Sentiasa benar:
assert ask > bid
```

---

## Perangkap Lazim

### 1) Menggunakan ASK apabila anda perlukan BID

```python
# SALAH - menggunakan ASK untuk tutup long
ask = await sugar.get_ask("EURUSD")
# Posisi long ditutup pada BID, bukan ASK!

# BETUL - tutup long pada BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Terlupa kos spread

```python
# SALAH - tidak mengambil kira spread
ask = await sugar.get_ask("EURUSD")
# Untuk pulang modal, harga mesti bergerak sebanyak jumlah spread!

# BETUL - ambil kira spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Perlu {spread_pips:.1f} pips sekadar untuk pulang modal")
```

---

## Petua Pro

1. **ASK untuk membuka long** - Anda beli pada harga ASK

2. **ASK untuk menutup short** - Keluar short pada ASK

3. **Sentiasa lebih tinggi daripada BID** - ASK = BID + spread

4. **Spread ialah kos anda** - Mesti atasi spread untuk untung

5. **Guna get_price_info()** - Dapatkan BID dan ASK bersama

---

## 📚 Lihat Juga

- [get_bid](get_bid.md) - Dapatkan harga BID
- [get_spread](get_spread.md) - Dapatkan spread bid-ask
- [get_price_info](get_price_info.md) - Dapatkan BID, ASK, dan spread bersama
