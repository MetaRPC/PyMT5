## symbol_name — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_name()` **按索引获取交易品种名称**，并在此基础上通过错误处理安全地构建品种列表。

`symbol_name()` 方法本身很简单：根据给定索引返回品种名称。不过在实际使用中，它几乎总是与 `symbols_total()` **配合使用**，并放在循环中调用。

---

## 方法签名

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `index` — 品种索引（从 `0` 开始编号）
* `selected` 用于指定从哪里获取品种列表：

  * `True` — 仅获取 Market Watch 中的品种
  * `False` — 获取所有可用品种
* 此方法返回一个包含品种名称的对象

---

## 🧩 代码示例 — 安全获取品种列表

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"获取索引 {i} 对应的品种时发生 error：{e}")
                continue

        print(f"已成功获取 {total} 个品种中的 {len(symbols)} 个")

    except Exception as e:
        print(f"获取品种数量时发生 error：{e}")

    return symbols
```

本示例展示一种可妥善处理 error 的品种列表遍历方式。

---

## 🟢 详细说明

---

### 1️⃣ 获取品种数量

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

在此步骤中：

* 单独执行一次低级调用
* 服务器返回品种总数
* 该值用作循环边界

如果不先执行这一步，就无法正确使用 `symbol_name()`。

---

### 2️⃣ 遍历索引

```python
for i in range(total):
```

代码会遍历所有可能的索引：

* 每个索引对应一个品种
* 顺序由服务器决定

索引不是品种的固定标识符。

---

### 3️⃣ 按索引获取品种名称

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

在此步骤中：

* 执行一次异步调用
* 服务器返回指定索引对应的品种名称
* 名称位于 `symbol_data.name` 字段中

此方法不会返回该品种的其他信息。

---

### 4️⃣ 本地错误处理

```python
except Exception as e:
    print(f"获取索引 {i} 对应的品种时发生 error：{e}")
    continue
```

此处实现了重要的保护逻辑：

* 获取某个品种时发生 error，不会中断整个流程
* 直接跳过有问题的索引
* 循环继续执行

处理较大的品种列表时，这一点尤其重要。

---

### 5️⃣ 处理获取品种数量时的 error

```python
except Exception as e:
    print(f"获取品种数量时发生 error：{e}")
```

如果无法获取品种总数：

* 就无法继续遍历
* 函数会返回空列表

---

## 低级方法的职责

职责边界如下：

**`symbol_name()`**:

* 按索引返回品种名称
* 不知道品种总数
* 不负责遍历列表
* 不处理遍历过程中发生的 error

**`get_symbols_safe()`**:

* 获取品种数量
* 管理循环
* 处理 error
* 生成最终列表

---

## 总结

本示例说明了使用基于索引的低级方法的标准流程：

> **获取数量 → 遍历 → 处理 error → 汇总结果**

`symbol_name()` 只提供基本的数据访问能力；遍历和容错逻辑均由用户代码实现。
