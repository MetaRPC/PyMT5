# Obtendo propriedades integer da conta

> **Solicitação:** propriedade da conta do tipo integer específica do terminal **MT5** usando um identificador de propriedade.

**Informações da API:**

* **API de baixo nível:** `MT5Account.account_info_integer(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountInformation`
* **Definição proto:** `AccountInfoInteger` (definida em `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Cliente de baixo nível (gerado):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera uma propriedade da conta do tipo integer específica por ID (login, alavancagem, trade mode, etc.).
* **Por que você precisa.** Obtém configurações individuais da conta sem buscar todos os dados. Útil para verificações de configuração.
* **Quando usar.** Use `account_summary()` para várias propriedades. Use este método para consultas de propriedade individual.

---

## 🎯 Propósito

Use-o para consultar propriedades integer específicas da conta:

* Obter o número de login da conta
* Verificar a alavancagem da conta
* Verificar as permissões de trading (trade permitido, expert permitido)
* Verificar o trade mode da conta (demo/real/concurso)
* Obter o limite máximo de ordens pendentes
* Verificar o modo de cálculo de margem
* Verificar as configurações de FIFO close e hedge

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Assinatura do método

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Mensagem de solicitação (Request):**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Mensagem de resposta (Reply):**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                              | Descrição                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Identificador de propriedade que especifica qual propriedade recuperar |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                          |

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Com deadline (recomendado)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Com cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Sem deadline (usa o timeout padrão se configurado)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Saída

| Campo             | Tipo    | Tipo Python | Descrição                                        |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | O valor da propriedade da conta solicitada       |

**Valor de retorno:** O método retorna diretamente `int` (extraído de `AccountInfoIntegerData.requested_value`).

---

## 🧱 Enums relacionados (do proto)

> **Nota:** As tabelas mostram nomes de constantes simplificados para legibilidade.
> No código Python, você pode usar tanto a forma completa quanto a abreviada:
>
> **Formato completo:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Formato abreviado:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Ambas as formas são válidas no protobuf de Python. Recomendamos o **formato abreviado** pela simplicidade.

### `AccountInfoIntegerPropertyType`

Definido em `mt5-term-api-account-information.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Número da conta |
| `ACCOUNT_TRADE_MODE` | 1 | Trade mode da conta (demo/real/concurso) |
| `ACCOUNT_LEVERAGE` | 2 | Alavancagem da conta |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Número máximo permitido de ordens pendentes ativas |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Modo de definição da margem mínima permitida |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Trade permitido para a conta atual |
| `ACCOUNT_TRADE_EXPERT` | 6 | Trade permitido para um Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Modo de cálculo de margem |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Número de digits após o ponto decimal para a moeda da conta |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flag de que uma posição só pode ser fechada pela regra FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging é permitido |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Acessa as constantes diretamente
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# ou use o nome completo do enum
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método esperará indefinidamente (ou até o timeout do servidor).
* **Prefira account_summary:** Para várias propriedades, use `account_summary()` em vez disso para evitar vários round-trips.
* **Conexão necessária:** Você deve chamar `connect_by_host_port()` ou `connect_by_server_name()` antes de usar este método.
* **Valores booleanos:** Propriedades como `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` retornam 1 (true) ou 0 (false).
* **Thread safety:** Todos os métodos async são seguros para chamar concorrentemente a partir de várias tasks do asyncio.
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido.
  Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter a alavancagem da conta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Cria a instância da conta
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Conecta primeiro
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Define o deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Obtém a alavancagem
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Alavancagem da conta: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obter o número de login da conta

```python
async def get_account_login(account: MT5Account) -> int:
    """Obtém o número de login da conta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Uso:
login = await get_account_login(account)
print(f"Login da conta: {login}")
```

### 3) Verificar se o trading é permitido

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Verifica se o trading é permitido para esta conta.

    Returns:
        True se o trading for permitido, False caso contrário
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Retorna 1 (true) ou 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Trading é permitido")
    else:
        print("[ERROR] Trading está desabilitado")

    return is_allowed

# Uso:
if await is_trading_allowed(account):
    # Envia ordens
    pass
else:
    print("Não é possível negociar nesta conta")
```

### 4) Verificar as permissões de Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Verifica se os Expert Advisors têm permissão para negociar"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Uso:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors podem negociar")
else:
    print("[ERROR] Expert Advisors estão desabilitados")
```

### 5) Obter o limite máximo de ordens pendentes

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Obtém o número máximo permitido de ordens pendentes"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Uso:
max_orders = await get_max_pending_orders(account)
print(f"Máximo de ordens pendentes: {max_orders}")

if max_orders == 0:
    print("[WARNING] Sem limite de ordens pendentes (ou ilimitado)")
```

### 6) Verificar o tipo de conta (demo/real/concurso)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Obtém o trade mode da conta.

    Returns:
        "DEMO", "CONTEST" ou "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Mapeia para nomes legíveis
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Tipo de conta: {mode_name}")

    return mode_name

# Uso:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Rodando em conta demo")
elif account_type == "REAL":
    print("[CRITICAL] Rodando em conta real - tenha cuidado!")
```

### 7) Verificar as configurações de hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Verifica se o hedging e o FIFO close estão habilitados"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Verifica se o hedging é permitido
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Verifica a regra FIFO close
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Configurações de hedging:")
    print(f"  Hedging permitido: {'Sim' if hedge_allowed else 'Não'}")
    print(f"  FIFO close: {'Habilitado' if fifo_close else 'Desabilitado'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Uso:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Pode abrir posições opostas no mesmo símbolo")
else:
    print("[INFO] Não é possível fazer hedge - apenas modo netting")
```

---

## Padrões comuns

### Validação pré-trade

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Valida se a conta está pronta para negociar.

    Returns:
        True se a conta estiver pronta para negociar
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Verifica se o trading é permitido
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading está desabilitado nesta conta")
        return False

    # Verifica se a alavancagem é razoável
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Configuração de alavancagem inválida")
        return False

    print(f"[OK] Conta pronta para negociar (Alavancagem: 1:{leverage})")
    return True
```

### Verificador de tipo de conta

```python
async def require_demo_account(account: MT5Account):
    """Garante que estamos rodando em conta demo (verificação de segurança)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Este script requer conta DEMO! Modo atual: {trade_mode}"
        )

    print("[OK] Confirmado: Rodando em conta DEMO")
```

---

## 📚 Veja também

* [account_summary](./account_summary.md) - Obtém todas as propriedades da conta em uma chamada (RECOMENDADO)
* [account_info_double](./account_info_double.md) - Obtém propriedades double específicas da conta
* [account_info_string](./account_info_string.md) - Obtém propriedades string específicas da conta
