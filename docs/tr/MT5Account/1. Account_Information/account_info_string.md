# Hesabın string türündeki özelliklerini alma

> **Request:** Özellik tanımlayıcısını kullanarak **MT5** terminalinden belirli bir string türü hesap özelliğini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.account_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.AccountInformation`
* **Proto tanımı:** `AccountInfoString` (`mt5-term-api-account-information.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.AccountInformation`
* **Metot:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Kimliğine göre belirli bir string türü hesap özelliğini (ad, sunucu, para birimi, şirket) alır.
* **Neden gerekli?** Tüm verileri almadan metin türündeki hesap özelliklerini almanızı sağlar. Log kaydı ve yapılandırma için kullanışlıdır.
* **Ne zaman kullanılmalı?** Birden fazla özellik için `account_summary()` kullanın. Tek bir özelliği sorgulamak için bu metodu kullanın.

---

## 🎯 Amaç

Belirli string türü hesap özelliklerini sorgulamak için kullanın:

* Hesap sahibinin adını alın
* İşlem sunucusunun adını alın
* Hesap para birimini alın (USD, EUR vb.)
* Broker/şirket adını alın
* Sunucu bağlantısını doğrulayın
* Hesap bilgilerini loga kaydedin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [account_info_string - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Metot imzası

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Request mesajı:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Reply mesajı:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                               | Açıklama                                                |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Alınacak özelliği belirten özellik tanımlayıcısı |
| `deadline`    | `datetime` (optional)             | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (optional) | İşlemi iptal etmek için kullanılan event                           |

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline ile (önerilen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. İptal event’i ile
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Deadline olmadan (yapılandırılmışsa varsayılan timeout kullanılır)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Çıktı

| Alan              | Tür      | Python türü | Açıklama                                         |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | İstenen hesap özelliğinin değeri      |

**Dönüş değeri:** Metot, `AccountInfoStringData.requested_value` alanından alınan değeri doğrudan `str` olarak döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

> **Not:** Tür güvenliği ve açıklık için Python kodunda enum sınıfının tam yolunu kullanın:
>
 > **Önerilen:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
 > **Bu da geçerlidir:** `account_info_pb2.ACCOUNT_CURRENCY` (direct access)
>
> IDE desteğini artırmak ve farklı özellik türlerinin karışmasını önlemek için **tam biçimi** öneririz.

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto` dosyasında tanımlanmıştır.

| Sabit    | Değer | Açıklama     |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Müşteri adı |
| `ACCOUNT_SERVER` | 1 | İşlem sunucusunun adı |
| `ACCOUNT_CURRENCY` | 2 | Hesap para birimi (USD, EUR vb.) |
| `ACCOUNT_COMPANY` | 3 | Hesaba hizmet veren şirketin adı |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Önerilen: enum sınıfının tam yolunu kullanın
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Bu da geçerlidir: doğrudan erişim (ancak daha az açıktır)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Notlar ve ipuçları

* **account_summary kullanımı:** Birden fazla özellik için tekrarlanan gidiş-dönüş çağrılarını önlemek üzere `account_summary()` kullanın.
* **Bağlantı gerekir:** Bu metodu kullanmadan önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Para birimi biçimi:** Para birimi üç harfli kod olarak döndürülür (USD, EUR, GBP vb.).

---

## 🔗 Kullanım örnekleri

### 1) Hesap para birimini alma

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

        # Para birimini alın
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Hesap para birimi: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hesap sahibinin adını alır

```python
async def get_account_name(account: MT5Account) -> str:
    """Hesap sahibinin adını alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Kullanım:
name = await get_account_name(account)
print(f"Hesap adı: {name}")
```

### 3) İşlem sunucusunun adını alır

```python
async def get_server_name(account: MT5Account) -> str:
    """İşlem sunucusunun adını alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Kullanım:
server = await get_server_name(account)
print(f"İşlem sunucusu: {server}")
```

### 4) Broker şirketinin adını alma

