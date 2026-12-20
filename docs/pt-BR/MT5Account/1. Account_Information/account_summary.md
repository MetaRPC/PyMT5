# Obtendo o resumo completo da conta

> **Solicitação:** snapshot completo da conta com **todas as propriedades essenciais** em uma única chamada (saldo, patrimônio líquido, alavancagem, moeda, horário do servidor, etc.).

**Informações da API:**

* **API de baixo nível:** `MT5Account.account_summary(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `AccountSummary` (definida em `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém o snapshot completo da conta com todas as propriedades essenciais em uma chamada.
* **Por que você precisa.** A forma mais eficiente de obter várias propriedades da conta (saldo, patrimônio líquido, alavancagem, etc.).
* **Quando usar.** Use isto para informações gerais da conta. Use os métodos `account_info_*` apenas para propriedades específicas individuais.

---

## 🎯 Propósito

Use-o para obter informações abrangentes da conta:

* Método **RECOMENDADO** para obter uma visão geral da conta
* Obtém saldo, patrimônio líquido e crédito em uma chamada
* Verifica o login, nome, servidor e empresa da conta
* Obtém a alavancagem e o trade mode (demo/real)
* Obtém a moeda da conta
* Obtém o horário do servidor com offset UTC
* Eficiente - um único round-trip em vez de várias chamadas

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Assinatura do método

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mensagem de solicitação (Request):**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Mensagem de resposta (Reply):**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                   |

