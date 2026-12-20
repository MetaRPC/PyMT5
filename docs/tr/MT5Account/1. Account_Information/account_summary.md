# Hesap özetinin tamamını alma

> **Request:** Bakiye, özkaynak, kaldıraç, para birimi ve sunucu saati gibi **gerekli tüm özellikleri** tek çağrıda içeren hesap anlık görüntüsü.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.account_summary(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `AccountSummary` (`mt5-term-api-account-helper.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Gerekli tüm özellikleri tek çağrıda içeren eksiksiz hesap anlık görüntüsünü alır.
* **Neden gerekli?** Birden fazla hesap özelliğini (bakiye, özkaynak, kaldıraç vb.) almanın en verimli yoludur.
* **Ne zaman kullanılmalı?** Genel hesap bilgileri için bunu kullanın. `account_info_*` metotlarını yalnızca tek bir özelliğe ihtiyaç duyduğunuzda kullanın.

---

## 🎯 Amaç

Kapsamlı hesap bilgilerini almak için kullanın:

* Hesap genel görünümünü almak için **ÖNERİLEN** metot
* Bakiye, özkaynak ve krediyi tek çağrıda alın
* Hesap giriş numarasını, adını, sunucusunu ve şirketini kontrol edin
* Kaldıraç oranını ve işlem modunu (demo/real) alın
* Hesap para birimini alın
* Sunucu saatini UTC farkıyla birlikte alın
* Verimlidir: birden fazla çağrı yerine tek gidiş-dönüş yapar

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [account_summary - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Metot imzası

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request mesajı:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Reply mesajı:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                     | Açıklama                                                |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (optional) | İşlemi iptal etmek için kullanılan event                    |

**property_id gerekmez**; bu metot kullanılabilir tüm özellikleri döndürür.

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone

# 1. Deadline ile (önerilen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. İptal event’i ile
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Deadline olmadan (yapılandırılmışsa varsayılan timeout kullanılır)
summary = await account.account_summary()
```

---

## ⬆️ Çıktı - `AccountSummaryData`

| Alan                                   | Tür                         | Python türü | Açıklama                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Hesap numarası                                       |
| `account_balance`                      | `double`                    | `float`     | Hesap bakiyesi (para yatırma biriminde)                  |
| `account_equity`                       | `double`                    | `float`     | Hesap özkaynağı (bakiye + gerçekleşmemiş kâr/zarar)      |
| `account_user_name`                    | `string`                    | `str`       | Hesap sahibinin adı                                   |
| `account_leverage`                     | `int64`                     | `int`       | Hesap kaldıraç oranı (ör. 1:100 için 100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | İşlem modu: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | Broker/şirket name                                  |
| `account_currency`                     | `string`                    | `str`       | Hesap para birimi (USD, EUR vb.)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Sunucunun güncel saati                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Sunucu saatizone offset from UTC (in minutes)         |
| `account_credit`                       | `double`                    | `float`     | Hesap kredisi (para yatırma biriminde)                   |
| `account_margin`                       | `double`                    | `float`     | Kullanılan teminat (para yatırma biriminde)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Sunucu saatizone offset from UTC (in seconds)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Sunucunun güncel saati in UTC                            |
| `account_margin_free`                  | `double`                    | `float`     | Free margin kullanılabilir (deposit currency)             |
| `account_margin_level`                 | `double`                    | `float`     | Teminat seviyesi in percent                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Teminat hesaplama modu                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | Hesapta alım satıma izin verilip verilmediği            |
| `account_trade_expert`                 | `bool`                      | `bool`      | Expert Advisor ile alım satıma izin verilip verilmediği            |
| `terminal_connected`                   | `bool`                      | `bool`      | Terminalin sunucuya bağlı olup olmadığı      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Terminalde alım satıma izin verilip verilmediği           |

**Dönüş değeri:** Metot, tüm alanlarına özellik olarak erişilebilen bir `AccountSummaryData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

> **Not:** Tablolarda okunabilirlik için sabit adlarının kısaltılmış biçimleri gösterilir.
> Python kodunda `account_helper` modülündeki tam enum yolunu kullanın.

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit    | Değer | Açıklama     |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo hesap |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Yarışma hesabı |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Gerçek hesap |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Sabitlere erişim
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Hesap modunu kontrol edin
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Gerçek hesap; dikkatli olun!")
```

---

## 🧩 Notlar ve ipuçları

* **ÖNERİLEN metot:** Hesap bilgilerini almanın en verimli yolu budur; birden fazla `account_info_*` çağrısı yerine bunu kullanın.
* **Automatic reconnection:** Tüm `MT5Account` metotları, geçici gRPC hatalarına karşı `execute_with_reconnect` üzerinden otomatik yeniden bağlanma koruması sağlar.
* **Varsayılan timeout:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu timeout süresi dolana kadar).
* **Bağlantı gerekir:** Bu metodu kullanmadan önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Teminat bilgileri dahildir:** Bu metot `account_margin`, `account_margin_free`, `account_margin_level` (ve `account_margin_mode`) alanlarını zaten döndürür; bunlar için ayrıca `account_info_double()` çağırmanız gerekmez.
* **Sunucu saati:** `server_time` alanı protobuf Timestamp türündedir; `.ToDatetime()` veya `.seconds` ile dönüştürün.

---

## 🔗 Kullanım örnekleri

### 1) Hesap özetinin tamamını alma

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # Özeti alın
        summary = await account.account_summary(deadline=deadline)

        # Alanlara erişin
        print(f"Hesap özeti:")
        print(f"  Giriş: {summary.account_login}")
        print(f"  Ad: {summary.account_user_name}")
        print(f"  Bakiye: ${summary.account_balance:.2f}")
        print(f"  Özkaynak: ${summary.account_equity:.2f}")
        print(f"  Kredi: ${summary.account_credit:.2f}")
        print(f"  Para birimi: {summary.account_currency}")
        print(f"  Kaldıraç: 1:{summary.account_leverage}")
        print(f"  Aracı kurum: {summary.account_company_name}")

        # İşlem modu
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Mod: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hesap bilgilerini biçimlendirilmiş şekilde yazdırma

```python
async def print_account_info(account: MT5Account):
    """Hesap bilgilerini düzenli biçimde yazdırır"""
    summary = await account.account_summary()

    # Hesap türünü belirleyin
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Gerçekleşmemiş P/L değerini hesaplayın
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"HESAP BİLGİLERİ")
    print(f"{'='*60}")
    print(f"Hesap:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Tür:        {mode}")
    print(f"Aracı kurum:      {summary.account_company_name}")
    print(f"Para birimi:    {summary.account_currency}")
    print(f"Kaldıraç:    1:{summary.account_leverage}")
    print(f"")
    print(f"Bakiye:     ${summary.account_balance:,.2f}")
    print(f"Kredi:      ${summary.account_credit:,.2f}")
    print(f"Özkaynak:      ${summary.account_equity:,.2f}")
    print(f"Gerçekleşmemiş:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Kullanım:
await print_account_info(account)
```

### 3) Hesap sağlığını kontrol etme

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Comprehensive account health check.

    Döndürür:
        Sağlık ölçümlerini ve durum bilgisini içeren sözlük
    """
    summary = await account.account_summary()

    # Ölçümleri hesaplayın
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Sağlık durumunu belirleyin
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Sağlık değerlendirmesi
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Hesap sağlığı: {status}")
    print(f"  Bakiye: ${balance:,.2f}")
    print(f"  Özkaynak: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Kullanım:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Hesapla ilgilenilmesi gerekiyor!")
```

### 4) Sunucu saatini alma

```python
async def get_server_time(account: MT5Account):
    """Sunucu saatini ve saat dilimi bilgilerini alır"""
    summary = await account.account_summary()

    # Sunucunun UTC cinsinden güncel saati (belirsiz olmayan, saat dilimi bilgili)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Sunucunun UTC’ye göre saat dilimi farkı
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Sunucunun yerel saati = sunucu UTC saati + fark
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Sunucu saati (UTC): {server_utc}")
    print(f"UTC farkı: {tz_offset_hours:+.1f} saat")
    print(f"Sunucunun yerel saati: {server_local}")

    return server_utc

# Kullanım:
server_time = await get_server_time(account)
```

### 5) Alım satım öncesinde hesabı doğrulama

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Hesabın işlem yapmaya hazır olup olmadığını doğrula.

    Döndürür:
        Hesap tüm kontrolleri geçerse True
    """
    summary = await account.account_summary()

    # Kontrol 1: Asgari bakiye
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Bakiye çok düşük: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Kontrol 2: Özkaynak > Bakiye (ağır zarar olmaması)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Yüksek zarar: ${pnl:.2f}")
        return False

    # Kontrol 3: Makul kaldıraç oranı
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Olağan dışı kaldıraç: 1:{summary.account_leverage}")

    # Kontrol 4: Desteklenen para birimi
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Desteklenmeyen para birimi: {summary.account_currency}")

    print(f"[OK] Hesap doğrulaması başarılı:")
    print(f"   Bakiye: ${summary.account_balance:.2f}")
    print(f"   Özkaynak: ${summary.account_equity:.2f}")
    print(f"   Kaldıraç: 1:{summary.account_leverage}")

    return True

# Kullanım:
if await validate_for_trading(account):
    # Alım satıma başlayın
    pass
else:
    print("Bu hesapta alım satım yapılamaz")
```

### 6) Oturum başlangıcını loga kaydetme

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Oturum başlangıcını tüm hesap bilgileriyle loga kaydeder"""
    summary = await account.account_summary()

    # Loglama ayarını yapın
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Mod adını alın
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Oturum bilgilerini loga yazın
    logging.info("=" * 60)
    logging.info("TRADING SESSION STARTED")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"Balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Kaldıraç: 1:{summary.account_leverage}")

    # Sunucu saati
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server Time: {server_time}")
    logging.info("=" * 60)

# Kullanım:
await log_session_start(account)
```

### 7) Hesap özkaynağını izleme

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitor account equity changes.

    Parametreler:
        account: MT5Account örneği
        interval: Update interval in seconds
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Değişimi hesaplayın
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f} | "
                      f"Change: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Hata: {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await monitor_equity(account, interval=10.0)  # 10 saniyede bir güncelle
```

### 8) Birden fazla hesabı karşılaştırma

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Get summaries for multiple accounts.

    Parametreler:
        accounts: MT5Account örneklerinin listesi

    Döndürür:
        AccountSummary nesnelerinin listesi
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Karşılaştırmayı yazdırın
    print("\nHesap karşılaştırması:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Kullanım:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Yaygın kullanım kalıpları

### Hesap başlatma kontrolü

```python
async def initialize_account(account: MT5Account):
    """Hesap bağlantısını başlatır ve doğrular"""
    # Bağlanın
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Bağlantıyı doğrulamak için özeti alın
    summary = await account.account_summary()

    print(f"[OK] Bağlanılan sunucu: account #{summary.account_login}")
    print(f"   Bakiye: ${summary.account_balance:.2f} {summary.account_currency}")

    # Daha sonra kullanmak üzere özeti döndürün
    return summary
```

### Risk değerlendirmesi

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Alım satım risk düzeyini değerlendirir"""
    summary = await account.account_summary()

    # Risk etkenlerini hesaplayın
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risk puanı
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Güncel zararları kontrol edin
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk değerlendirmesi: {risk}")
    print(f"  Kaldıraç: 1:{leverage}")
    print(f"  Bakiye: ${balance:.2f}")
    print(f"  Özkaynak: ${equity:.2f}")

    return risk
```

---

## 📚 Ayrıca bakınız

* [account_info_double](./account_info_double.md) - Belirli double türü hesap özelliklerini alır (margin, etc.)
* [account_info_integer](./account_info_integer.md) - Belirli integer türü hesap özelliklerini alır
* [account_info_string](./account_info_string.md) - Belirli string türü hesap özelliklerini alır
