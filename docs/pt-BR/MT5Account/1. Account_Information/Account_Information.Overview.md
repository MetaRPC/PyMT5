# MT5Account - Account Information - Visão geral

> Saldo, patrimônio líquido, margem, alavancagem, moeda e outras propriedades da conta. Use esta página para escolher a API certa para acessar o estado da conta.

## 📁 O que mora aqui

* **[account_summary](./account_summary.md)** - **todas as informações da conta** de uma vez (saldo, patrimônio líquido, alavancagem, crédito, horário do servidor, etc.). **RECOMENDADO**
* **[account_info_double](./account_info_double.md)** - **valor double individual** da conta (saldo, patrimônio líquido, margem, lucro, crédito, nível de margem, etc.).
* **[account_info_integer](./account_info_integer.md)** - **valor integer individual** da conta (login, alavancagem, trade mode, limite de ordens, trade permitido, etc.).
* **[account_info_string](./account_info_string.md)** - **valor string individual** da conta (nome, servidor, moeda, empresa).

---

## 📚 Tutoriais passo a passo

Quer explicações detalhadas com análise do código linha a linha? Confira estes guias:

* **[account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Em português claro

* **account_summary** - a **loja completa** para o snapshot completo da conta (saldo, patrimônio líquido, alavancagem, moeda, etc.).
* **account_info_double** - pegue **uma propriedade numérica** quando você precisa apenas do saldo ou da margem.
* **account_info_integer** - pegue **uma propriedade integer** como o número de login ou a alavancagem.
* **account_info_string** - pegue **uma propriedade de texto** como o nome da conta ou a moeda.

> Regra prática: precisa do **snapshot completo** - `account_summary()`; precisa de **um valor específico** - `account_info_*` (double/integer/string).

---

## Escolha rápida

| Se você precisa de                                   | Use                       | Retorna                    | Entradas principais                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Snapshot completo da conta (todos os valores)        | `account_summary`         | AccountSummaryData         | *(nenhuma)*                         |
| Um valor numérico (saldo, patrimônio líquido, margem, etc.) | `account_info_double` | `float` individual         | Enum de propriedade (BALANCE, EQUITY, etc.) |
| Um valor integer (login, alavancagem, etc.)          | `account_info_integer`    | `int` individual           | Enum de propriedade (LOGIN, LEVERAGE, etc.) |
| Um valor de texto (nome, moeda, servidor, etc.)      | `account_info_string`     | `str` individual           | Enum de propriedade (NAME, CURRENCY, etc.) |

---

## ℹ️ Referências cruzadas e pegadinhas

* **Margin Level** - use `account_info_double(ACCOUNT_MARGIN_LEVEL)` para obter em porcentagem.
* **Free Margin** - use `account_info_double(ACCOUNT_MARGIN_FREE)` para a margem disponível.
* **account_summary** inclui informações básicas (saldo, patrimônio líquido, alavancagem); para margem use `account_info_double`.
* **Métodos account_info_*** são mais leves se você precisa de apenas uma propriedade.
* **Moeda** afeta como os lucros são calculados - sempre verifique a moeda da conta.
* **Alavancagem** determina os requisitos de margem - alavancagem maior = menos margem necessária.
* **Deadline/timeout** - Lembre-se de definir um deadline apropriado para chamadas async.

---

## 🟢 Trechos mínimos

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Obtém o snapshot completo da conta
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Patrimônio líquido: ${summary.account_equity:.2f}, "
      f"Alavancagem: 1:{summary.account_leverage}")
```

```python
# Obtém uma propriedade individual - saldo da conta
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Obtém a alavancagem da conta
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Alavancagem: 1:{leverage}")
```

```python
# Obtém a moeda da conta
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Moeda: {currency}")
```

```python
# Verifica a saúde da conta
summary = await account.account_summary()

# Obtém o nível de margem (account_summary não inclui margem, precisa de uma chamada separada)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Nível de margem crítico!")
elif margin_level < 200:
    print("[WARNING] Nível de margem baixo")
else:
    print("[OK] Nível de margem saudável")
```

```python
# Valida a conta antes de negociar
summary = await account.account_summary()

# Verifica se o trading é permitido
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading está desabilitado nesta conta")

# Verifica o saldo mínimo
if summary.account_balance < 100:
    raise ValueError(f"Saldo baixo demais: ${summary.account_balance:.2f}")

print(f"[OK] Conta pronta para negociar")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Alavancagem: 1:{summary.account_leverage}")
```

```python
# Monitora o patrimônio líquido da conta em tempo real
async def monitor_equity(interval: float = 5.0):
    """Monitora o patrimônio líquido a cada N segundos"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Patrimônio líquido: ${summary.account_equity:,.2f} | "
              f"P/L flutuante: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Obtém todos os detalhes da conta para logging
async def log_account_details():
    """Registra informações abrangentes da conta"""
    summary = await account.account_summary()

    # Obtém informações adicionais de margem
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"DETALHES DA CONTA")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Nome:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Modo:           {mode}")
    print(f"Moeda:          {summary.account_currency}")
    print(f"Alavancagem:    1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Patrimônio líq.: ${summary.account_equity:,.2f}")
    print(f"Crédito:        ${summary.account_credit:,.2f}")
    print(f"Margem livre:   ${free_margin:,.2f}")
    print(f"Nível de margem: {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Veja também

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - obtenha dados de símbolo/mercado
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - gerencie posições e ordens
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - envie e gerencie trades
