## market_book_add / market_book_get / market_book_release — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, **Piyasa Derinliği (DOM) ile çalışmanın tüm yaşam döngüsünü** gösterir:

1. bir sembol için DOM aboneliği başlatma
2. güncel emir defteri durumunu belirli aralıklarla alma
3. emir kademelerini görüntüleme
4. aboneliği düzgün şekilde kapatma

Burada DOM, zaman içinde güncellenen **canlı piyasa durumu** olarak kullanılır; düşük seviyeli yöntemler ise veri kaynağı ve kontrol işlevi görür.

---

## Kullanılan Yöntemler

Bu örnekte üç düşük seviyeli yöntem kullanılır:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Yöntemlerin görevleri:

* `market_book_add` — DOM’u açar ve abonelik başlatır
* `market_book_get` — emir defterinin güncel anlık görüntüsünü döndürür
* `market_book_release` — DOM’u kapatır ve kaynakları serbest bırakır

---

## 🧩 Kod Örneği — DOM’a Abone Olma ve İzleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Belirtilen süre boyunca DOM’a abone ol ve izle"""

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
        # 1. DOM’a abone ol
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} için DOM aboneliği başlatılamadı")
            return

        print(f"[SUBSCRIBED] {symbol} DOM {duration} saniye boyunca izleniyor\n")

        start_time = asyncio.get_event_loop().time()

        # 2. DOM anlık görüntüsünü belirli aralıklarla oku
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # ekranı temizle

            print(f"=== {symbol} Piyasa Derinliği ===")
            print(f"Toplam kademe: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tür':<10} {'Fiyat':<15} {'Hacim':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM aboneliğini iptal et
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM aboneliği iptal edildi; izleme durduruldu")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ DOM’a Abone Olma

```python
result = await account.market_book_add(symbol)
```

Bu adımda:

* terminal, sembol için emir defterini açar
* sunucu DOM durumunu güncel tutmaya başlar
* işlemin başarılı olup olmadığını belirten bir değer döndürülür

Bu adım olmadan `market_book_get` çalışmaz.

---

### 2️⃣ İzleme Döngüsü

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Döngü:

* belirtilen süre boyunca çalışır
* güncel DOM durumunu düzenli olarak ister
* geçmişi saklamaz; yalnızca o anki görüntüyü alır

---

### 3️⃣ Güncel Emir Defteri Durumunu Alma

```python
dom_data = await account.market_book_get(symbol)
```

Yöntem şunları döndürür:

* emir kademelerinin listesini
* her kademe fiyat, hacim ve tür bilgisi içerir

Bu, **piyasanın o anki durumunun anlık görüntüsüdür**.

---

### 4️⃣ Kademeleri Görüntüleme

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Kullanıcı kodu:

* kaç kademenin görüntüleneceğini seçer
* emir türünü (BUY / SELL) yorumlar
* çıktıyı biçimlendirir

API, görüntüleme işine katılmaz.

---

### 5️⃣ Aboneliği Kapatma

```python
await account.market_book_release(symbol)
```

Önemli:

* DOM açıkça kapatılmalıdır
* bu işlem sunucu ve terminal kaynaklarını serbest bırakır
* aksi hâlde abonelik etkin kalır

---

## Düşük Seviyeli Yöntemlerin Rolü

Sorumlulukların sınırı nettir:

**`market_book_add`**:

* DOM’u açar
* abonelik başlatır

**`market_book_get`**:

* emir defterinin güncel anlık görüntüsünü döndürür
* veriyi akış hâlinde iletmez

**`market_book_release`**:

* DOM’u kapatır
* kaynakları serbest bırakır

**Kullanıcı kodu**:

* sorgulama sıklığını belirler
* verileri biçimlendirir
* piyasanın ne kadar süre izleneceğine karar verir

---

## Özet

Bu örnek, DOM ile çalışmanın standart akışını gösterir:

> **abone ol → durumu düzenli olarak al → işle → aboneliği düzgün şekilde kapat**

Düşük seviyeli yöntemler DOM erişimini kontrol eder; izleme ve verileri kullanma mantığının tamamı kullanıcı tarafında uygulanır.
