# 🗺️ PyMT5 项目结构图

> 用带注释的目录树和链接展示整个项目。**链接只指向各部分的概览页，不会直接指向单个方法页面** — 打开概览页即可继续查看具体方法。

---

## 🧱 三层架构

PyMT5 由三个相互独立的层次组成。你的代码可以从任意一层开始调用。

| 层次 | 源文件 | 用途 | 概览 |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | 在 MT5Service 之上提供便捷接口：基于风险的仓位计算、价格和交易量规范化、按点数偏移的辅助方法，以及批量平仓和取消订单。 | [MT5Sugar 概览](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | 类型化 facade：使用简洁的方法签名，直接返回可用的 Python 数据，无需处理原始 proto。大多数业务代码会使用这一层。 | [MT5Service 概览](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | 底层 gRPC：处理 proto 请求和响应、连接与 session、自动重连及 streaming。其他层都构建在它之上。 | [MT5Account 概览](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
你的代码  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 仓库目录结构

- **`PyMT5/`** — 仓库根目录（包含示例和 demo 项目；SDK 本身是可导入的 `pymt5` 包）
  - **`src/pymt5/`** — 通过 `import` 导入的包
    - `mt5_service.py` — **第 2 层**源文件 → [MT5Service 概览](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **第 3 层**源文件 → [MT5Sugar 概览](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — 底层 gRPC 层
    - `mt5_account.py` — **第 1 层**源文件 → [MT5Account 概览](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`、连接与 retry 辅助方法
    - `*_pb2.py` / `*_pb2_grpc.py` — 生成的 gRPC / protobuf stubs（原始协议约定）
  - **`examples/`** — 可运行的演示程序（编号菜单），通过 `main.py` 启动
    - `main.py` — 交互式菜单 / CLI 启动器 → [快速入门](GETTING_STARTED.md)
    - **`0_common/`** — 公用辅助代码（`demo_helpers.py`、`progress_bar.py`）、`settings.json`（你的 MT5 凭据）以及 protobuf inspector（16）→ [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account 概览](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service 概览](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar 概览](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies 概览](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — 本项目的文档网站（目录结构见下文）
  - **`tests/`** — 单元测试
  - `mkdocs.yml` — 文档网站配置 · `.github/workflows/` — CI

---

## 📚 文档目录结构

- **`docs/`**
  - [首页](../index.md) — 文档站点首页
  - **`All_Guides/`** — 使用指南（快速入门、你的第一个项目、术语表、Sync 与 Async、gRPC Streaming、ENUM、返回码等）；可在左侧导航或[文档网站](https://metarpc.github.io/PyMT5/)中浏览
  - **`MT5Account/`** — 底层 gRPC 文档 → [概览](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)（包含各个方法的页面）
  - **`MT5Service/`** — 类型化 facade 文档 → [概览](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)（包含各个方法的页面）
  - **`MT5Sugar/`** — 便捷 API 文档 → [概览](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)（包含各个方法的页面）
  - **`Strategies/`** — 五种 orchestrator → [概览](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)（包含各个策略的页面）
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — 图片等资源与主题文件

> `MT5Account/`、`MT5Service/`、`MT5Sugar/` 和 `Strategies/` 文件夹中存放各方法或各策略的详细页面。此结构图有意只链接到它们的**概览页**；每个概览页都是对应详细页面的索引。

---

## 🎯 应该使用哪一层？

- **大多数交易应用 → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)。** 基于风险的仓位计算和自动规范化可减少因报价偏差或交易量无效而被 broker 拒绝的情况。
- **自定义交易执行 → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)。** 如果仓位计算和规范化由你自行管理，可使用这一层的类型化调用。
- **协议级控制 → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)。** 直接处理原始 proto 结构和 streams。
