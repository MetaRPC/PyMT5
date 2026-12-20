## market_book_get — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `market_book_get()` yöntemini kullanarak **Piyasa Derinliği’nin (DOM) güncel anlık görüntüsünü** almayı ve BUY ile SELL tarafları için **özel likidite hesaplamaları** yapmayı gösterir.

Bu senaryoda DOM, piyasanın anlık durumunu sağlayan bir kaynak olarak kullanılır; analiz ve yorumlama işlemlerinin tamamı istemci tarafında yapılır.

---

## Yöntem İmzası

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* yöntem asenkrondur ve `await` ile çağrılır
* güncellemeleri akış hâlinde değil, **DOM’un güncel anlık görüntüsünü** döndürür
* verileri toplulaştırmaz veya analiz etmez
* DOM aboneliğinin önceden başlatılmış olduğunu varsayar

---

## 🧩 Kod Örneği — Toplam Likiditeyi Hesaplama

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. DOM’u aç
        await account.market_book_add(symbol)

        # 2. DOM’un güncel anlık görüntüsünü al
        dom_data = await account.market_book_get(symbol)

        # 3. Taraflara göre toplam hacmi hesapla
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Toplam DOM kademesi: {len(dom_data.mql_book_infos)}")
        print(f"  BUY tarafı hacmi: {buy_volume:.2f} lot")
        print(f"  SELL tarafı hacmi: {sell_volume:.2f} lot")
        print(f"  Toplam hacim: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY tarafında güçlü likidite")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL tarafında güçlü likidite")
            else:
                print("  [SIGNAL] Likidite dengeli")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Bu örnek, DOM verilerine dayalı eksiksiz bir kullanıcı tarafı likidite hesaplamasını gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ DOM’u Açma

```python
await account.market_book_add(symbol)
```

Bu adımda:

* terminal, sembolün emir defterini güncel tutmaya başlar
* bu çağrı yapılmazsa `market_book_get` boş veri döndürebilir

---

### 2️⃣ DOM Anlık Görüntüsünü Alma

```python
dom_data = await account.market_book_get(symbol)
```

Yöntem şunları döndürür:

* `mql_book_infos` emir kademeleri listesini
* her öğe emir defterindeki bir kademeyi temsil eder

Bu, **anlık bir görüntüdür**; veri akışı değildir.

---

### 3️⃣ Emirleri Taraflarına Göre Ayırma

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Emir türü, piyasanın hangi tarafına ait olduğunu belirler:

* SELL — likidite arzı
* BUY — likidite talebi

Türü kullanıcı yorumlar.

---

### 4️⃣ Hacimleri Toplama

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Bu adımda:

* hacimler taraflarına göre toplanır
* API toplama işlemi yapmaz

---

### 5️⃣ Kullanıcı Tarafı Analiz

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Eşik değerler:

* kullanıcı tarafından belirlenir
* API’de sabit değerleri yoktur

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`market_book_get()`**:

* emir defterinin güncel durumunu döndürür
* geçmiş verileri saklamaz
* likiditeyi hesaplamaz
* sinyal üretmez

**Kullanıcı kodu**:

* hacimleri toplar
* yüzdeleri hesaplar
* arz ve talep dengesini yorumlar

---

## Özet

Bu örnek, DOM analiz akışını gösterir:

> **emir defterinin anlık görüntüsünü al → kademeleri topla → likiditeyi değerlendir → sonuç çıkar**

`market_book_get()` yöntemi ham DOM verilerini sağlar; analiz ve sinyallerin tamamı kullanıcı tarafında oluşturulur.
