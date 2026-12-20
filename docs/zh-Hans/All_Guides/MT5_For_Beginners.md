# MT5 新手指南：交易入门

欢迎！本指南面向从未使用过 MetaTrader 5 或接触过交易的新手，带你了解开始使用所需的内容。

---

## 什么是 MetaTrader 5（MT5）？

**MetaTrader 5** 是全球数百万交易者使用的强大交易平台。你可以通过它：

- 交易外汇、股票、商品和加密货币
- 使用图表和指标分析市场
- 执行自动化交易策略
- 实时监控持仓

可以把 MT5 想象成进入金融市场的“驾驶舱”。PyMT5 让你能够通过 Python 以编程方式操作这个驾驶舱。

---

## Demo 账户与真实账户：先安全练习

### 为什么先使用 demo 账户？

**Demo 账户**是使用虚拟资金、没有真实资金风险的练习账户。我们**强烈建议**先从 demo 开始，原因包括：

- ✅ **没有资金风险** — 使用虚拟资金练习（通常为 $10,000–$100,000）
- ✅ **真实市场环境** — 使用实时价格并反映市场行为
- ✅ **熟悉平台** — 先了解 MT5 的用法，再考虑承担真实资金风险
- ✅ **测试代码** — 非常适合开发和测试 PyMT5 应用

### 真实账户

**真实账户**使用你的实际资金。只有在以下条件都满足时，才考虑转向真实交易：

- 已了解 MT5 的工作方式
- 已在 demo 账户上充分测试策略
- 已了解其中的风险

---

## 快速开始：创建 demo 账户

有两种方式可以获得 MT5 demo 账户：通过 MetaRPC Explorer 即时创建，费用为 $1；或者在 MT5 终端中免费创建（下面会逐步介绍）。

### ⚡ 最快方式 — 在 mrpc.pro 一键创建（$1）

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** 是在线 API playground，可立即创建 demo 账户，无需安装终端：

1. 打开 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**（请先登录）。页面顶部会显示你的 **API key**（*Active* · **Copy key**）。
2. Demo 服务器固定为 `MetaQuotes-Demo`。点击 **Open demo account ($1)**。这笔 **$1 会从你的 MetaRPC 余额中扣除**（即保存 API key 的账户余额），**不会**支付给 broker。
3. Demo 账户会立即创建，并提供可用的**登录名 / 密码 / 服务器**；你甚至可以直接在该页面调用 API（key 会自动附加）。

复制 demo 账户的**登录名 / 密码 / 服务器**，然后直接阅读[快速入门](GETTING_STARTED.md)，了解如何从 Python 连接。

### 🖥️ 免费方式 — 在 MT5 终端中创建 demo 账户

这种方式无需付费：直接通过 MT5 终端应用创建 MetaQuotes demo 账户。本节将逐步说明操作过程。

### 步骤 1️⃣：下载并安装 MT5 终端

1. 访问 MetaTrader 官方网站：[https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)
2. 下载适用于你的操作系统（Windows / Mac / Linux）的版本。
3. 安装应用程序。

---

### 步骤 2️⃣：启动 MT5 并找到 Navigator 面板

打开 MetaTrader 5 应用后，通常会弹出窗口，提示你：

- 注册 MQL 社区账号
- 开立新账户或登录现有账户

如果没有自动弹出此窗口，请找到 **Navigator** 面板。

![Navigator 面板位置](../Guide_Images/1.%20NAV.png)

**如何找到 Navigator 面板：**

**Navigator** 面板通常位于屏幕**左侧**，在 **Market Watch** 面板下方。

**Navigator 面板**中有几个部分：

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- 其他项目

---

### 步骤 3️⃣：开立新的 demo 账户

1. 在 **Navigator** 面板中找到 **Accounts** 部分。
2. 在 **Accounts** 上点击鼠标右键。
3. 在上下文菜单中选择 **Open an account**。

随后会打开 broker 服务器搜索面板。

---

### 步骤 4️⃣：选择 MetaQuotes Demo 服务器

在 broker 搜索窗口中，你会看到可用的 MT5 服务器列表。

**第一次创建 demo 账户时，建议选择最简单的选项：**

- 在列表中查找 **MetaQuotes-Demo** 或 **MetaQuotes Ltd**。
- 这是 MetaTrader 开发者提供的标准 demo 服务器。
- 如果列表中暂时没有显示，请使用顶部的搜索框查找。

**选择 MetaQuotes 服务器**，然后点击 **Next**。

![选择 MetaQuotes 服务器](../Guide_Images/2.%20META.png)

---

### 步骤 5️⃣：选择账户类型

下一页会显示以下选项：

- **Open a new demo account**（顶部选项）
- 登录已有账户（demo 或真实账户）

**选择“Open a new demo account”**，然后点击 **Next**。

![开立新的 demo 账户](../Guide_Images/3.%20OPEN.png)

---

### 步骤 6️⃣：填写个人信息

接下来会出现信息表单：

