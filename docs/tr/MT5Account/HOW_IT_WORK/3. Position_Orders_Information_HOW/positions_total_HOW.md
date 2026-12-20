## positions_total — Nasıl çalışır

---

## 📌 Genel Bakış

Bu örnek, düşük seviyeli asenkron `positions_total()` yöntemini kullanarak **hesaptaki açık pozisyonların güncel sayısını** almayı ve belirlenen hedef değerle karşılaştırmayı gösterir.

Bu senaryo, risk yönetimi ve işlem durumunun kontrolü için yaygın olarak kullanılır:

* azami pozisyon sayısını sınırlama
* belirlenen sayıda işlemi koruma
* hesabın aşırı yüklenmesini önleme

Yöntem yalnızca mevcut durum bilgisini sağlar.

---

## Yöntem İmzası

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Önemli noktalar:

* metot asenkrondur; `await` ile çağrılmalıdır
* filtre veya parametre kabul etmez
* **yalnızca açık pozisyonların sayısını** döndürür
* kontrol veya karşılaştırma yapmaz

---

## 🧩 Kod Örneği — Pozisyon Sayısını Hedef Değerle Karşılaştırma

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Hedef tam olarak tutturuldu: {current} pozisyon")
    elif difference > 0:
        print(f"[INFO] Hedeften {abs(difference)} fazla ({current}/{target_positions})")
    else:
        print(f"[INFO] Hedeften {abs(difference)} eksik ({current}/{target_positions})")

    return result
```

Bu örnek, işlem durumunun belirlenen bir sınıra göre kontrol edilmesini gösterir.

---

## 🟢 Ayrıntılı Açıklama

---

### 1️⃣ Güncel Pozisyon Sayısını Alma

```python
data = await account.positions_total()
current = data.total_positions
```

Bu adımda:

* tek bir asenkron istek gönderilir
* sunucu **açık** pozisyonların sayısını döndürür
* başka bilgi gönderilmez

Yöntem geçmişi değil, güncel durumu döndürür.

---

### 2️⃣ Hedef Değerle Karşılaştırma

```python
difference = current - target_positions
```

Kullanıcı mantığı bu noktada başlar:

* hedef değerden sapma hesaplanır
* pozitif değer, sınırın aşıldığını gösterir
* negatif değer, pozisyon sayısının hedefin altında olduğunu gösterir

---

### 3️⃣ Durum Oluşturma

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Durum etiketi tamamen kullanıcı tarafından belirlenir:

* `exact` — mevcut sayı hedefle eşleşiyor
* `above` — gerekenden fazla pozisyon var
* `below` — gerekenden az pozisyon var

API sonucu yorumlamaz.

---

### 4️⃣ Sonuca Tepki Verme

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Bu adımda:

* karar verilir
* kayıt tutulur
* gerekirse işlem mantığı burada uygulanabilir (pozisyon kapatma/açma)

---

### 5️⃣ Birleştirilmiş Sonucu Döndürme

```python
return result
```

Fonksiyon, yorumlanmış durumu içeren bir yapı döndürür.

---

## Düşük Seviyeli Yöntemin Rolü

Sorumlulukların sınırı nettir:

**`positions_total()`**:

* yalnızca açık pozisyonların sayısını döndürür
* "hedef" veya "sınır" kavramlarının ne anlama geldiğini bilmez
* karar vermez

**Kullanıcı kodu**:

* hedef değeri belirler
* mevcut durumu hedefle karşılaştırır
* sonucu yorumlar
* sonraki adımları uygular

---

## Özet

Bu örnek, basit ama önemli bir durum kontrolü akışını gösterir:

> **güncel değeri al → hedefle karşılaştır → karar ver**

`positions_total()` yöntemi hesabın mevcut durumunu sağlar; kontrol ve yönetim mantığının tamamı kullanıcı tarafında uygulanır.
