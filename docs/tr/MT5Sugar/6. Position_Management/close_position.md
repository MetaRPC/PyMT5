# Pozisyonu Tamamen Kapatma (`close_position`)

> **Sugar yöntemi:** Tek çağrıda ticket numarasıyla açık pozisyonu kapatır.

**API Bilgileri:**

* **Yöntem:** `sugar.close_position(ticket: int)`
* **Döndürür:** Kapatma başarılıysa `True`, değilse `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Evet | - | Kapatılacak pozisyonun ticket numarası |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | Pozisyon kapandıysa (return_code == 10009) `True`, değilse `False` |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Pozisyonun tamamını ticket numarasıyla kapatır
- Ters yönde piyasa emrini otomatik oluşturur (BUY→SELL, SELL→BUY)
- İşlemin başarılı olup olmadığını boolean olarak döndürür
- Terminalden gelen return code değerini doğrular

**Temel davranışlar:**

- BUY pozisyonları BID fiyatından SELL emriyle kapatılır
- SELL pozisyonları ASK fiyatından BUY emriyle kapatılır
- Kapatma başarısız olursa exception oluşturmadan `False` döndürür
- Başarılı olursa pozisyon terminalden kaldırılır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.close_position()
    ↓ OrderCloseRequest oluşturur
MT5Service.close_order()
    ↓ çağırır
MT5Account.order_close()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, ticket numarasıyla OrderCloseRequest oluşturur
2. Sugar, Service.close_order() yöntemini çağırır
3. Service, isteği Account.order_close() yöntemine iletir
4. Account, terminale gRPC isteği gönderir
5. Terminal, pozisyonu kapatmak için ters yönde piyasa emri oluşturur
6. Sugar, return_code == 10009 (TRADE_RETCODE_DONE) olduğunu kontrol eder
7. Başarılı olursa True, başarısız olursa False döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Ne Zaman Kullanılır

**`close_position()` yöntemini şu durumlarda kullanın:**

- Pozisyondan tamamen çıkmanız gerekiyorsa
- Kâr almak veya zararı elle durdurmak için
- Acil durumda pozisyonu kapatmak için
- İşlem seansı sonunda temizlik yapmak için

**Şu durumlarda kullanmayın:**

- Pozisyonu kısmen kapatmak istiyorsanız (`close_position_partial()` kullanın)
- Tüm pozisyonları kapatmak istiyorsanız (`close_all_positions()` kullanın)
- Pozisyon zaten kapalıysa

---

## 🔗 Örnekler

### Örnek 1: Temel Pozisyon Kapatma

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyon aç
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Pozisyon açıldı: #{ticket}")

    # Pozisyonu kapat
    success = await sugar.close_position(ticket)

    if success:
        print(f"#{ticket} numaralı pozisyon başarıyla kapatıldı")
    else:
        print(f"#{ticket} numaralı pozisyon kapatılamadı")
```

### Örnek 2: Kârı Kontrol Ederek Kapatma

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pozisyon aç
    ticket = await sugar.buy_market(volume=0.1)

    # Kârı izle
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Güncel kâr: ${profit:.2f}")

        # Kâr >= $50 veya zarar >= $20 ise kapat
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Pozisyon ${profit:.2f} kârla kapatıldı")
                break
            else:
                print("Kapatma başarısız, yeniden deneniyor...")

        await asyncio.sleep(5)
```

### Örnek 3: Birden Fazla Pozisyonu Kapatma

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Birden fazla pozisyon aç
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Pozisyon {i+1}: #{ticket}")

    # Her pozisyonu kapat
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"#{ticket} kapatıldı")
        else:
            print(f"#{ticket} kapatılamadı")
```

---

## Sık Yapılan Hatalar

**Hata 1: Dönen değeri kontrol etmemek**
```python
# HATALI: Kapatma işleminin her zaman başarılı olacağını varsaymak
await sugar.close_position(ticket)
# Kapatma başarısız olduysa pozisyon hâlâ açık olabilir!
```

**Çözüm:** Dönen değeri her zaman kontrol edin
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"{ticket} numaralı pozisyon kapatılamadı")
    # Başarısızlığı ele al (yeniden dene, uyarı ver vb.)
```

**Hata 2: Zaten kapanmış pozisyonu kapatmaya çalışmak**
```python
# Pozisyonu kapat
await sugar.close_position(ticket)

# HATA: Yeniden kapatmaya çalışmak
await sugar.close_position(ticket)  # False döndürür
```

**Çözüm:** Kapanan pozisyonları takip edin
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Daha sonra kapatmadan önce kontrol et
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Hata 3: Piyasa koşullarını göz ardı etmek**
```python
# Hafta sonu piyasa kapalıdır
success = await sugar.close_position(ticket)  # False döndürür
```

**Çözüm:** Piyasa saatlerini kontrol edin veya durumu uygun şekilde ele alın
```python
success = await sugar.close_position(ticket)

if not success:
    # Piyasa kapalı veya bağlantıda sorun olabilir vb.
    print("Kapatma başarısız - piyasa durumunu kontrol edin")
```

---

## Uzman İpuçları

**İpucu 1: Daha dayanıklı kullanım için try-except kullanın**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Pozisyon kapatıldı")
    else:
        print("Kapatma işlemi False döndürdü")

except Exception as e:
    print(f"Kapatma sırasında exception oluştu: {e}")
```

**İpucu 2: Pozisyon kârı kontrolüyle birlikte kullanın**
```python
# Kapatmadan önce nihai kârı al
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"${profit:.2f} kârla kapatıldı")
```

**İpucu 3: Pozisyonları magic number ile kapatın**
```python
# Tüm pozisyonları al
positions_data = await sugar._service.get_opened_orders()

# Yalnızca belirli magic number değerine sahip pozisyonları kapat
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"magic {magic_to_close} ile kapatıldı: #{pos.ticket}")
```

---

## 📚 Ayrıca Bakınız

- [close_all_positions](close_all_positions.md) - Tüm açık pozisyonları kapatma
- [close_position_partial](close_position_partial.md) - Pozisyonun bir bölümünü kapatma
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY pozisyonu açma
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL pozisyonu açma
