---
hide:
  - navigation
  - toc
---

# PyMT5 SDK 文档

> ℹ️ **Account ID / Session ID**: 通过 `Connect` / `ConnectEx` 连接时，MetaRPC 会自动生成终端会话 GUID，并在 `terminalInstanceGuid` 中返回。连接前无需调用 `GetId` 或提供 `id` 头。后续调用（如订阅或下单请求）会自动使用此会话 ID。

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">完整的 Python SDK，通过 gRPC &amp; REST 实现 MetaTrader 5 交易自动化——从任意 Python 应用连接、流式接收实时报价并执行交易。</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API 层</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST 协议</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">云端终端</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">运行环境</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">开始</div>
      <div class="hx-gcTitle">快速开始</div>
      <p class="hx-gcDesc">10 分钟从零构建你的第一个项目。连接、读取余额、下单。</p>
      <div class="hx-gcCount">10 分钟 · 实操</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">学习</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">初来乍到？从安装、配置以及 SDK 结构概览开始。</p>
      <div class="hx-gcCount">安装 · 概览</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">架构</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">架构概览——底层、中层与 sugar 层如何协同。</p>
      <div class="hx-gcCount">结构 · 分层</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">生态</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">在多个账户间镜像策略——PyMT5 如何与 PyCopier 搭配（master → followers）。</p>
      <div class="hx-gcCount">复制器 · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">参考 · 底层</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">直接的 gRPC / protobuf 层。对每个请求与响应拥有最大控制权。</p>
      <div class="hx-gcCount">原始 gRPC · 完全控制</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">参考 · 中层</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">对 MT5Account 的简洁封装，提供原生 Python 类型和便捷方法。</p>
      <div class="hx-gcCount">减少 30–50% 代码</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">参考 · 高层</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">单行操作、基于风险的手数计算和智能默认值。</p>
      <div class="hx-gcCount">单行 · 按风险</div>
    </div>
  </a>

</div>

</div>
