## opened_orders_tickets — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `opened_orders_tickets()` yöntemini kullanarak **ticket numaraları üzerinden hesap durumundaki değişiklikleri** izlemeyi gösterir.

Ayrıntılı bilgi döndüren `opened_orders()` yönteminden farklı olarak bu yöntem, **değişiklikleri düşük maliyetle izlemek** için tasarlanmıştır:

* yeni emirlerin veya pozisyonların açılması
* mevcut olanların kapanması

Özellikle arka planda izleme ve olaylara tepki veren mantık için kullanışlıdır.

---

## Yöntem İmzası

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* metot asenkrondur; `await` ile çağrılmalıdır
* filtreleme parametresi kabul etmez
* yalnızca kimlikleri (ticket değerlerini) döndürür
* emirler veya pozisyonlar hakkında ayrıntılı bilgi içermez

---

## 🧩 Kod Örneği — Ticket Değerlerine Göre Değişiklikleri İzleme

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Yeni ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Kapanan ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Bu örnek, işlem durumundaki değişiklikleri izleyen basit bir gözlem döngüsü oluşturur.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Önceki Durumu Saklama

```python
previous_tickets = set()
```

* hızlı karşılaştırma için `set` kullanılır
* önceki yinelemedeki ticket değerlerini saklar

---

### 2️⃣ Güncel Ticket Listesini Alma

```python
data = await account.opened_orders_tickets()
```

Bu adımda:

* tek bir asenkron çağrı yapılır
* sunucu şunları döndürür:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Bunlar, sayısal kimliklerden oluşan birbirinden bağımsız iki listedir.

---

### 3️⃣ Emirleri ve Pozisyonları Birleştirme

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Burada:

* listeler birleştirilir
* bir `set` nesnesine dönüştürülür
* hesaptaki ticket değerlerinin güncel durumu oluşturulur

---

### 4️⃣ Durumları Karşılaştırma

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Standart küme işlemleri uygulanır:

* `new` — son sorgudan bu yana eklenen ticket değerleri
* `closed` — artık bulunmayan ticket değerleri

---

### 5️⃣ Değişikliklere Tepki Verme

```python
for ticket in new:
    print(f"[+] Yeni ticket: #{ticket}")
```

Kullanıcı kodu:

* nasıl tepki vereceğine kendisi karar verir
* kayıt tutabilir, kullanıcı arayüzünü güncelleyebilir veya bir mantığı tetikleyebilir

API yöntemi değişiklikleri yorumlamaz.

---

### 6️⃣ Durumu Güncelleme

```python
previous_tickets = current_tickets
```

Güncel durum, döngünün sonraki yinelemesi için kaydedilir.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`opened_orders_tickets()`**:

* yalnızca emir ve pozisyon kimliklerini döndürür
* fiyat, hacim veya kâr bilgisi içermez
* zaman içindeki değişiklikleri izlemez

**`monitor_tickets()`**:

* düzenli sorgulama döngüsünü uygular
* durumları karşılaştırır
* nelerin eklendiğini ve nelerin kaybolduğunu belirler
* karar verir

---

## Özet

Bu örnek, **durumu düşük maliyetle izleme** akışını gösterir:

> **get kimlikler → compare states → react to changes**

`opened_orders_tickets()` yöntemi, değişiklikleri izlemek için gereken asgari veriyi sağlar; izleme ve yorumlama mantığının tamamı kullanıcı kodunda uygulanır.
