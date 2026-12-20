# Hesabın double türündeki özelliklerini alma

> **Request:** Özellik tanımlayıcısını kullanarak **MT5** terminalinden belirli bir double türü hesap özelliğini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.account_info_double(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.AccountInformation`
* **Proto tanımı:** `AccountInfoDouble` (`mt5-term-api-account-information.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.AccountInformation`
* **Metot:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Kimliğine göre belirli bir double türü hesap özelliğini (bakiye, özkaynak, teminat vb.) alır.
* **Neden gerekli?** Tüm verileri almadan tek tek hesap ölçümlerini sorgulamanızı sağlar. Belirli kontroller için kullanışlıdır.
* **Ne zaman kullanılmalı?** Birden fazla özellik için `account_summary()` kullanın. Tek bir özelliği sorgulamak için bu metodu kullanın.

---

## 🎯 Amaç

Belirli sayısal hesap özelliklerini sorgulamak için kullanın:

* Alım satıma başlamadan önce hesap bakiyesini kontrol edin
* Kullanılan teminatı ve teminat seviyesini izleyin
* Kullanılabilir serbest teminatı kontrol edin
* Gerçekleşmemiş kâr/zararı izleyin
* Margin call ve stop out seviyelerini izleyin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [account_info_double - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Metot imzası

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Request mesajı:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Reply mesajı:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                               | Açıklama                                                |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Alınacak özelliği belirten özellik tanımlayıcısı |
| `deadline`    | `datetime` (optional)             | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (optional) | İşlemi iptal etmek için kullanılan event                           |

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline ile (önerilen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. İptal event’i ile
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Daha sonra: cancel_event.set()

# 3. Deadline olmadan (yapılandırılmışsa varsayılan timeout kullanılır)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Çıktı

| Alan              | Tür       | Python türü | Açıklama                                         |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | İstenen hesap özelliğinin değeri      |

**Dönüş değeri:** Metot, `AccountInfoDoubleData.requested_value` alanından alınan değeri doğrudan `float` olarak döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

> **💡 Not:** Tablolarda okunabilirlik için sabit adlarının kısaltılmış biçimleri gösterilir.
> Python kodunda tam veya kısa biçimi kullanabilirsiniz:
>
> **Tam biçim:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Kısa biçim:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Her iki biçim de Python protobuf içinde geçerlidir. Sade olması için **kısa biçimi** öneririz.

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto` dosyasında tanımlanmıştır.

| Sabit    | Değer | Açıklama     |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Hesap bakiyesi (para yatırma biriminde) |
| `ACCOUNT_CREDIT` | 1 | Hesap kredisi (para yatırma biriminde) |
| `ACCOUNT_PROFIT` | 2 | Hesabın güncel kârı (para yatırma biriminde) |
| `ACCOUNT_EQUITY` | 3 | Hesap özkaynağı (para yatırma biriminde) |
| `ACCOUNT_MARGIN` | 4 | Kullanılan hesap teminatı (para yatırma biriminde) |
| `ACCOUNT_MARGIN_FREE` | 5 | Hesabın kullanılabilir serbest teminatı (para yatırma biriminde) |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Hesap teminat seviyesi (yüzde olarak) |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call seviyesi (yüzde veya para yatırma birimi olarak) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Margin stop out seviyesi (yüzde veya para yatırma birimi olarak) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Başlangıç teminatı (bekleyen emirler için ayrılan) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Sürdürme teminatı (ayrılması gereken asgari özkaynak) |
| `ACCOUNT_ASSETS` | 11 | Hesabın güncel varlıkları |
| `ACCOUNT_LIABILITIES` | 12 | Hesabın güncel yükümlülükleri |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Bloke edilmiş güncel komisyon tutarı |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Sabitlere doğrudan erişim
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# veya enum’un tam adını kullanın
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Notlar ve ipuçları

* **Automatic reconnection:** Tüm `MT5Account` metotları, geçici gRPC hatalarına karşı `execute_with_reconnect` üzerinden otomatik yeniden bağlanma koruması sağlar.
* **Varsayılan timeout:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu timeout süresi dolana kadar).
* **Özellik türleri:** Margin call ve stop out seviyeleri hesap ayarlarına bağlı olarak yüzde veya para yatırma birimi cinsinden olabilir.
* **Eşzamanlı kullanım:** Tüm async metotlar birden fazla asyncio task içinden eşzamanlı olarak güvenle çağrılabilir.

---

## 🔗 Kullanım örnekleri

### 1) Hesap bakiyesini alma

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Hesap nesnesini oluşturun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Önce bağlantı kurun
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Deadline belirleyin
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Bakiyeyi alın
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Hesap bakiyesi: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Güncel özkaynağı alma

