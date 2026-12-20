## symbol_params_many — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_params_many()` 通过分页加载获取**所有品种的参数**。

`symbol_params_many()` 用于一次批量获取多个品种的信息。由于品种数量可能很多，API 使用**分页**方式返回数据。

---

## 方法签名

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* 通过 `SymbolParamsManyRequest` 对象传递 request 参数
* 在 request 中指定分页设置
* 每次调用返回一页数据

---

## 🧩 代码示例 — 遍历所有分页

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"第 {page_number} 页：已获取 {len(data.symbol_infos)} 个品种")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"共获取 {len(all_symbols)} 个品种")
    return all_symbols
```

本示例在循环中调用 `symbol_params_many()`，依次获取所有分页。

---

## 🟢 详细说明

---

### 1️⃣ 初始化分页参数

```python
page_number = 0
items_per_page = 100
```

* `page_number` 指定页码（从 `0` 开始编号）
* `items_per_page` 指定每页最多返回的品种数

用户可根据速度与数据量之间的平衡来选择每页大小。

---

### 2️⃣ 构造 request

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

循环的每一步都会：

* 创建一个新的 request 对象
* 在对象中设置当前页的参数

此方法不会保存分页状态；所有分页管理逻辑都由用户代码负责。

---

### 3️⃣ 获取一页数据

```python
data = await account.symbol_params_many(request)
```

在此步骤中：

* 执行一次异步调用
* 服务器返回一页品种数据
* response 包含：

  * 当前页的品种参数列表
  * 品种总数（`symbols_total`）

---

### 4️⃣ 汇总结果

```python
all_symbols.extend(data.symbol_infos)
```

将获取到的数据添加到总列表中。

API 不会自动合并分页结果；需要由用户代码手动完成。

---

### 5️⃣ 循环退出条件

```python
if len(all_symbols) >= data.symbols_total:
    break
```

满足以下条件时循环结束：

* 已收集的品种数达到总数

---

```python
if len(data.symbol_infos) == 0:
    break
```

额外的安全检查：

* 如果服务器返回了空页
* 继续发送 request 已无意义

---

### 6️⃣ 进入下一页

```python
page_number += 1
```

处理完当前页后，页码递增，然后继续循环。

---

## 低级方法的职责

职责边界如下：

**`symbol_params_many()`**:

* 返回一页品种参数
* 报告品种总数
* 不负责管理分页
* 不负责汇总数据

**`get_all_symbols()`**:

* 管理页码
* 汇总结果
* 确定循环终止条件
* 生成最终列表

---

## 总结

本示例展示了使用支持分页的低级方法的标准流程：

> **请求一页 → 处理数据 → 检查条件 → 请求下一页**

`symbol_params_many()` 按页提供数据；所有遍历和汇总逻辑均由用户代码实现。
