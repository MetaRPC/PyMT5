## market_book_release — Nasıl çalışır

---

## 📌 Genel Bakış

`market_book_release()` yöntemi, bir sembol için **Piyasa Derinliği (DOM) işlemlerini açıkça sonlandırmak** üzere tasarlanmıştır.

Bu yöntem veri almak veya piyasayı analiz etmek için değil, **DOM’u bir kaynak olarak doğru şekilde yönetmek** için kullanılır.

Emir defteriyle işiniz **her bittiğinde** bu yöntem çağrılmalıdır.

---

## market_book_release neden var?

DOM **tek seferlik bir istek değil**, etkin bir kaynaktır:

* `market_book_add()` çağrısıyla açılır
* sunucu ve terminal tarafından etkin tutulur
* kaynak tüketir
* bir süre boyunca açık kalır

`market_book_release()`, sisteme aşağıdakini **açıkça bildirmek** için gereklidir:

> "Bu emir defterine artık gerek yok, kaynaklar serbest bırakılabilir"

Bu çağrı yapılmazsa DOM etkin kabul edilir.

---

## Yöntem İmzası

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* yöntem asenkrondur
* önceden kurulmuş bir bağlantı üzerinden çalışır
* piyasa verisi döndürmez
* sunucu bağlantısını kapatmaz

---

## 🧩 Kod Örneği — Bağlam Yöneticisiyle Aboneliği Garanti Altına Alma

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM aboneliği başlatılamadı")

        print(f"[SUBSCRIBED] {symbol} DOM aboneliği başlatıldı")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM aboneliği kapatıldı")
```

Bu örnek, `market_book_release()` yönteminin doğru kullanım şeklini gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ DOM’u Açma

```python
await account.market_book_add(symbol)
```

DOM etkin duruma geçirilir:

* terminal emir defterini güncel tutmaya başlar
* veriler `market_book_get()` üzerinden erişilebilir hâle gelir

---

### 2️⃣ Bağlam İçinde Emir Defteriyle Çalışma

```python
yield
```

Bu blokta:

* DOM’un açık kalması garanti edilir
* durumunu güvenle sorgulayabilirsiniz
* kullanıcı kodu herhangi bir şekilde sonlanabilir

---

### 3️⃣ Aboneliği Otomatik Olarak Kapatma

```python
await account.market_book_release(symbol)
```

Bu kod **her durumda** çalıştırılır:

* normal çıkışta
* `return` ile çıkıldığında
* istisna oluştuğunda

Bu, kaynakların doğru şekilde serbest bırakılmasını sağlayan temel bir güvencedir.

---

## market_book_release ne yapar, ne YAPMAZ

**Yapar:**

* sembolün DOM’unu kapatır
* terminal ve sunucu kaynaklarını serbest bırakır
* emir defteri aboneliğini sonlandırır

**YAPMAZ:**

* bağlantıyı kapatmaz
* işlem oturumunu sonlandırmaz
* diğer sembolleri etkilemez
* veri döndürmez

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`market_book_release()`**:

* DOM yaşam döngüsünü yönetir
* kaynak kullanımını sonlandırır

**Kullanıcı kodu**:

* DOM’a ne zaman artık ihtiyaç olmadığını belirler
* serbest bırakma çağrısının yapılmasını garanti eder
* yapıyı belirler (`try/finally`, bağlam yöneticisi vb.)

---

## Özet

`market_book_release()` yöntemi tek bir amaç için oluşturulmuştur:

> **emir defteriyle çalışmayı açıkça ve güvenli biçimde sonlandırmak**

Bu isteğe bağlı değildir; DOM ile yapılan her çalışmada **zorunlu bir adım** olarak görülmelidir.

Doğru kullanım akışı:

> **DOM’u aç → çalış → kaynağı mutlaka serbest bırak**