```python
async def get_equity(account: MT5Account) -> float:
    """Hesabın güncel özkaynak değerini alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Kullanım:
equity = await get_equity(account)
print(f"Güncel özkaynak: ${equity:.2f}")
```

### 3) Alım satım öncesinde teminat seviyesini kontrol etme

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Check if margin level is above minimum threshold.

    Parametreler:
        account: MT5Account örneği
        min_level: Gerekli en düşük teminat seviyesi (%)

    Döndürür:
        Teminat seviyesi yeterliyse True

    Şu hatayı oluşturur:
        ValueError: Teminat seviyesi en düşük değerin altındaysa
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Teminat seviyesi: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Teminat seviyesi {margin_level:.2f}%, gereken en düşük seviye olan {min_level:.2f}% değerinin altında"
        )

    return True

# Kullanım:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Alım satım için güvenli")
except ValueError as e:
    print(f"[ERROR] İşlem yapılamıyor: {e}")
```

### 4) Serbest teminatı alma

```python
async def get_free_margin(account: MT5Account) -> float:
    """Kullanılabilir serbest teminatı alın"""
    # Deadline yok; varsayılan timeout kullanılır
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Kullanım:
free_margin = await get_free_margin(account)
print(f"Serbest teminat: ${free_margin:.2f}")
```

### 5) Gerçekleşmemiş kâr/zararı izleme

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Gerçekleşmemiş P/L değerini N saniyede bir izler"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Gerçekleşmemiş P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Hata: {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await monitor_profit(account, interval=5.0)  # 5 saniyede bir güncelle
```

### 6) Birden fazla özelliği sırayla kontrol etme

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Teminat bilgilerini kapsamlı biçimde alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Kullanılan teminatı alın
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Serbest teminatı alın
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Teminat seviyesini alın
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Kullanım:
info = await get_margin_info(account)
print(f"Teminat bilgisi:")
print(f"  Kullanılan: ${info.used_margin:.2f}")
print(f"  Serbest: ${info.free_margin:.2f}")
print(f"  Seviye: {info.margin_level:.2f}%")

# Not: Daha iyi performans için account_summary() kullanın
# böylece tüm özellikleri tek çağrıda alabilirsiniz
```

### 7) İptal event’iyle kullanma

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Bakiyeyi iptal desteğiyle alır"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("İşlem iptal edildi")
        raise

# Kullanım:
cancel_event = asyncio.Event()

# İşlemi başlatın
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 saniye sonra iptal edin
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Kullanıcı tarafından iptal edildi")
```

---

## 🔧 Yaygın kullanım kalıpları

### Güvenli alım satım kontrolü

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Check if account has enough free margin to trade.

    Parametreler:
        account: MT5Account örneği
        required_margin: İşlem için gereken teminat

    Döndürür:
        Yeterli teminat varsa True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Yetersiz teminat: gereken ${required_margin:.2f}, mevcut ${free_margin:.2f}")
        return False

    print(f"[OK] Yeterli teminat: ${free_margin:.2f} kullanılabilir")
    return True
```

### Teminat seviyesi uyarı sistemi

```python
async def check_margin_warning(account: MT5Account):
    """Teminat seviyesini kontrol eder ve düşükse uyarır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Teminat seviyesi {level:.2f}% - Stop out riski yakın!")
    elif level < 200:
        print(f"[WARNING] Teminat seviyesi {level:.2f}% - Margin call bölgesi")
    elif level < 500:
        print(f"[CAUTION] Teminat seviyesi {level:.2f}% - Yakından izleyin")
    else:
        print(f"[OK] Teminat seviyesi {level:.2f}%")
```

### Hesap sağlığı kontrolü

```python
async def check_account_health(account: MT5Account):
    """Hesap sağlığını kapsamlı biçimde kontrol eder"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tüm kritik ölçümleri alın
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Hesap sağlık raporu:")
    print(f"  Bakiye: ${balance:.2f}")
    print(f"  Özkaynak: ${equity:.2f}")
    print(f"  Gerçekleşmemiş P/L: ${profit:+.2f}")
    print(f"  Teminat seviyesi: {margin_level:.2f}%")

    # Sağlık puanı
    if margin_level > 500 and equity >= balance:
        print("  Durum: [HEALTHY]")
    elif margin_level > 200:
        print("  Durum: [MODERATE]")
    else:
        print("  Durum: [RISKY]")
```

---

## 📚 Ayrıca bakınız

* [account_summary](./account_summary.md) - Tüm hesap özelliklerini tek çağrıda alır (ÖNERİLEN)
* [account_info_integer](./account_info_integer.md) - Belirli integer türü hesap özelliklerini alır
* [account_info_string](./account_info_string.md) - Belirli string türü hesap özelliklerini alır
