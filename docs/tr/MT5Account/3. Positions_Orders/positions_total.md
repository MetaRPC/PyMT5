# Açık pozisyonların toplam sayısını alma

> **İstek:** işlem hesabında şu anda açık olan pozisyonların toplam sayısını alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.positions_total(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.TradeFunctions`
* **Proto tanımı:** `PositionsTotal` (şu dosyada tanımlıdır: `mt5-term-api-trade-functions.proto`)
* **Bu metottaki enum değerleri:** 0 enum (yalnızca basit sayım)

### RPC

* **Servis:** `mt5_term_api.TradeFunctions`
* **Metot:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Düşük seviyeli istemci (oluşturulan):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Pozisyon ayrıntılarını almadan açık pozisyonların toplam sayısını getirir.
* **Neden gerekli?** Açık pozisyonları hızlıca kontrol etmeyi sağlar; risk yönetimi ve işlem mantığı için kullanışlıdır.
* **Ne zaman kullanılmalı?** Yalnızca sayıya ihtiyacınız varsa bu metodu kullanın. kullanın: `opened_orders()` pozisyonların tüm ayrıntıları için.

---

## 🎯 Amaç

Açık pozisyonların toplam sayısını almak için kullanın:

* Açık pozisyon olup olmadığını kontrol edin
* Yeni işlem açmadan önce pozisyon sayısını izleyin
* Pozisyon sınırlarını uygulayın (eşzamanlı en fazla pozisyon sayısı)
* Pozisyon verilerinin tümünü yüklemeden hızlı durum kontrolü yapın
* Verimlidir; en az miktarda veri aktarır.

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [positions_total - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Metot imzası

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**İstek mesajı:**

```protobuf
message Empty {
  // Parametre gerekmez
}
```

**Reply mesajı:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için event                    |

**Ek parametre yok** - bu metot yalnızca toplam sayıyı döndürür.

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone

# 1. Deadline ile (önerilir)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. With iptal event’i
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Deadline yok (ayarlanmışsa varsayılan timeout kullanılır)
result = await account.positions_total()
```

---

## ⬆️ Çıktı - `PositionsTotalData`

| Alan             | Tür    | Python Tür | Açıklama                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Şu anda açık olan pozisyonların toplam sayısı         |

**Dönüş değeri:** Metot `PositionsTotalData` nesnesini içeren `total_positions` alanına nesne özelliği olarak erişilebilir.

**Sayaca erişim:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Açık pozisyonlar: {count}")
```

---

## 🧩 Notlar ve İpuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotları, geçici gRPC hatalarına karşı `execute_with_reconnect` üzerinden otomatik yeniden bağlanma koruması sağlar.
* **Varsayılan timeout:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu timeout süresi dolana kadar).
* **Hafif yanıt:** Bu metot yalnızca sayıyı döndürür; pozisyonların tüm ayrıntıları için `opened_orders()` metodunu kullanın.
* **Bağlantı gereklidir:** Bu metodu kullanmadan önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Anlık sayı:** Döndürülen sayı, çağrı yapıldığı andaki durumu gösterir.
* **Eşzamanlı kullanım:** Tüm async metotlar birden fazla asyncio görevi tarafından eşzamanlı olarak güvenle çağrılabilir.
* **UUID yönetimi:** Belirtilmezse terminal örneğinin UUID değeri sunucu tarafından otomatik oluşturulur. Açıkça kontrol etmek için (ör. streaming senaryolarında) şu değeri iletin: `id_=uuid4()` yapıcıya.

---

## 🔗 Kullanım Örnekleri

### 1) Toplam açık pozisyon sayısını alma

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Hesap örneğini oluştur
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Önce bağlantı kur
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Deadline belirle
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Toplam pozisyon sayısını al
        data = await account.positions_total(deadline=deadline)

        print(f"Toplam açık pozisyonlar: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Açık pozisyon olup olmadığını kontrol edin

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Açık pozisyon olup olmadığını kontrol edin.

    Döndürür:
        True if there are open positions
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(s) open")
    else:
        print("[OK] Açık pozisyon yok")

    return has_positions

# Kullanım:
if await has_open_positions(account):
    print("Hesapta açık pozisyonlar var")
else:
    print("Hesapta açık pozisyon yok")
```

### 3) Pozisyon sınırı denetleyicisi

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Mevcut pozisyon sayısının sınırın altında olup olmadığını kontrol edin.

    Parametreler:
        account: MT5Account instance
        max_positions: İzin verilen en yüksek açık pozisyon sayısı

    Döndürür:
        True if can open more positions
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Pozisyon sınırına ulaşıldı: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Açılabilir: {remaining} pozisyon")
    return True

# Kullanım:
if await check_position_limit(account, max_positions=5):
    # Yeni emir gönder
    pass
else:
    print("Yeni pozisyon açılamıyor; sınıra ulaşıldı")
```

### 4) Pozisyon sayısını izleme

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Monitor position count every N seconds.

    Parametreler:
        account: MT5Account instance
        interval: Update interval in seconds
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Pozisyon açıldı: {count} toplam")
                else:
                    print(f"[-] Pozisyon kapatıldı: {count} toplam")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positions: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await monitor_positions(account, interval=5.0)  # Her 5 saniyede bir güncelle
```

### 5) İşlem öncesi doğrulama

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Validate account can accept new positions.

    Parametreler:
        account: MT5Account instance
        max_positions: Aynı anda açık olabilecek en fazla pozisyon sayısı

    Döndürür:
        True if trading is allowed
    """
    # Pozisyon sayısını al
    data = await account.positions_total()
    count = data.total_positions

    # Pozisyon sınırını kontrol et
    if count >= max_positions:
        print(f"[ERROR] Pozisyon sınırı aşıldı: {count}/{max_positions}")
        return False

    print(f"[OK] Güncel positions: {count}/{max_positions}")
    return True

# Kullanım:
if await validate_can_trade(account, max_positions=10):
    # Emir ver
    pass
else:
    print("Trading blocked - too many positions")
```

### 6) Pozisyonların kapanmasını bekleme

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Wait until all positions are closed.

    Parametreler:
        account: MT5Account instance
        timeout_seconds: En uzun bekleme süresi
        check_interval: How often to check

    Şu hatayı oluşturur:
        ZamanoutError: If positions don't close within timeout
    """
    import time
    start_time = time.time()

    print("Tüm pozisyonların kapanması bekleniyor...")

    while True:
        # Zaman aşımını kontrol et
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise ZamanoutError(
                f"Zamanout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # Pozisyon sayısını al
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] All positions closed")
            return

        print(f"[INFO] Bekleniyor... {count} pozisyon hâlâ açık")
        await asyncio.sleep(check_interval)

# Kullanım:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except ZamanoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Pozisyon sayısı uyarı sistemi

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Alert when position count reaches thresholds.

    Parametreler:
        account: MT5Account instance
        warning_threshold: Warn at this count
        critical_threshold: Critical at this count
        interval: Check interval in seconds
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positions - at limit!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positions - approaching limit")
            else:
                print(f"[OK] {count} positions")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Pozisyon sayısını hedefle karşılaştırma

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Compare current positions with target.

    Parametreler:
        account: MT5Account instance
        target_positions: Target number of positions

    Döndürür:
        Dictionary with comparison data
    """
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
        print(f"[OK] Exactly at target: {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} above target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} below target ({current}/{target_positions})")

    return result

# Kullanım:
result = await compare_with_target(account, target_positions=5)
print(f"Durum: {result['status']}")
```

---

## Yaygın Kullanım Kalıpları

### Hızlı pozisyon kontrolü

```python
async def is_flat(account: MT5Account) -> bool:
    """Hesapta açık pozisyon bulunup bulunmadığını kontrol et"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Pozisyon sayısı sınırı

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Başka bir pozisyon açılıp açılamayacağını kontrol et"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### İşlem öncesi risk kontrolü

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """İşlem yapmadan önce kapsamlı risk kontrolü gerçekleştirin"""
    data = await account.positions_total()

    # Aynı anda en fazla 10 açık pozisyon
    if data.total_positions >= 10:
        print("[ERROR] Too many açık pozisyonlar")
        return False

    print(f"[OK] Risk check passed ({data.total_positions} positions)")
    return True
```

---

## 📚 Ayrıca Bakınız

* [opened_orders](./opened_orders.md) - Tüm açık emir ve pozisyonların ayrıntılarını alın
* [opened_orders_tickets](./opened_orders_tickets.md) - Yalnızca ticket numaralarını alın (`opened_orders` metodundan daha az veri döndürür)
* [positions_history](./positions_history.md) - Geçmişte kapanan pozisyonları getir
