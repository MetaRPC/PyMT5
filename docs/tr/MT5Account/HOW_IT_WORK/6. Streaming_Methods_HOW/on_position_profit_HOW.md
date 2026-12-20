## on_position_profit — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli `on_position_profit()` akış yöntemini kullanarak **açık pozisyonların kârındaki değişikliklere gerçek zamanlı tepki vermeyi** ve belirli bir koşul sağlandığında otomatik işlem yapmayı gösterir.

Bu örnekte mantıksal bir take-profit kuralı uygulanır:

> pozisyonun kârı belirlenen değere ulaşırsa pozisyon otomatik olarak kapatılır.

Önemli: Bu, **sunucu tarafında tanımlanmış bir TP değildir**; güncelleme akışı üzerine kurulan kullanıcı mantığıdır.

---

## Yöntem İmzası

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Temel noktalar:

* yöntem asenkrondur ve akış üzerinden (`async for`) çalışır
* tek seferlik çağrı değildir, zaman içinde çalışır
* tam durum görüntüsü değil, **güncellemeler** döndürür
* işlem kararı vermez

---

## 🧩 Kod Örneği — Kâr Hedefine Ulaşınca Otomatik Take-Profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Otomatik TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] #{pos.ticket} numaralı pozisyon kapatıldı")
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"Açıklama: {result.returned_code_description}")
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Kâr Güncelleme Akışına Abone Olma

```python
async for update in account.on_position_profit(...):
```

Bu aşamada:

* kâr güncellemelerine abonelik başlatılır
* sunucu düzenli aralıklarla veri gönderir
* döngü açıkça durdurulana kadar çalışır

Bu, normal bir istek değil, **akıştır**.

---

### 2️⃣ Güncelleme Aralığı

```python
interval_ms=500
```

Parametre şunları belirler:

* sunucunun sorgulama sıklığını
* verilerin güncelliği ile sistem yükü arasındaki dengeyi

Yöntem "piyasa olayı gerçekleştiğinde" değil, belirlenen aralıklarla çalışır.

---

### 3️⃣ Boş Güncellemeleri Filtreleme

```python
ignore_empty=True
```

Etkinleştirildiğinde:

* değişiklik içermeyen çerçeveler atlanır
* kullanıcı koduna yalnızca anlamlı olaylar ulaşır

Bu, işlemeyi kolaylaştırır ve gereksiz veriyi azaltır.

---

### 4️⃣ Yalnızca Değişen Pozisyonlarla Çalışma

```python
for pos in update.updated_positions:
```

Önemli:

* her güncellemede tüm pozisyonlar yer almaz
* yalnızca kârı değişen pozisyonlar gelir
* bu, tipik bir olay odaklı akıştır

---

### 5️⃣ Kullanıcı Koşulunu Kontrol Etme

```python
if pos.profit >= target_profit:
```

Burada **kullanıcı tarafındaki iş mantığı** yürütülür:

* API, hedef kârın ne olduğunu bilmez
* API değerleri karşılaştırmaz
* API yalnızca gerçekleşen durumu bildirir

---

### 6️⃣ İşlem Başlatma

```python
result = await account.order_close(close_req)
```

Koşul sağlandığında:

* pozisyon kapatma komutu gönderilir
* hesap durumu değişebilir
* gerçek bir işlem gerçekleştirilir

---

### 7️⃣ Kapatma Sonucunu Kontrol Etme

```python
if result.returned_code == 10009:
```

Otomatik kapatma bile:

* varsayılan olarak başarılı kabul edilmez
* sonucun kontrol edilmesini gerektirir (10009 kodu = başarılı işlem)
* sunucu tarafından reddedilebilir

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`on_position_profit()`**:

* kâr güncelleme akışını sağlar
* karar vermez
* pozisyonları kapatmaz

**`order_close()`**:

* işlem gerçekleştirir
* pozisyonu kapatmaya çalışır
* sonucu döndürür

**Kullanıcı kodu**:

* hedef kârı belirler
* kapatma kararını verir
* olay ile eylemi ilişkilendirir

---

## Mimari Akış

Bu örnek, temel bir akışı gösterir:

> **akış → koşul → eylem**

İşlem stratejisi açısından:

> **gözlem → tetikleyici → gerçekleştirme**

---

## Özet

`on_position_profit()` yöntemi, **pozisyon durumuna tepki vererek yönetim sağlamak** için tasarlanmıştır.

Bu yöntem özel yönetim stratejileri oluşturmayı sağlar:

* take-profit
* iz süren stop mantığı
* riske dayalı çıkışlar

Yöntem, karar veren bir mekanizma değil, düşük seviyeli bir veri kaynağı olarak kalır.
