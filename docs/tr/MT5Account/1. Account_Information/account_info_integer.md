# Hesabın integer türündeki özelliklerini alma

> **Request:** Özellik tanımlayıcısını kullanarak **MT5** terminalinden belirli bir integer türü hesap özelliğini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.account_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.AccountInformation`
* **Proto tanımı:** `AccountInfoInteger` (`mt5-term-api-account-information.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.AccountInformation`
* **Metot:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Kimliğine göre belirli bir integer türü hesap özelliğini (giriş numarası, kaldıraç, işlem modu vb.) alır.
* **Neden gerekli?** Tüm verileri almadan hesap ayarlarını tek tek almanızı sağlar. Yapılandırma kontrollerinde kullanışlıdır.
* **Ne zaman kullanılmalı?** Birden fazla özellik için `account_summary()` kullanın. Tek bir özelliği sorgulamak için bu metodu kullanın.

---

## 🎯 Amaç

Belirli integer türü hesap özelliklerini sorgulamak için kullanın:

* Hesap giriş numarasını alın
* Hesap kaldıraç oranını kontrol edin
* Alım satım izinlerini (trade allowed, expert allowed) doğrulayın
* Hesap işlem modunu (demo/real/contest) kontrol edin
* Bekleyen emirler için izin verilen üst sınırı alın
* Teminat hesaplama modunu doğrulayın
* FIFO ile kapatma ve hedge ayarlarını kontrol edin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [account_info_integer - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Metot imzası

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Request mesajı:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Reply mesajı:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                               | Açıklama                                                |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Alınacak özelliği belirten özellik tanımlayıcısı |
| `deadline`    | `datetime` (optional)             | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (optional) | İşlemi iptal etmek için kullanılan event                           |

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline ile (önerilen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. İptal event’i ile
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Deadline olmadan (yapılandırılmışsa varsayılan timeout kullanılır)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Çıktı

| Alan              | Tür     | Python türü | Açıklama                                         |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | İstenen hesap özelliğinin değeri      |

**Dönüş değeri:** Metot, `AccountInfoIntegerData.requested_value` alanından alınan değeri doğrudan `int` olarak döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

> **Not:** Tablolarda okunabilirlik için sabit adlarının kısaltılmış biçimleri gösterilir.
> Python kodunda tam veya kısa biçimi kullanabilirsiniz:
>
> **Tam biçim:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Kısa biçim:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Her iki biçim de Python protobuf içinde geçerlidir. Sade olması için **kısa biçimi** öneririz.

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto` dosyasında tanımlanmıştır.

| Sabit    | Değer | Açıklama     |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Hesap numarası |
| `ACCOUNT_TRADE_MODE` | 1 | Hesap işlem modu (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Hesap kaldıraç oranı |
| `ACCOUNT_LIMIT_ORDERS` | 3 | İzin verilen etkin bekleyen emir sayısının üst sınırı |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | İzin verilen asgari teminatı belirleme modu |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Bu hesapta alım satım izni |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor için alım satım izni |
| `ACCOUNT_MARGIN_MODE` | 7 | Teminat hesaplama modu |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Hesap para biriminde virgülden sonraki basamak sayısı |
| `ACCOUNT_FIFO_CLOSE` | 9 | Pozisyonun yalnızca FIFO kuralına göre kapatılabileceğini belirten işaret |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedge işlemine izin verilir |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Sabitlere doğrudan erişim
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# veya enum’un tam adını kullanın
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Notlar ve ipuçları

* **Automatic reconnection:** Tüm `MT5Account` metotları, geçici gRPC hatalarına karşı `execute_with_reconnect` üzerinden otomatik yeniden bağlanma koruması sağlar.
* **Varsayılan timeout:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu timeout süresi dolana kadar).
* **account_summary kullanımı:** Birden fazla özellik için tekrarlanan gidiş-dönüş çağrılarını önlemek üzere `account_summary()` kullanın.
* **Bağlantı gerekir:** Bu metodu kullanmadan önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Boolean değerler:** `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` gibi özellikler 1 (true) veya 0 (false) döndürür.
* **Eşzamanlı kullanım:** Tüm async metotlar birden fazla asyncio task içinden eşzamanlı olarak güvenle çağrılabilir.
* **UUID kullanımı:** UUID belirtilmezse sunucu terminal örneği için otomatik olarak UUID oluşturur. 
  UUID’yi kendiniz belirlemek için (ör. streaming senaryolarında) constructor’a `id_=uuid4()` değerini aktarın.

