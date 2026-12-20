# Trailing Stop Orkestratörü

> Trailing stop-loss seviyelerini otomatik olarak yönetir ve gerektiğinde pozisyonları kapatır. Test pozisyonları açıp gerçek zamanlı izler; kârı korumak için stop-loss seviyesini fiyata yaklaştırırken ilerlemeyen veya zarara geçen pozisyonları kapatır.

!!! warning "Yalnızca demo amaçlıdır — gerçek kullanım için hazır değildir"
    Bu orkestratör, stratejinin temel fikrini ve kullanılan API çağrılarını gösterir. Canlı ortamda kullanmadan önce pozisyon büyüklüğü doğru belirlenmeli; slippage kontrolü, kayıt tutma, izleme ve kapsamlı testler eklenmelidir. Yalnızca **demo hesapta** çalıştırın.

→ Kaynak: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Ne yapar

Kârdaki pozisyonu izleyen koruyucu bir stop-loss uygular; fiyat tersine döndüğünde elde edilen kârın büyük bölümünü korumayı amaçlar. Ayrıca iki güvenlik çıkışı uygular: kesin bir zarar sınırı ve belirlenen süre içinde hedefe ulaşılamadığında devreye giren süre aşımı koruması.

Yalnızca **kendi açtığı pozisyonları** yönetir (ticket ile takip eder); hesaptaki diğer pozisyonlara dokunmaz.

## Nasıl çalışır

1. Otomatik olarak iki test pozisyonu açar (her biri `0.01` lot BUY + SELL).
2. `stream_position_profits()` ile bu pozisyonların canlı P&L değerlerini saniyede bir stream üzerinden alır.
3. **Otomatik kapatma kontrolleri** (her güncellemede):
   - zarar `max_loss_pips` değerini aşarsa → hemen kapatır;
   - kâr `max_wait_minutes` içinde `activation_profit_pips` seviyesine ulaşmazsa → kapatır.
4. **Trailing etkinleştirme** (kâr ≥ `activation_profit_pips`):
   - stop, fiyatın `trail_distance_pips` gerisinden takip etmeye başlar;
   - stop yalnızca avantajlı yönde hareket eder, hiçbir zaman gevşetilmez.
5. Her 30 saniyede bir geri sayım sayaçlarıyla ayrıntılı durum bilgisi gösterir.
6. `duration_minutes` boyunca çalışır ve ardından toplam P&L özetini gösterir.

## Parametreler

| Parametre | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Akış verileri, fiyat bilgileri ve `modify_order` için kullanılan tür güvenli facade. |
| `sugar` | `MT5Sugar` | — | Üst seviye yardımcı metotlar (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Trailing etkinleştiğinde fiyat ile stop arasındaki mesafe. |
| `activation_profit_pips` | `float` | `30.0` | Trailing etkinleşmeden önce ulaşılması gereken minimum kâr. |
| `update_interval_ms` | `int` | `1000` | Pozisyon akışının güncellenme aralığı (ms). |
| `symbols` | `list \| None` | `None` | Yalnızca belirtilen sembollerle sınırlar (`None` = tümü). |
| `dry_run` | `bool` | `False` | Emirleri değiştirmeden planlanan işlemleri kaydeder. |
| `max_wait_minutes` | `float` | `2.0` | Trailing bu süre içinde etkinleşmezse pozisyonu otomatik kapatır. |
| `max_loss_pips` | `float` | `50.0` | Zarar bu değeri aşınca pozisyonu otomatik kapatır. |
| `managed_tickets` | `list \| None` | `None` | Yalnızca belirtilen ticket’ları yönetir (`None` = tüm pozisyonlar). |

`await start(duration_minutes=3.0, cancellation_event=None)` döngüyü çalıştırır.

## Örnek senaryo

EURUSD’de 1.2000 seviyesinden BUY açın; trailing mesafesi 20 pip, etkinleşme eşiği 30 pip, maksimum zarar 50 pip ve maksimum bekleme süresi 2 dakika olsun.

- **Kârlı senaryo:** fiyat 1.2040’a (+40 pip) ulaşınca trailing etkinleşir ve SL 1.2020’ye ayarlanır. Fiyat 1.2060’a (+60 pip) çıkar, SL 1.2040’a taşınır. Fiyat 1.2038’e dönünce 1.2040’taki SL tetiklenir ve **+40 pip kâr korunur**.
- **Etkinleşme olmazsa:** fiyat 2 dakika boyunca ±10 pip aralığında dalgalanır ve +30 pip’e hiç ulaşmaz → pozisyon yaklaşık başa baş seviyesinde otomatik kapanır.
- **Büyük zarar:** fiyat 1.1950’ye (−50 pip) düşer → pozisyon zarar sınırında otomatik kapanır.

## Çalıştırma

```bash
cd examples
python main.py trailing      # alternatifler: trailingstop veya menü öğesi [11]
```

## Temel kullanım

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kullanılan API metotları

- **MT5Service:** `stream_position_profits()` (temel metot), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Notlar

- Stop’u **yalnızca** avantajlı yönde taşır; kârı korur ve riski hiçbir zaman artırmaz.
- Pip büyüklüğü sembole göre belirlenir: 3/5 haneli sembollerde 1 pip = 10 point.
- 1 saniyelik streaming gecikmeyi düşük tutar; `Ctrl+C`, cancellation event aracılığıyla düzgün kapanışı başlatır.
- `dry_run=True`, hesaba dokunmadan planlanan değiştirme/kapatma işlemlerini kaydeder; mantığın güvenli biçimde nasıl çalıştığını izlemek için kullanın.

## Ayrıca bakınız

- [Stratejiler — Ana Genel Bakış](../Strategies.Master.Overview.md)
- [Pozisyon ölçekleyici](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
