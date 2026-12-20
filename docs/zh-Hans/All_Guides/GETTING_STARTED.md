# PyMT5 快速入门

> **快速配置与概览** — 几分钟内开始使用 PyMT5（适用于 MetaTrader 5 的 Python 工具）自动化交易。

---

## 🎯 PyMT5 是什么？

**PyMT5** 是面向生产环境、带类型安全保障的 Python 客户端库，可通过高性能 **gRPC** 与 **MetaTrader 5** 终端交互。它不需要复杂的 C++ DLL 封装，让你能够直接、可靠地以编程方式进行交易。

它由三个层次组成，可以按需组合使用：

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — 原始 gRPC 接口，直接处理 protobuf 请求和响应，控制粒度最细。
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — 使用类型化对象和直观参数的封装层。
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — 一行即可调用的便捷方法。

各层之间的关系请参阅[项目结构图](PROJECT_MAP.md)。

### 🌟 主要优势

- **高吞吐量：** 原生 gRPC streaming 可处理亚毫秒级行情 tick 和交易请求。
- **三层架构：** 低层 gRPC（`MT5Account`）、类型化封装方法（`MT5Service`）和高层便捷接口（`MT5Sugar`）。
- **连接可靠：** 支持自动重连、指数退避和透明的 channel 恢复。
- **接口覆盖全面：** 三层均覆盖完整的 MT5 终端 API，包括账户、市场数据、交易和实时 streaming。

---

## 📦 安装与下载

使用 PyMT5 有两种方式：直接使用我们准备好的项目，或者只下载 protobuf stubs 并自行构建客户端。

### 1 · 使用我们的项目（推荐）

我们构建的完整项目包含三个层次（`MT5Sugar` / `MT5Service` / `MT5Account`）、类型化封装以及生成的 stubs，所有部分都已接好。三层 SDK 随代码仓库一起提供；克隆仓库后，从 `package/` 安装底层客户端：

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # 安装 MetaRpcMT5（MT5Account + protobuf stubs）
python examples/read_account.py     # 首次运行只读取数据
```

安装后即可使用 `MetaRpcMT5` 包中的底层 `MT5Account`，以及 `src/pymt5/` 中的中层和高层接口 `MT5Service`、`MT5Sugar`，还可以运行 `examples/` 中的示例。

> 🎓 **刚开始使用？建议先克隆完整仓库（上面的 `git clone` 命令）。** 这是最简单的入门方式：三个层次（`MT5Account` → `MT5Service` → `MT5Sugar`）都在手边，并附有各层的可运行示例，方便你边运行边阅读。先用这种方式熟悉 SDK；掌握之后，再考虑从原始 protos 自行构建客户端（下方的方式 2）。

> 以下两种导入写法都可使用：`from MetaRpcMT5 import MT5Account` 和 `from pymt5 import MT5Account, MT5Service, MT5Sugar`。

### 2 · 只下载 protos，自行构建客户端（原始 gRPC）

**适合熟悉 SDK 后的进阶用法。** 不使用我们的封装层，直接通过生成的 stubs 与网关通信。stubs 位于 **`package/MetaRpcMT5/`** 目录中，包括 `mt5_term_api_*_pb2.py`、`*_pb2_grpc.py` 及辅助文件。

**只下载 `package/` 文件夹，无需下载整个仓库。** 例如：

```bash
# A）最快的方式 — 仅获取子目录，不包含 git 历史
npx degit MetaRPC/PyMT5/package package

# B）纯 Git 方式 — 使用 sparse-checkout 仅检出 package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

然后在旁边安装 gRPC 和 protobuf 运行时：

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

如需为其他语言或版本重新生成 stubs，可在 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** 中下载原始 **`.proto`** 文件，选择 *Download MT5 Protos*。

> ⚠️ **这些 stubs 不能单独使用 — 请下载整个 `package/MetaRpcMT5/` 文件夹，不要只取其中的个别文件。** 每个 `*_pb2.py` 都会导入同目录下的其他文件以及 `helpers/` 子文件夹。使用这种方式得到的是没有三层 SDK 的原始 gRPC 接口；相关说明请参阅 [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)。

---

## 🔑 API Key 与身份验证

连接 MetaRPC 生产环境端点（`mt5.mrpc.pro:443`）需要 API key：

1. **注册账号：** 在 [https://mrpc.pro/signup](https://mrpc.pro/signup) 免费创建账号。
2. **生成 API Key：** 登录 MetaRPC Portal 控制面板 [https://mrpc.pro/my](https://mrpc.pro/my)，进入 **API Keys**，生成并复制个人 API token。
3. **配置连接：** 在连接设置中传入 API key / token 和服务器地址（`mt5.mrpc.pro:443`）；也可以设置环境变量 `MRPC_API_KEY`，避免将 key 直接写入代码。

> 💡 **`TRIAL` / 无需 key。** 还没有账号？首次体验时，可以将字面值 `TRIAL` 作为 key。日常使用请注册账号并使用自己的 key，注册即可免费获取。

此外，你还需要一个 MT5 **demo** 账户（登录名 / 密码 / 服务器，例如 `MetaQuotes-Demo`）。创建方式请参阅 [MT5 新手指南](MT5_For_Beginners.md)：可以一键创建 $1 账户，也可以在 MT5 终端中免费创建。

### 🆔 Session ID 会自动生成

无需调用 `GetId`，也无需自行设置 `id` header。调用 `Connect` / `ConnectEx` 时，服务器会生成终端 session GUID（`terminalInstanceGuid`）；SDK 会自动将它与 `APIKey` 一起附加到后续的每个请求和 stream 中。

---

## 🔌 连接并读取账户信息

只需底层客户端即可建立连接并读取账户信息：

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"余额：{summary.account_balance}，净值：{summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 首笔交易（demo）

在 demo 账户上使用 **Sugar**，即可通过一行代码发起交易：

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # 小额 demo 持仓
print("已开仓 #", ticket)
await sugar.close_position(ticket)
```

如果 broker 拒绝交易，交易辅助方法会抛出异常；请用 `try/except` 处理。错误码说明请参阅[返回码与 error 模型](RETURN_CODES_REFERENCE.md)。

---

## 🪜 切换到更底层的接口

MT5Sugar 封装 MT5Service，MT5Service 再封装 MT5Account。高层接口不满足需求时，可以随时调用更底层的一层：

```python
service = sugar.service          # MT5Service — 类型化对象
account = service.get_account()  # MT5Account — 原始 protobuf

quote = await service.get_symbol_tick("EURUSD")   # 类型化 tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # 原始 protobuf *Data
```

---

## 🗺️ 文档阅读路线

建议按以下顺序阅读，以便充分了解 PyMT5：

1. **[你的第一个项目](Your_First_Project.md)** — 10 分钟内构建并运行一个可用项目。
2. **[项目结构图](PROJECT_MAP.md)** — 了解三个架构层次及其交互流程。
3. **[术语表](GLOSSARY.md)** — 掌握 MetaTrader 5 和算法交易中的常用术语。
4. **[MT5 新手指南](MT5_For_Beginners.md)** — 按步骤配置终端并创建 demo 账户。
5. **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — 订阅 tick、交易、DOM 和持仓更新。
6. **[返回码](RETURN_CODES_REFERENCE.md)** — broker 和网关返回码的完整参考。
7. **[SDK 生态](SDK_Ecosystem.md)** — 了解 PyMT5 如何与 **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）配合，在多个账户间同步交易。
