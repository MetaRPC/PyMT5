# Risk Manager Orkestratörü

> Hesap durumunu gerçek zamanlı izleyen bir koruma mekanizmasıdır. Maksimum düşüş (drawdown), günlük zarar, teminat seviyesi veya pozisyon sayısı sınırlarından biri aşılır aşılmaz **tüm pozisyonları kapatır**.

!!! warning "Yalnızca demo amaçlıdır — gerçek kullanım için hazır değildir"
    Bu orkestratör, stratejinin temel fikrini ve kullanılan API çağrılarını gösterir. Canlı ortamda kullanmadan önce kapsamlı risk yönetimi, error-handling, kayıt tutma, izleme ve testler eklenmelidir. Yalnızca **demo hesapta** çalıştırın.

→ Kaynak: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Ne yapar

Başlangıç bakiyesini kaydeder ve ardından **tüm** açık pozisyonları gerçek zamanlı izler. Tanımlanan eşiklerden biri aşılırsa kontrolsüz düşüşe, teminat tamamlama çağrısına ve aşırı kaldıraç kullanımına karşı hesabı korumak için tüm pozisyonları hemen kapatır. Diğer orkestratörlerden farklı olarak tek bir stratejiyi değil, hesabın tamamını izler.

## Nasıl çalışır

1. Demo için iki test pozisyonu açar (BUY + SELL, `0.01` lot).
2. Başlangıç hesap bakiyesini kaydeder.
3. `stream_position_profits()` ile tüm pozisyonların P&L değerlerini stream üzerinden izler.
4. Yaklaşık her 10 saniyede mevcut düşüş oranını, günlük P&L yüzdesini, teminat seviyesini, açık pozisyon sayısını ve toplam P&L değerini gösterir.
5. **Otomatik koruma** — aşağıdaki limitlerden biri aşılırsa tüm pozisyonları kapatır:
   - düşüş oranı > `max_drawdown_percent`;
   - günlük zarar > `max_daily_loss_percent`;
   - teminat seviyesi < `min_margin_level`;
   - açık pozisyon sayısı > `max_positions`.
6. Her ihlali ve kapatma işlemini kaydeder, ardından nihai risk raporunu gösterir. Çıkışta test pozisyonları temizlenir.

## Parametreler

Constructor, `service` ve isteğe bağlı bir `RiskLimits` nesnesi alır:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` alanları:

| Alan | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Özkaynak başlangıç bakiyesine göre bu oranda düşerse tüm pozisyonları kapatır. |
| `max_daily_loss_percent` | `float` | `5.0` | Günlük zarar bu oranı aşarsa tüm pozisyonları kapatır. |
| `min_margin_level` | `float` | `150.0` | Teminat seviyesi bu oranın (%) altına düşerse tüm pozisyonları kapatır. |
| `max_positions` | `int` | `10` | Açık pozisyon sayısı bu değeri aşarsa tüm pozisyonları kapatır. |
| `max_risk_per_trade_percent` | `float` | `2.0` | İleride her işlem için risk miktarını belirlemek üzere ayrılmıştır. |

`await start(duration_minutes=3.0)` izlemeyi başlatır. Menü seçeneği, modüldeki `run_risk_manager_example()` wrapper'ını çağırır.

## Örnek senaryolar

- **Drawdown:** başlangıç bakiyesi $10,000, sınır %10. Özkaynak $8,900’e (−%11) düşer → üç pozisyonun tamamı kapatılır.
- **Günlük zarar:** sınır %5 ($500). Günlük zarar −$550’a (−%5.5) ulaşır → tüm pozisyonlar kapatılır.
- **Teminat tamamlama çağrısını önleme:** teminat seviyesi %140 ile %150 eşiğinin altındadır → serbest teminatı artırmak için pozisyonlar kapatılır.
- **Pozisyon sınırı:** 12 açık pozisyon > 10 → hepsi kapatılır.

## Çalıştırma

```bash
cd examples
python main.py risk          # alternatifler: riskmanager veya menü öğesi [14]
```

## Temel kullanım

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits, orkestratör modülünde tanımlıdır (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # daha geniş sınır
        max_daily_loss_percent=3.0,  # daha sıkı günlük sınır
        min_margin_level=200.0,      # daha yüksek teminat payı
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kullanılan API metotları

- **MT5Service:** `stream_position_profits()` (temel metot), `get_opened_orders()`, `get_account_summary()`, `close_order()` (limit aşımında `OrderCloseRequest` ile toplu kapatma).
- **MT5Sugar:** `buy_market()` / `sell_market()` — yalnızca test pozisyonlarını açan demo yardımcı fonksiyonu tarafından kullanılır (orkestratörün kendisi yalnızca `service` alır).

## Notlar

- Bu koruma hesap genelinde çalışır: yalnızca kendi açtıklarını değil, **tüm** açık pozisyonları yönetir (demo sonunda kendi test işlemlerini temizlemesi hariç).
- Eşikler her stream güncellemesinde kontrol edilir; ihlal durumunda pozisyonlar neredeyse anında kapatılır.
- Ek bir güvenlik katmanı oluşturmak için kendi çalıştırma kodunuzda başka orkestratörlerle birlikte kullanın.

## Ayrıca bakınız

- [Stratejiler — Ana Genel Bakış](../Strategies.Master.Overview.md)
- [İz süren Stop Loss](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
