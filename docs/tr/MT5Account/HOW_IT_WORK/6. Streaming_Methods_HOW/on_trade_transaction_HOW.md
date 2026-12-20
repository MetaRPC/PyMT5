## on_trade_transaction — Nasıl çalışır

---

## 📌 Genel Bakış

`on_trade_transaction()`, **tekil işlem olaylarını** gerçek zamanlı almak için kullanılan düşük seviyeli bir akış yöntemidir.

Her işlem olayı, **belirli bir işlem eylemini veya durum geçişini** yansıtır. Örneğin:

* emrin ortaya çıkması
* emir durumunun değişmesi
* gerçekleştirme
* kapatma

Toplulaştırılmış işlem akışlarından farklı olarak bu yöntem, **denetim, hata ayıklama ve eksiksiz olay geçmişini yeniden oluşturma** amacıyla tasarlanmıştır.

Bu örnekte `on_trade_transaction()`, tüm durumları `order_ticket` üzerinden kaydederek **emrin yaşam döngüsünü izlemek** için kullanılır.

---

## Yöntem İmzası

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Temel özellikler:

* asenkron akış (`async for`)
* tekil işlem olaylarını döndürür
* olayları toplulaştırmaz
* geçmişi saklamaz
* işlem süreçlerini ayrıntılı analiz etmek için tasarlanmıştır

---

## 🧩 Kod Örneği — Emir Yaşam Döngüsünü İzleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> durum listesi

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] #{tx.order_ticket} numaralı emir:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Durum: {state['state']}, "
                          f"Tür: {state['type']}, "
                          f"Fiyat: {state['price']}")

    except KeyboardInterrupt:
        print("\nYaşam döngüsü izleyicisi durduruluyor...")
        print(f"\n{len(order_states)} emir izlendi")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ İşlem Olayı Akışına Abone Olma

```python
async for tx_data in account.on_trade_transaction():
```

Düşük seviyeli işlem akışına abonelik başlatılır:

* sunucu her işlem olayını gönderir
* olaylar gerçekleştiği anda gelir
* akış verileri toplulaştırmaz veya filtrelemez

Döngünün her yinelemesi **tek bir olaydır**.

---

### 2️⃣ İşlem Verisini Alma

```python
tx = tx_data.trade_transaction
```

`trade_transaction`, tek bir işlem olayını tanımlar ve şunları içerir:

* emir kimliğini (`order_ticket`)
* emrin güncel durumunu (`order_state`)
* işlem türü
* fiyatı ve hacmi

Bu, işlem geçmişinin en küçük birimidir.

---

### 3️⃣ Emir İşlemlerini Filtreleme

```python
if tx.order_ticket > 0:
```

Her işlem olayı emirlerle ilgili değildir.

Filtreleme şunları sağlar:

* sistem ve ilgisiz olayları hariç tutmayı
* emir yaşam döngüsüne odaklanmayı
* farklı işlem öğesi türlerini birbirine karıştırmamayı

---

### 4️⃣ Emir Geçmişini Başlatma

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` ilk kez görüldüğünde:

* yeni bir kayıt oluşturulur
* durum geçmişi toplanmaya başlar
* sonraki olaylar sırayla eklenir

---

### 5️⃣ Emir Durumunu Kaydetme

```python
order_states[tx.order_ticket].append({...})
```

Her işlem, yaşam döngüsünün bir adımı olarak kaydedilir:

* emir durumu
* işlem türü
* gerçekleşme parametreleri

`on_trade_transaction()` yöntemi geçmişi saklamaz; bu, kullanıcının sorumluluğudur.

---

### 6️⃣ Yaşam Döngüsünü Yeniden Oluşturma

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Her yeni olayda emir geçmişinin tamamı görüntülenir:

* geçiş sırası görülebilir
* emir davranışını analiz etmeyi kolaylaştırır
* tanılama ve denetim için yararlıdır

Bu bir tanılama tekniğidir; zorunlu bir akış değildir.

---

### 7️⃣ Akışı Sonlandırma

Bu örnekte akış süresiz çalışır:

* akış elle sonlandırılır (`Ctrl+C`)
* `KeyboardInterrupt` yakalanır
* bağlantı düzgün şekilde kapatılır

---

## Son Sorumluluk Modeli

**`on_trade_transaction()`**:

* tekil işlem olaylarını iletir
* işlem sürecinin her adımını yansıtır
* olayları toplulaştırmaz veya yorumlamaz
* geçmişi saklamaz

**Kullanıcı kodu**:

* işlem olaylarını gruplandırır
* yaşam döngülerini yeniden oluşturur
* denetim ve analiz yapar
* tanılama araçları oluşturur

---

## Özet

Bu örnek, işlem düzeyinde olay kaynağı modelini gösterir:

**abone ol → tekil olayları al → öğeye göre grupla → yaşam döngüsünü yeniden oluştur**

Temel noktalar:

* `on_trade_transaction()` toplulaştırılmış durum bilgisini değil, tekil işlem olaylarını iletir
* her olay, işlem sürecinin tek bir adımını temsil eder
* şunlar kullanıcı kodunun sorumluluğundadır:
  * olayları (`order_ticket` değerine göre) gruplandırmak
  * sıralarını korumak
  * daha üst düzey anlamı (emir yaşam döngüsünü) yeniden oluşturmak

API yalnızca olguları sağlayan bir kaynak görevi görür; yorumlama, geçmiş oluşturma ve analiz işlemlerinin tamamı kullanıcı tarafında kalır.
