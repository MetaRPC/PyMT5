# MT5Account - Hesap bilgileri - Genel bakış

> Hesap bakiyesi, özkaynak, teminat, kaldıraç, para birimi ve diğer hesap özellikleri. Hesap verilerine erişmek için uygun API’yi bu sayfadan seçin.

## 📁 Bu bölümde neler var

* **[account_summary](./account_summary.md)** - **tüm hesap bilgilerini** tek seferde (bakiye, özkaynak, kaldıraç, kredi, sunucu saati vb.). **ÖNERİLEN**
* **[account_info_double](./account_info_double.md)** - hesaptan **tek bir double değeri** (bakiye, özkaynak, teminat, kâr, kredi, teminat seviyesi vb.).
* **[account_info_integer](./account_info_integer.md)** - hesaptan **tek bir integer değeri** (giriş numarası, kaldıraç, işlem modu, emir sınırı, alım satım izni vb.).
* **[account_info_string](./account_info_string.md)** - hesaptan **tek bir string değeri** (ad, sunucu, para birimi, şirket).

---

## 📚 Adım adım kılavuzlar

Kodun satır satır açıklandığı ayrıntılı kılavuzlar için aşağıya bakın:

* **[account_summary - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Nasıl çalışır](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Kısaca

* **account_summary** - bakiye, özkaynak, kaldıraç ve para birimi gibi bilgilerin tümünü tek çağrıda veren **kapsamlı hesap özeti**.
* **account_info_double** - yalnızca bakiye veya teminat gerektiğinde **tek bir sayısal özelliği** alır.
* **account_info_integer** - giriş numarası veya kaldıraç gibi **tek bir integer türü özelliği** alır.
* **account_info_string** - hesap adı veya para birimi gibi **tek bir metin özelliğini** alır.

> Genel kural: **hesabın tamamına ait anlık görüntü** için `account_summary()`; **tek bir değere** ihtiyacınız varsa `account_info_*` (double/integer/string) kullanın.

---

## Hızlı seçim

| İhtiyacınız olan                                  | Kullanılacak metot        | Dönen değer                | Temel girdiler                      |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Hesabın tüm değerlerini içeren özet                    | `account_summary`         | AccountSummaryData         | *(yok)*                            |
| Tek bir sayısal değer (bakiye, özkaynak, teminat vb.) | `account_info_double`     | Tek bir `float`             | Özellik enum’u (BALANCE, EQUITY vb.) |
| Tek bir integer değer (giriş numarası, kaldıraç vb.)  | `account_info_integer`    | Tek bir `int`               | Özellik enum’u (LOGIN, LEVERAGE vb.) |
| Tek bir metin değeri (ad, para birimi, sunucu vb.)    | `account_info_string`     | Tek bir `str`               | Özellik enum’u (NAME, CURRENCY vb.) |

---

## ℹ️ İlgili bilgiler ve dikkat edilmesi gerekenler

* **Teminat seviyesi** - yüzde değerini almak için `account_info_double(ACCOUNT_MARGIN_LEVEL)` kullanın.
* **Serbest teminat** - kullanılabilir teminatı almak için `account_info_double(ACCOUNT_MARGIN_FREE)` kullanın.
* **account_summary** temel bilgileri (bakiye, özkaynak, kaldıraç) içerir; teminat bilgileri için `account_info_double` kullanın.
* Yalnızca tek bir özelliğe ihtiyacınız varsa **account_info_*** metotları daha hafiftir.
* **Para birimi**, kâr hesaplamalarını etkiler; hesap para birimini mutlaka kontrol edin.
* **Kaldıraç**, teminat gereksinimini belirler; kaldıraç arttıkça gereken teminat azalır.
* **Deadline/timeout** - Async çağrılarda uygun bir deadline belirlemeyi unutmayın.

---

## 🟢 Kısa örnekler

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Hesap özetinin tamamını alın
summary = await account.account_summary()

print(f"Bakiye: ${summary.account_balance:.2f}, "
      f"Özkaynak: ${summary.account_equity:.2f}, "
      f"Kaldıraç: 1:{summary.account_leverage}")
```

```python
# Tek bir özelliği alın: hesap bakiyesi
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Bakiye: ${balance:.2f}")
```

```python
# Hesap kaldıraç oranını alın
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Kaldıraç: 1:{leverage}")
```

```python
# Hesap para birimini alın
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Para birimi: {currency}")
```

```python
# Hesap sağlığını kontrol edin
summary = await account.account_summary()

# Teminat seviyesini alın (account_summary teminatı içermez; bunun için ayrı bir çağrı gerekir)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Teminat seviyesi kritik düzeyde!")
elif margin_level < 200:
    print("[WARNING] Teminat seviyesi düşük")
else:
    print("[OK] Teminat seviyesi uygun")
```

```python
# Alım satım öncesinde hesabı doğrulayın
summary = await account.account_summary()

# Alım satıma izin verilip verilmediğini kontrol edin
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading is disabled on this account")

# Asgari bakiyeyi kontrol edin
if summary.account_balance < 100:
    raise ValueError(f"Balance too low: ${summary.account_balance:.2f}")

print(f"[OK] Hesap alım satıma hazır")
print(f"   Bakiye: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Kaldıraç: 1:{summary.account_leverage}")
```

```python
# Hesap özkaynağını gerçek zamanlı izleyin
async def monitor_equity(interval: float = 5.0):
    """Özkaynağı N saniyede bir izler"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Özkaynak: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)  # Özkaynağı 5 saniyede bir izle
```

```python
# Loglama için tüm hesap bilgilerini alın
async def log_account_details():
    """Hesap bilgilerini kapsamlı biçimde loga kaydeder"""
    summary = await account.account_summary()

    # Ek teminat bilgilerini alın
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"HESAP AYRINTILARI")
    print(f"{'='*60}")
    print(f"Giriş:          #{summary.account_login}")
    print(f"Ad:           {summary.account_user_name}")
    print(f"Aracı kurum:         {summary.account_company_name}")
    print(f"Mod:           {mode}")
    print(f"Para birimi:       {summary.account_currency}")
    print(f"Kaldıraç:       1:{summary.account_leverage}")
    print(f"")
    print(f"Bakiye:        ${summary.account_balance:,.2f}")
    print(f"Özkaynak:         ${summary.account_equity:,.2f}")
    print(f"Kredi:         ${summary.account_credit:,.2f}")
    print(f"Serbest teminat:    ${free_margin:,.2f}")
    print(f"Teminat seviyesi:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()  # Hesap ayrıntılarını loga kaydet
```

---

## 📚 Ayrıca bakınız

* **Symbol bilgileri:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - symbol/piyasa verilerini alma
* **Pozisyonlar ve emirler:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - pozisyonları ve emirleri yönetme
* **Alım satım:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - emir gönderme ve işlemleri yönetme
