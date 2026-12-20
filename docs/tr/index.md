---
hide:
  - navigation
  - toc
---

# PyMT5 SDK Dokümantasyonu

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` ile bağlanırken MetaRPC otomatik olarak bir terminal oturumu GUID'si oluşturur ve bunu `terminalInstanceGuid` içinde döndürür. Bağlanmadan önce `GetId` çağırmanıza veya `id` başlığı sağlamanıza gerek yoktur. Sonraki çağrılar (abonelikler veya order request’leri gibi) bu oturum kimliğini otomatik olarak kullanır.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST üzerinden MetaTrader 5 işlem otomasyonu için eksiksiz Python SDK — bağlanın, canlı tick akışı alın ve herhangi bir Python uygulamasından işlem gerçekleştirin.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API katmanları</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST protokolü</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">bulut terminali</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">çalışma ortamı</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Başlayın</div>
      <div class="hx-gcTitle">Hızlı başlangıç</div>
      <p class="hx-gcDesc">İlk projenizi sıfırdan 10 dakikada oluşturun. Bağlanın, bakiyenizi okuyun ve işlem açın.</p>
      <div class="hx-gcCount">10 dk · uygulamalı</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Öğrenin</div>
      <div class="hx-gcTitle">İlk adımlar</div>
      <p class="hx-gcDesc">İlk kez mi buradasınız? Kurulum, yapılandırma ve SDK’nın yapısına genel bakışla başlayın.</p>
      <div class="hx-gcCount">kurulum · genel bakış</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Mimari</div>
      <div class="hx-gcTitle">Proje haritası</div>
      <p class="hx-gcDesc">Mimari genel bakış — düşük seviyeli, orta seviyeli ve MT5Sugar katmanları nasıl bir araya gelir.</p>
      <div class="hx-gcCount">yapı · katmanlar</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosistem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Bir stratejiyi hesaplar arasında yansıtın — PyMT5’in PyCopier ile nasıl birlikte çalıştığını gösterir (ana hesap → takipçi hesaplar).</p>
      <div class="hx-gcCount">kopyalayıcı · ana hesap → takipçiler</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referans · Düşük seviye</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Doğrudan gRPC / protobuf katmanı. Her request ve response üzerinde en üst düzey kontrol.</p>
      <div class="hx-gcCount">ham gRPC · tam kontrol</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referans · Orta seviye</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account üzerinde yerel Python türleri ve kullanışlı metotlar sunan sade bir wrapper.</p>
      <div class="hx-gcCount">%30–50 daha az kod</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referans · Yüksek seviye</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Tek satırlık işlemler, riske dayalı boyutlandırma ve akıllı varsayılanlar.</p>
      <div class="hx-gcCount">tek satır · riske göre</div>
    </div>
  </a>

</div>

</div>