- **Name：** 名
- **Last Name：** 姓
- **Email：** 电子邮箱
- **Phone：** 电话（可选，创建 demo 账户时可以跳过）
- **Account Type：** 选择你需要的账户设置
- **Deposit：** 虚拟入金金额（例如 $10,000）
- **Leverage：** 建议从 1:100 开始
- **Currency：** USD、EUR 等

勾选同意条款和条件，然后点击 **Next**。

![个人信息表单](../Guide_Images/4.%20creator.png)

---

### 步骤 7️⃣：保存账户凭据

MT5 会创建 demo 账户并显示账户凭据：

**页面显示的重要凭据：**

- **Login：** 账户号码（例如 591129415）
- **Password：** 用于交易的主密码
- **Investor Password：** 只读密码（用于查看和监控）
- **Server：** 服务器名称（例如 `MetaQuotes-Demo`）

**⚠️ 非常重要：** **立即保存这些凭据！** 后续需要用它们来：

- 重新登录 MT5
- 在 `examples/0_common/settings.json` 中配置 PyMT5

点击 **Finish** 完成账户创建。

![账户凭据](../Guide_Images/5.%20OKK.png)

---

### 步骤 8️⃣：使用账户凭据配置 PyMT5

现在你已经有了 MT5 demo 账户，需要配置 PyMT5 以连接该账户。

1. 打开 PyMT5 项目。
2. 找到 **`examples/0_common/settings.json`**。
3. 填入刚才保存的账户凭据：

```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**注意事项：**

- **user：** 替换为你的登录号码。
- **password：** 替换为你的密码。
- **mt_cluster：** 填写 MT5 中显示的服务器名称，必须完全一致（例如 `MetaQuotes-Demo`）。
- **host、port、grpc_server：** 由 MetaRPC 团队提供，请保持原样。
- **api_key：** 你的 MetaRPC key。首次体验可以使用 `"TRIAL"`，也可以改为设置环境变量 `MRPC_API_KEY`。

---

### 步骤 9️⃣：确认 MT5 已连接

返回 MT5 终端：

1. MT5 应该会自动登录到刚创建的 demo 账户。
2. 查看终端窗口的**右下角**，确认可以看到：
   - **绿色连接指示灯**（表示已连接到服务器）
   - **账户余额**（例如 $10,000）

**现在可以开始测试了！**

---

### 步骤 🔟：开始测试 PyMT5

创建好 MT5 demo 账户并配置 `settings.json` 后，就可以运行示例：

```bash
# 切换到 examples 文件夹
cd examples

# 运行第一个示例
python main.py 1

# 或打开交互式菜单
python main.py
```

执行交易操作后，demo 账户余额会相应增加或减少。**可以放心尝试** — 使用的是虚拟资金，不会产生真实资金损失！

PyMT5 执行的所有交易都会实时显示在 MT5 终端中。

---

## 💡 交易基础概念

开始自动化交易前，先了解以下几个概念，后续文档会更容易读懂。

### 与资金有关的术语

| 术语 | 简要说明 |
| ---- | ----------- |
| **Balance** | 已结算的资金，不计入当前未平仓交易的盈亏。 |
| **Equity** | Balance **加上**当前未平仓交易的盈亏。 |
| **Margin** | 持仓期间被“占用”的资金。 |
| **Free margin** | 可用于开立新交易的剩余资金。 |

开仓后，Equity 会随着每个 tick 变化；平仓后，结果会计入 Balance。在 PyMT5 中，可通过 `sugar.get_balance()`、`sugar.get_equity()`、`sugar.get_margin()` 和 `sugar.get_free_margin()` 获取这些数据。

### 买入与卖出

* **Buy**（做多）— 价格**上涨**时获利。
* **Sell**（做空）— 价格**下跌**时获利。

交易量以 **lot** 表示。`0.01` 是 micro lot，通常是最小交易量，非常适合练习。

有两种下单方式：

* **Market order** — 按当前价格**立即**成交（`sugar.buy_market` / `sugar.sell_market`）。
* **Pending order** — 等待价格达到指定条件。**LIMIT** 等待更有利的价格；**STOP** 等待价格突破某个水平（`sugar.buy_limit` / `sugar.sell_stop` 等）。

### 保护交易

* **Stop-Loss（SL）** — 价格向不利方向变动达到设定幅度时自动平仓，用于限制亏损。
* **Take-Profit（TP）** — 达到目标后自动平仓。

你可以直接设置价格，也可以让 SDK 根据 **pip** 距离计算：

```python
# 止损 20 pip、止盈 40 pip，并自动计算仓位（风险为余额的 1%）
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### 订单、持仓与成交

初学者容易混淆这几个概念，请记住：

* **订单（order）**是下达的*指令*。
* **持仓（position）**是订单成交后形成的*未平仓交易*。
* **成交（deal）**是构成持仓的每一次*执行 / 成交记录*。

在 MT5 中，这三者是**不同的对象**（MT4 的处理方式不同）。市价 BUY 成交后会产生一个**持仓**，由 **ticket** 标识：`buy_market()` 返回该编号，`close_position(ticket)` 则用它来平仓。

---

## 🧩 了解 MT5 密码类型