```python
async def get_broker_name(account: MT5Account) -> str:
    """Broker/şirket adını alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Kullanım:
broker = await get_broker_name(account)
print(f"Aracı kurum: {broker}")
```

### 5) Hesap bilgilerini loga kaydetme

```python
async def log_account_details(account: MT5Account):
    """Tüm string türü hesap özelliklerini loga kaydeder"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Tüm string türü özellikleri alın
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Ayrıntıları loga kaydedin
    print(f"=" * 50)
    print(f"Hesap bilgileri:")
    print(f"  Hesap sahibi: {name}")
    print(f"  Sunucu: {server}")
    print(f"  Para birimi: {currency}")
    print(f"  Aracı kurum: {company}")
    print(f"=" * 50)

# Kullanım:
await log_account_details(account)
```

### 6) Sunucu bağlantısını doğrulama

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verify we're connected to the expected server.

    Parametreler:
        account: MT5Account örneği
        expected_server: Beklenen sunucu adı

    Döndürür:
        Doğru sunucuya bağlanılmışsa True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Bağlanılan sunucu: {server}, beklenen {expected_server}")
        return False

    print(f"[OK] Doğrulandı: Bağlanılan sunucu: {server}")
    return True

# Kullanım:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Wrong server!")
```

### 7) Para birimine göre biçimlendirme

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Format balance with account currency symbol.

    Parametreler:
        account: MT5Account örneği
        balance: Bakiye tutarı

    Döndürür:
        Biçimlendirilmiş bakiye metni
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Para birimi kodlarını simgelerle eşleştirin
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Para birimine göre biçimlendirin
    if currency == "JPY":
        # JPY için ondalık basamak kullanılmaz
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Kullanım:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Bakiye: {formatted}")  # Çıktı: Bakiye: $10000.50
```

### 8) Oturum başlığı oluşturma

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Loglama için oturum bilgilerini kapsamlı biçimde alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Tüm string türü özellikleri alın
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Kullanım:
session = await get_session_info(account)
print(f"Oturum başladı: {session.timestamp}")
print(f"Hesap: {session.account_name}")
print(f"Aracı kurum: {session.broker} ({session.server})")
print(f"Para birimi: {session.currency}")
```

---

## Yaygın kullanım kalıpları

### Hesap kimliği

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Kayıtlar için benzersiz bir hesap tanımlayıcısı oluştur.

    Döndürür:
        Tanımlayıcı metni: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Kullanım:
account_id = await get_account_identifier(account)
print(f"İşlem hesabı: {account_id}")
# Çıktı: İşlem hesabı: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Para birimi doğrulayıcısı

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Hesap para biriminin izin verilen listede olup olmadığını doğrula.

    Parametreler:
        account: MT5Account örneği
        allowed_currencies: İzin verilen para birimi kodlarının listesi (örn. ["USD", "EUR"])

    Döndürür:
        Para birimine izin veriliyorsa True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Bu para birimine izin verilmiyor: {currency}. İzin verilen para birimleri: {allowed_currencies}")
        return False

    print(f"[OK] Currency {currency} geçerli")
    return True

# Kullanım:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Account currency not supported")
```

### Sunucu ortamı denetleyicisi

```python
async def get_environment(account: MT5Account) -> str:
    """
    Sunucu adına göre ortamı (production/demo) belirle.

    Döndürür:
        "PRODUCTION", "DEMO", or "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Kullanım:
env = await get_environment(account)
print(f"Ortam: {env}")

if env == "PRODUCTION":
    print("[WARNING] CANLI sunucuda işlem yapılıyor!")
```

---

## 📚 Ayrıca bakınız

* [account_summary](./account_summary.md) - Tüm hesap özelliklerini tek çağrıda alır (ÖNERİLEN)
* [account_info_double](./account_info_double.md) - Belirli double türü hesap özelliklerini alır
* [account_info_integer](./account_info_integer.md) - Belirli integer türü hesap özelliklerini alır