**Nenhum property_id é necessário** - este método retorna todas as propriedades disponíveis.

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Com deadline (recomendado)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Com cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Sem deadline (usa o timeout padrão se configurado)
summary = await account.account_summary()
```

---

## ⬆️ Saída - `AccountSummaryData`

| Campo                                  | Tipo                        | Tipo Python | Descrição                                            |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Número da conta                                      |
| `account_balance`                      | `double`                    | `float`     | Saldo da conta na moeda de depósito                  |
| `account_equity`                       | `double`                    | `float`     | Patrimônio líquido da conta (saldo + lucro/perda flutuante) |
| `account_user_name`                    | `string`                    | `str`       | Nome do titular da conta                             |
| `account_leverage`                     | `int64`                     | `int`       | Alavancagem da conta (ex.: 100 para 1:100)          |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Trade mode: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | Nome do broker/empresa                               |
| `account_currency`                     | `string`                    | `str`       | Moeda da conta (USD, EUR, etc.)                     |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Horário atual do servidor                            |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Offset do fuso do servidor em relação ao UTC (em minutos) |
| `account_credit`                       | `double`                    | `float`     | Crédito da conta na moeda de depósito                |
| `account_margin`                       | `double`                    | `float`     | Margem atualmente usada (moeda de depósito)          |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Offset do fuso do servidor em relação ao UTC (em segundos) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Horário atual do servidor em UTC                     |
| `account_margin_free`                  | `double`                    | `float`     | Margem livre disponível (moeda de depósito)          |
| `account_margin_level`                 | `double`                    | `float`     | Nível de margem em porcentagem                       |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Modo de cálculo de margem                            |
| `account_trade_allowed`                | `bool`                      | `bool`      | Se o trading é permitido na conta                    |
| `account_trade_expert`                 | `bool`                      | `bool`      | Se o trading por Expert Advisor é permitido          |
| `terminal_connected`                   | `bool`                      | `bool`      | Se o terminal está conectado ao servidor             |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Se o trading é permitido no terminal                 |

**Valor de retorno:** O método retorna o objeto `AccountSummaryData` com todos os campos acessíveis como atributos.

---

## 🧱 Enums relacionados (do proto)

> **Nota:** As tabelas mostram nomes de constantes simplificados para legibilidade.
> No código Python, use o caminho completo do enum a partir do módulo account_helper.

### `MrpcEnumAccountTradeMode`

Definido em `mt5-term-api-account-helper.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Conta demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Conta de concurso |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Conta real |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Acessa as constantes
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Verifica o modo da conta
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Conta real - tenha cuidado!")
```

---

## 🧩 Notas e dicas

* **Método RECOMENDADO:** Esta é a forma mais eficiente de obter informações da conta - use-a em vez de várias chamadas `account_info_*`.
* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método esperará indefinidamente (ou até o timeout do servidor).
* **Conexão necessária:** Você deve chamar `connect_by_host_port()` ou `connect_by_server_name()` antes de usar este método.
* **Informações de margem incluídas:** Este método já retorna `account_margin`, `account_margin_free` e `account_margin_level` (além de `account_margin_mode`) — não são necessárias chamadas `account_info_double()` separadas para esses valores.
* **Horário do servidor:** O campo `server_time` é um Timestamp protobuf - converta com `.ToDatetime()` ou `.seconds`.

---

## 🔗 Exemplos de uso

### 1) Obter o resumo completo da conta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # Obtém o resumo
        summary = await account.account_summary(deadline=deadline)

        # Acessa os campos
        print(f"Resumo da conta:")
        print(f"  Login: {summary.account_login}")
        print(f"  Nome: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Patrimônio líquido: ${summary.account_equity:.2f}")
        print(f"  Crédito: ${summary.account_credit:.2f}")
        print(f"  Moeda: {summary.account_currency}")
        print(f"  Alavancagem: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Trade mode
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Modo: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Imprimir informações formatadas da conta

```python
async def print_account_info(account: MT5Account):
    """Imprime informações da conta bem formatadas"""
    summary = await account.account_summary()

    # Determina o tipo de conta
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Calcula o P/L flutuante
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMAÇÕES DA CONTA")
    print(f"{'='*60}")
    print(f"Conta:       #{summary.account_login} ({summary.account_user_name})")
    print(f"Tipo:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Moeda:       {summary.account_currency}")
    print(f"Alavancagem: 1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Crédito:     ${summary.account_credit:,.2f}")
    print(f"Patrimônio:  ${summary.account_equity:,.2f}")
    print(f"Flutuante:   ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Uso:
await print_account_info(account)
```

### 3) Verificar a saúde da conta

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Verificação abrangente da saúde da conta.

    Returns:
        Dicionário com métricas de saúde e status
    """
    summary = await account.account_summary()

    # Calcula as métricas
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Determina o status de saúde
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Avaliação de saúde
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Saúde da conta: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Patrimônio líquido: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Uso:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] A conta precisa de atenção!")
```

### 4) Obter o horário do servidor

```python
async def get_server_time(account: MT5Account):
    """Obtém o horário do servidor e informações de fuso horário"""
    summary = await account.account_summary()

    # Horário atual do servidor em UTC (inequívoco, com fuso horário)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Offset do fuso do servidor em relação ao UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Horário local (de parede) do servidor = UTC do servidor + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Horário do servidor (UTC): {server_utc}")
    print(f"Offset UTC: {tz_offset_hours:+.1f} horas")
    print(f"Horário local do servidor: {server_local}")

    return server_utc

# Uso:
server_time = await get_server_time(account)
```

### 5) Validar a conta antes de negociar

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Valida se a conta está pronta para negociar.

    Returns:
        True se a conta passar em todas as verificações
    """
    summary = await account.account_summary()

    # Verificação 1: Saldo mínimo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo baixo demais: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Verificação 2: Patrimônio líquido > Saldo (sem perdas pesadas)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Perdas pesadas: ${pnl:.2f}")
        return False

    # Verificação 3: Alavancagem razoável
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Alavancagem incomum: 1:{summary.account_leverage}")

    # Verificação 4: Moeda suportada
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Moeda não suportada: {summary.account_currency}")

    print(f"[OK] Validação da conta aprovada:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Patrimônio líquido: ${summary.account_equity:.2f}")
    print(f"   Alavancagem: 1:{summary.account_leverage}")

    return True

# Uso:
if await validate_for_trading(account):
    # Inicia o trading
    pass
else:
    print("Não é possível negociar nesta conta")
```

### 6) Registrar o início da sessão

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Registra o início da sessão com todos os detalhes da conta"""
    summary = await account.account_summary()

    # Configura o logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Obtém o nome do modo
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Registra as informações da sessão
    logging.info("=" * 60)
    logging.info("SESSÃO DE TRADING INICIADA")
    logging.info(f"Conta: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Modo: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Alavancagem: 1:{summary.account_leverage}")

    # Horário do servidor
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Horário do servidor: {server_time}")
    logging.info("=" * 60)

# Uso:
await log_session_start(account)
```

### 7) Monitorar o patrimônio líquido da conta

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitora mudanças no patrimônio líquido da conta.

    Args:
        account: Instância de MT5Account
        interval: Intervalo de atualização em segundos
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Calcula a mudança
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Patrimônio líquido: ${equity:,.2f} | "
                      f"Flutuante: ${floating:+,.2f} | "
                      f"Mudança: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Patrimônio líquido: ${equity:,.2f} | "
                      f"Flutuante: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Erro: {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_equity(account, interval=10.0)  # Atualiza a cada 10 segundos
```

### 8) Comparar várias contas

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Obtém os resumos de várias contas.

    Args:
        accounts: Lista de instâncias de MT5Account

    Returns:
        Lista de objetos AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Imprime a comparação
    print("\nComparação de contas:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Uso:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Padrões comuns

### Verificação de inicialização da conta

```python
async def initialize_account(account: MT5Account):
    """Inicializa e valida a conexão da conta"""
    # Conecta
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Obtém o resumo para verificar a conexão
    summary = await account.account_summary()

    print(f"[OK] Conectado à conta #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Retorna o resumo para uso posterior
    return summary
```

### Avaliação de risco

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Avalia o nível de risco de trading"""
    summary = await account.account_summary()

    # Calcula os fatores de risco
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Pontuação de risco
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Verifica as perdas atuais
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Avaliação de risco: {risk}")
    print(f"  Alavancagem: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Patrimônio líquido: ${equity:.2f}")

    return risk
```

---

## 📚 Veja também

* [account_info_double](./account_info_double.md) - Obtém propriedades double específicas da conta (margem, etc.)
* [account_info_integer](./account_info_integer.md) - Obtém propriedades integer específicas da conta
* [account_info_string](./account_info_string.md) - Obtém propriedades string específicas da conta