MT5 提供**两种密码**，以满足安全和灵活性需求：

### 主密码（Master Password）

- 对交易账户拥有**完整访问权限**
- 可以开仓 / 平仓、存入 / 提取资金以及修改设置
- **这是你注册账户时创建的密码**
- 用于：
  - 交易（包括 PyMT5 应用）
  - 修改账户设置
  - 提取资金（真实账户）

### 投资者密码（Investor Password，只读密码）

- 对账户拥有**只读权限**
- 可以查看交易、余额和历史，**但不能交易**
- 适合用于：
  - 与他人（投资者、朋友）分享交易表现
  - 在不承担交易风险的情况下监控账户
  - 审计和分析工具

**如何获取投资者密码：**

1. 在 MT5 中打开 **Tools → Options**。
2. 选择 **Server** 选项卡。
3. 点击 **Investor Password** 旁边的 **Change**。
4. 设置新的投资者密码。

---

## 选择 broker（可选）

你可以使用 MetaQuotes demo 服务器练习，也可以选择特定 broker，以便：

- 以后进行真实交易
- 获得更符合需要的 demo 条件（Spread、交易品种）
- 使用特定地区的服务

### 常见的 MT5 broker：

**注意：** 这不是金融建议。选择 broker 前，请务必自行调查。

- **IC Markets** — 外汇交易中较受欢迎，Spread 较低
- **Pepperstone** — 监管完善，对新手较友好
- **OANDA** — 声誉良好，接受美国客户
- **XM** — 开户流程简单，账户类型较多
- **RoboForex** — 适合自动化交易
- **FxPro** — demo 交易条件不错（PyMT5 示例中使用）

### 选择时应关注：

- ✅ **监管情况** — 确认是否受 FCA、ASIC、CySEC 等机构监管。
- ✅ **支持 MT5** — 确认提供 MT5，而不只是 MT4。
- ✅ **Demo 账户** — 确认是否提供免费的 demo 账户且没有到期限制（不过 demo 账户通常在 30 天后会变为非活动状态）。
- ✅ **Spread 合理** — Spread 越低，交易成本越低。
- ✅ **客户支持** — 能否用你的语言及时获得支持。

---

## 接下来做什么？

现在你已经有了 demo 账户，也了解了基础知识，可以继续：

### 1. 配置 PyMT5

按照快速入门指南，将 PyMT5 连接到 MT5 账户：

👉 **[PyMT5 快速入门](GETTING_STARTED.md)**

### 2. 了解 API 架构

PyMT5 从底层到高层分为**三个层次**。你可以根据需要选择从哪一层开始：

#### 第 1 层：MT5Account（底层 gRPC 基础层）
👉 **[MT5Account 概览](../MT5Account/MT5Account.Master.Overview.md)**

- 直接通过 gRPC 调用 MT5 终端
- **整个 SDK 的基础层** — 其他层都在内部使用它
- 控制能力和灵活性最高
- 适合需要精细控制的进阶用户

#### 第 2 层：MT5Service（便捷封装）
👉 **[MT5Service 概览](../MT5Service/MT5Service.Overview.md)**

- 对 MT5Account 的 gRPC 调用进行封装
- 简化 error-handling 和响应解析
- 比直接处理原始 gRPC 更容易使用
- 适合大多数常见交易场景

#### 第 3 层：MT5Sugar（高层辅助接口）
👉 **[MT5Sugar API 概览](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- 提供语法糖和便捷方法
- 支持链式操作和合理的默认值
- 使用最直观，对新手最友好
- 适合快速验证想法和简单策略

---

## 重要提醒

### 🛡️ 安全

- **不要把主密码告诉任何人。**
- 监控 / 分析工具请使用投资者密码。
- 妥善保管账户凭据（建议使用密码管理器）。

### 📊 风险管理

- Demo 账户**没有真实资金风险**，但练习时也要养成良好习惯：
  - 始终设置 Stop Loss。
  - 单笔交易风险不要超过 1–2%。
  - 弄清楚仓位大小的计算方式。

### 🧪 测试

- 所有 PyMT5 代码都应**先在 demo 账户上测试**。
- 用数周 / 数月验证策略，而不是只看几天。
- Demo 模拟交易的结果不代表真实交易表现。

### 📚 学习

- 交易需要长期学习和实践。
- 先专注于学习，不要把赚钱作为首要目标。
- 可以参考课程、书籍和社区资料。

---

## 常用 Python 命令

### 安装

```bash
# 安装带有全部依赖项的 PyMT5 包
pip install MetaRpcMT5
```

### 运行示例

```bash
# 先进入 examples 文件夹
cd examples

# 方式 1：按编号运行指定示例
python main.py 1

# 方式 2：打开交互式菜单
python main.py

# 方式 3：直接运行示例文件
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### 检查运行环境

```bash
# 查看 Python 版本（需要 3.8+）
python --version
```

---

**准备好开始编写代码了吗？** 前往[快速入门](GETTING_STARTED.md)，将 PyMT5 连接到你的 MT5 账户！

**祝你交易顺利！🚀**