---

## 🔗 Kullanım örnekleri

### 1) Hesap kaldıraç oranını alma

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

        # Kaldıraç oranını alın
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Hesap kaldıraç oranı: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hesap giriş numarasını alma

```python
async def get_account_login(account: MT5Account) -> int:
    """Hesap giriş numarasını alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Kullanım:
login = await get_account_login(account)
print(f"Hesap giriş numarası: {login}")
```

### 3) Alım satıma izin verilip verilmediğini kontrol etme

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Bu hesapta işlem yapılmasına izin verilip verilmediğini kontrol edin.

    Döndürür:
        İşlem yapmaya izin varsa True, aksi durumda False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (true) veya 0 (false) döndürür
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Alım satıma izin veriliyor")
    else:
        print("[ERROR] İşlem devre dışı")

    return is_allowed

# Kullanım:
if await is_trading_allowed(account):
    # Emir gönderin
    pass
else:
    print("Bu hesapta alım satım yapılamaz")
```

### 4) Expert Advisor izinlerini kontrol etme

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Expert Advisor’ların alım satım yapmasına izin verilip verilmediğini kontrol eder"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Kullanım:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor’lar alım satım yapabilir")
else:
    print("[ERROR] Expert Advisor’lar devre dışı")
```

### 5) Bekleyen emir üst sınırını alma

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """İzin verilen bekleyen emir üst sınırını alır"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Kullanım:
max_orders = await get_max_pending_orders(account)
print(f"Bekleyen emir üst sınırı: {max_orders}")

if max_orders == 0:
    print("[WARNING] Bekleyen emir sınırı yok (veya sınırsız)")
```

### 6) Hesap türünü kontrol etme (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Hesabın işlem modunu al.

    Döndürür:
        "DEMO", "CONTEST" veya "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Okunabilir adlarla eşleştirin
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Hesap türü: {mode_name}")

    return mode_name

# Kullanım:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Demo hesapta çalışıyor")
elif account_type == "REAL":
    print("[CRITICAL] Gerçek hesapta çalışıyor; dikkatli olun!")
```

### 7) Hedge ayarlarını kontrol etme

```python
async def check_hedging_settings(account: MT5Account):
    """Hedge ve FIFO ile kapatma seçeneklerinin etkin olup olmadığını kontrol eder"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hedge işlemine izin verilip verilmediğini kontrol edin
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO ile kapatma kuralını kontrol edin
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedge ayarları:")
    print(f"  Hedge işlemine izin: {'Evet' if hedge_allowed else 'Hayır'}")
    print(f"  FIFO ile kapatma: {'Etkin' if fifo_close else 'Devre dışı'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Kullanım:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Aynı sembolde ters yönde pozisyon açılabilir")
else:
    print("[INFO] Hedge yapılamaz; yalnızca netting modu kullanılabilir")
```

---

## Yaygın kullanım kalıpları

### Alım satım öncesi doğrulama

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Hesabın işlem yapmaya hazır olup olmadığını doğrula.

    Döndürür:
        Hesap işlem yapmaya hazırsa True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Alım satıma izin verilip verilmediğini kontrol edin
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Bu hesapta işlem yapma özelliği devre dışı")
        return False

    # Kaldıraç oranının makul olup olmadığını kontrol edin
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Geçersiz kaldıraç ayarı")
        return False

    print(f"[OK] Hesap alım satıma hazır (Kaldıraç: 1:{leverage})")
    return True
```

### Hesap türü denetleyicisi

```python
async def require_demo_account(account: MT5Account):
    """Demo hesapta çalışıldığını doğrular (güvenlik kontrolü)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Bu betik DEMO hesap gerektirir! Geçerli hesap türü: {trade_mode}"
        )

    print("[OK] Onaylandı: DEMO hesapta çalışıyor")
```

---

## 📚 Ayrıca bakınız

* [account_summary](./account_summary.md) - Tüm hesap özelliklerini tek çağrıda alır (ÖNERİLEN)
* [account_info_double](./account_info_double.md) - Belirli double türü hesap özelliklerini alır
* [account_info_string](./account_info_string.md) - Belirli string türü hesap özelliklerini alır
