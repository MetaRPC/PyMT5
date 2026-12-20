# 10 Dakikada İlk Projeniz (Python)

> **Uygulamalı Hızlı Başlangıç** - Bağlanan, fiyat bilgisi alan, riske göre pozisyon büyüklüğünü hesaplayarak işlem yapan ve sonuçları raporlayan küçük ama eksiksiz bir PyMT5 script'i oluşturun.

---

## Adım 0: API key edinin

MetaRPC uç noktalarına (`mt5.mrpc.pro:443`) bağlanmak için API key edinin:

1. Ücretsiz kayıt olun: [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Kontrol panelinizden API token oluşturun: [https://mrpc.pro/my](https://mrpc.pro/my).
3. Token'ı elinizin altında bulundurun ve `MRPC_API_KEY` ortam değişkeni üzerinden iletin. İlk denemede key kullanmadan bağlanmak için doğrudan `TRIAL` değerini de kullanabilirsiniz.

Script'i çalıştırmadan önce shell'inizde bu ortam değişkenini ayarlayın:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Ayrıca bir MT5 **demo** hesabına (giriş numarası / parola / sunucu; ör. `MetaQuotes-Demo`) ihtiyacınız var. Hesap oluşturmak için [Yeni Başlayanlar için MT5](MT5_For_Beginners.md) kılavuzuna bakın.

---

## Adım 1: Projenizi kurun

Üç katmanlı SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) repository ile birlikte gelir. Repository'yi klonlayıp düşük seviyeli istemciyi kurun:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Repository'nin kök dizininde `main.py` oluşturun. Tüm çağrılar asenkron olduğundan script'in tamamı `asyncio.run(...)` içinde çalışır.

---

## Adım 2: Bağlanın

PyMT5, ihtiyacınıza göre birlikte kullanabileceğiniz **üç katmandan** oluşur: düşük seviyeli `MT5Account` (ham gRPC), orta seviyeli `MT5Service` (tür bilgisi taşıyan nesneler) ve yüksek seviyeli `MT5Sugar` (tek satırda kullanılabilen yardımcılar). Bu projede diğer iki katmanı saran, kullanımı kolay **Sugar** katmanını kullanacağız:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Düşük seviyeli istemciyi oluşturun (oturum ID'si otomatik oluşturulup eklenir).
    account = MT5Account(
        user=591129415,                  # MT5 giriş numaranız
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC ağ geçidinin adresi
    )

    # Her yardımcı metot için varsayılan bir sembol belirleyip Service ve Sugar katmanlarıyla sarın.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Aracı kurum/küme adıyla bağlanın (yukarıdaki kimlik bilgileri kullanılır).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("Bağlı mı?", sugar.is_connected())
```

> Gizli bilgileri doğrudan koda yazmak istemiyor musunuz? `user` / `password` değerlerini ortam değişkenlerinden okuyun, API key'inizi `MRPC_API_KEY` ile iletin. Hızlı ve API key olmadan test etmek için `TRIAL` değerini de kullanabilirsiniz. [Başlangıç → API key](GETTING_STARTED.md) bölümüne bakın.

---

## Adım 3: Piyasa bilgilerini alın

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()`, `.time`, `.bid`, `.ask` (fiyat birimi cinsinden ask − bid farkı) ve `.spread` alanlarını içeren bir `PriceInfo` döndürür.

---

## Adım 4: Riske göre hacim belirleyerek işlem yapın

Pozisyon büyüklüğünü SDK'nın hesaplamasını sağlayın: 20 pip stop ve 40 pip hedef kullanarak bakiyenin %1'ini riske edin:

```python
    # İşlem hacmini hesaplayın: 20 pip stop ile bakiyenin %1'ini riske edin.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Aracı kuruma göndermeden önce ön kontrol yapın.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"İşlem yapılamıyor: {reason}")

    # SL/TP değerlerini pip cinsinden belirterek piyasa BUY emri gönderin.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"Açılan ticket #{ticket}, hacim: {lots} lot")
```

`can_open_position()` `(can_open, reason)` tuple'ı döndürür; `buy_market_with_pips()` ise **pozisyon ticket'ı** döndürür.

---

## Adım 5: Pozisyonları yönetin ve raporlayın

```python
    print("Açık pozisyonlar:", await sugar.count_open_positions())
    print("Gerçekleşmemiş P/L:", await sugar.get_total_profit())

    # Demo denemesini bitirmek için açtığımız tüm pozisyonları kapatın.
    await sugar.close_all_positions()

    # Pozisyon geçmişinden günlük özeti alın.
    stats = await sugar.get_daily_stats()
    print(f"Bugün: {stats.deals_count} işlem, net kâr: {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` kaç pozisyon kapattığını döndürür; `get_daily_stats()` ise `.swap`, `.deals_count`, `.profit`, `.volume` ve `.commission` alanlarına sahip bir `DailyStats` döndürür.

---

## Adım 6: Projeyi çalıştırın

```bash
python main.py
```

Bağlantı durumunu, canlı fiyatı, açılan ticket'ı ve günlük özeti görmeniz gerekir. Örnek çıktı:

```
Bağlı mı? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
Açılan #123456789, hacim: 0.5 lot
Açık pozisyonlar: 1
Gerçekleşmemiş P/L: -0.17
Bugün: 1 işlem, net kâr: -0.02
```

---

## 🚀 Bundan sonra ne yapabilirsiniz?

Tebrikler! Bağlanma → fiyat alma → işlem yapma → raporlama adımlarını tamamladınız. Bundan sonra şunları deneyebilirsiniz:

- Canlı fiyat stream'i alın → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strateji döngüleri → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**.
- Tüm yardımcı metotlar → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metot + 7 özellik).
- Terminal API'sinin tamamı → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metot).
