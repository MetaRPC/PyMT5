# Tutup Posisi Sebagian (`close_position_partial`)

> **Method Sugar:** Menutup sebagian posisi berdasarkan volume yang ditentukan.

**Informasi API:**

* **Method:** `sugar.close_position_partial(ticket, volume)`
* **Mengembalikan:** `True` jika penutupan sebagian berhasil, `False` jika tidak
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nomor ticket posisi |
| `volume` | `float` | Ya | - | Volume yang akan ditutup (harus lebih kecil dari volume posisi) |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika penutupan sebagian berhasil (return_code == 10009), `False` jika tidak |

**Memunculkan:**

- `ValueError` jika posisi tidak ditemukan
- `ValueError` jika volume >= volume posisi

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menutup volume tertentu dari posisi terbuka
- Volume yang tersisa tetap sebagai posisi asli
- Membuat market order berlawanan untuk volume yang ditentukan
- Ticket posisi asli tetap ada dengan volume yang berkurang

**Perilaku utama:**

- Volume harus lebih kecil dari volume posisi
- Posisi BUY: ditutup dengan SELL pada harga BID
- Posisi SELL: ditutup dengan BUY pada harga ASK
- Posisi tersisa tetap mempertahankan nomor ticket yang sama
- Menggunakan slippage default 10 points

---

## ⚡ Di Balik Layar

```
MT5Sugar.close_position_partial()
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ memvalidasi volume < position.volume
    ↓ menentukan tipe order yang berlawanan
    ↓ mengambil harga saat ini
MT5Service.get_symbol_tick()
    ↓ membangun OrderSendRequest (arah berlawanan)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar mengambil semua posisi untuk menemukan ticket yang cocok
2. Memunculkan ValueError jika posisi tidak ditemukan
3. Memvalidasi volume < position.volume (memunculkan error jika >=)
4. Menentukan tipe order berlawanan (BUY→SELL, SELL→BUY)
5. Mengambil harga tick saat ini (BID untuk SELL, ASK untuk BUY)
6. Membuat OrderSendRequest dengan operasi berlawanan dan volume sebagian
7. Mengirim order melalui Service.place_order()
8. Mengembalikan True jika returned_code == 10009

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Digunakan

**Gunakan `close_position_partial()` ketika:**

- Mengambil keuntungan sebagian pada target
- Mengurangi posisi secara bertahap (scaling out)
- Mengurangi eksposur sambil tetap membuka posisi
- Menerapkan strategi keluar bertahap

**Jangan gunakan ketika:**

- Ingin menutup seluruh posisi (gunakan `close_position()`)
- Volume sama dengan atau melebihi volume posisi
- Posisi sudah ditutup

---

## 🔗 Contoh

### Contoh 1: Ambil Setengah Keuntungan

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Posisi dibuka: #{ticket}, 0.10 lots")

    # Tunggu keuntungan (disederhanakan)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Tutup setengah posisi
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Menutup 0.05 lots, 0.05 lots tersisa")
    else:
        print("Penutupan sebagian gagal")

```

### Contoh 2: Strategi Keluar Bertahap

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Posisi: #{ticket}, 0.30 lots pada {entry_price}")

    # Keluar dalam 3 tahap
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Tunggu harga mencapai target
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Menutup {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Semua target tercapai, posisi ditutup sepenuhnya")

```

### Contoh 3: Pengurangan Risiko saat Untung

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Tutup 75% saat keuntungan 50 pips, biarkan 25% berjalan
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Tutup 0.15 lots (75%), simpan 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Menutup 75%, membiarkan 25% berjalan dengan trailing stop")

                # Pindahkan 0.05 lots yang tersisa ke breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Kesalahan Umum

**Kesalahan 1: Volume terlalu besar**
```python
# Posisi memiliki 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERROR: Tidak bisa menutup 0.10 atau lebih
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Solusi:** Selalu tutup kurang dari volume posisi
```python
# Tutup sebagian, bukan semua
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Kesalahan 2: Tidak melacak volume yang tersisa**
```python
# Buka 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Tutup 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: Tidak bisa menutup 0.06 (hanya 0.05 tersisa)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Solusi:** Lacak atau periksa volume yang tersisa
```python
# Periksa volume posisi sebelum menutup
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volume tersisa: {remaining}")

        # Tutup hanya yang tersisa
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Kesalahan 3: Beberapa penutupan sebagian tidak memperbarui volume**
```python
# Buka 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Tutup secara bertahap
await sugar.close_position_partial(ticket, 0.10)  # 0.20 tersisa
await sugar.close_position_partial(ticket, 0.10)  # 0.10 tersisa
await sugar.close_position_partial(ticket, 0.10)  # 0.00 tersisa

# ERROR: Posisi ditutup sepenuhnya, ticket tidak valid untuk penutupan sebagian lebih lanjut
await sugar.close_position_partial(ticket, 0.05)
```

**Solusi:** Periksa apakah posisi masih ada
```python
# Setelah setiap penutupan sebagian, verifikasi posisi ada
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Periksa apakah posisi masih ada
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Posisi ditutup sepenuhnya")
```

---

## Tips Pro

**Tip 1: Scaling out dengan persentase**
```python
# Ambil volume posisi saat ini
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Tutup 50% dari posisi
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Menutup 50%: {close_volume} lots")
```

**Tip 2: Kombinasikan dengan penyesuaian SL**
```python
# Tutup sebagian dan pindahkan SL ke breakeven
entry_price = 1.0850

# Tutup 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Pindahkan SL ke breakeven untuk sisanya
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tip 3: Strategi keluar piramida**
```python
# Keluar secara piramida (jumlah lebih besar terlebih dahulu)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Tutup setengah
    (0.10, "33%"),  # Tutup sepertiga dari sisa
    (0.05, "17%")   # Biarkan jumlah kecil berjalan
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Menutup {label}: {volume} lots")

    await asyncio.sleep(60)  # Tunggu di antara penutupan
```

---

## 📚 Lihat Juga

- [close_position](close_position.md) - Tutup seluruh posisi
- [close_all_positions](close_all_positions.md) - Tutup semua posisi
- [modify_position_sltp](modify_position_sltp.md) - Modifikasi SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Buka posisi BUY
