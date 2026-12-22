# 账号与身份

| 账号别名 | AWS 账号 ID | 本机 profile | 默认 Region |
|---|---|---|---|
| nonprod | `167705682037` | `167705682037_AWSPowerUserAccess` | `us-east-1` |
| oo-prod | `818572936382` | `818572936382_ReadOnly-CloudWatch-Access` | `us-east-1` |
| chagee-prod | `982081057976` | `982081057976_Cloudwatch_ECS` | `us-east-1` |

环境归属由业务系统映射或用户指定。其他系统可能有不同的部署关系。使用用户明确提供的其他账号、profile 和 Region 时同样核验身份。日志组 ARN 中的账号和 Region 必须与目标一致。默认 Region 只用于缺省位置，ECS 的日志投递区域以 `awslogs-region` 为准。

## 使用 AWS MCP

从当前客户端查找 AWS MCP 的 `run_script`，检查工具参数中的 `aws_profile`。每次调用在工具顶层与 `code` 同级显式传入目标 profile。一次调用只使用一个身份，不能在脚本内切换 profile。示例为非生产账号的身份核验。

```json
{
  "aws_profile": "167705682037_AWSPowerUserAccess",
  "code": "identity = await call_boto3(service_name='sts', operation_name='GetCallerIdentity', region_name='us-east-1', params={})\nresult = {'account': identity['Account']}\nresult"
}
```

- 核对 `api_calls` 中的操作和状态，以及 `return_value` 的账号。身份无法核验或账号不符时停止该目标，不尝试默认凭证或更高权限。切换身份后重新核验。
- 在 `code` 中用 `await call_boto3(service_name=..., operation_name=..., region_name=..., params=...)`。操作名用 AWS API 的 PascalCase，例如 `DescribeServices`。只返回任务需要的字段，读取任务定义时只提取容器名和日志配置，不输出环境变量或密钥。
- 工具返回 `working` 和任务 ID 时，用相同 `aws_profile` 调用 `get_tasks` 等待脚本完成。这个 ID 与 CloudWatch 的 `queryId` 分开处理。检查工具自动分页后的剩余 token 和截断提示。
- 同一个查询从提交、轮询到补查始终使用原 profile 和日志 Region。不同账号分别执行，保留每批的身份、Region 和结果来源。

## 本地 boto3 备用方式

客户端未提供 `run_script`、不支持选择目标 profile 或需在本地处理超出工具返回上限的明细时，可用本机已有的 boto3 和同一授权 profile。遵守客户端的访问限制，遇到拒绝授权时报出失败的操作，不通过其他身份绕过。不要打印凭证或修改全局配置。

```python
import boto3

def verified_session(profile, account_id, region):
    session = boto3.Session(profile_name=profile, region_name=region)
    if session.client("sts").get_caller_identity()["Account"] != account_id:
        raise RuntimeError("AWS 账号与目标不符")
    return session
```

核验后用 `session.client("ecs", region_name=cluster_region)` 和 `session.client("logs", region_name=logs_region)`，操作名用 boto3 的 snake_case，例如 `start_query`。列表用 paginator 或手动遍历返回 token。仅执行同样的只读操作。
