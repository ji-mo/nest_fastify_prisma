<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>

# Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

[Prisma](https://www.prisma.io/docs/getting-started) Prisma ORM is an open-source ORM that provides fast, type-safe access to Postgres, MySQL, SQLite, and more databases, and runs smoothly across Node.js, Bun, and Deno.

## NestJs

### Project setup

```bash
$ pnpm install
```

### Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

### Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

### Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Prisma ORM

### Add package

添加prisma依赖，并初始化文件

```bash
$ pnpm install prisma --save-dev
$ npx prisma
$ npx prisma init --datasource-provider mysql --output ../generated/prisma
```

这条命令会执行以下几项操作：

- 创建一个`prisma/`目录，其中包含一个`schema.prisma`文件，该文件包含您的数据库连接和模式模型。
- 在根目录下创建一个用于存储环境变量的文件`.env`
- 创建Prisma 配置文件`prisma.config.ts`,

### Create docker-compose

创建`docker/docker-compose.yml`，创建配置**docker Mysql**数据库。

docker/路径下，运行以下命令（需要有docker环境）：

```bash
$ docker compose up -d
```

`docker volume ls`，检查存储卷是否已创建

### Prisma setup

配置Prisma，连接数据库

**在 .env 中设置 MySQL 连接字符串**

```bash
# .env
# 根据实际数据库配置修改MYSQL_ROOT_PASSWORD、ports、MYSQL_DATABASE
DATABASE_URL="mysql://root:MYSQL_ROOT_PASSWORD@localhost:ports/MYSQL_DATABASE"
```

**检查`prisma/schema.prisma`，该文件包含数据库连接和模式模型**

**检查Prisma 配置文件 prisma.config.ts**

### Prisma model

定义你的Mysql 表模型

```bash
model Users {
  id          Int      @id @default(autoincrement())
  email       String   @unique @db.VarChar(191)
  userName    String   @map("user_name") @db.VarChar(50)
  userId      String   @map("user_id")   @unique @db.VarChar(32)
  phone       String?   @unique @db.VarChar(20)
  createTime  DateTime @default(now())  @map("create_time")
}
```

创建您的第一个迁移，设置数据库表，此命令根据您的架构创建数据库表`prisma/migrations`
migrate dev 会生成 migration 文件（数据库历史）！

```bash
# 增加字段 修改字段 添加索引 删除字段 创建新 model
npx prisma migrate dev --name init
```

运行以下命令生，根据你的 schema.prisma 自动生成 Prisma 客户端

- 可在 Node.js 中使用的数据库客户端
- 包含所有 model 的类型定义
- 包含 CRUD 操作的 API
- 强类型的查询/返回类型
- 自动补全（VSCode IntelliSense）
- 数据验证

```bash
# 每次修改 schema.prisma 后都要执行
npx prisma generate

# 生成后，你可以在代码中这样使用：
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const users = await prisma.user.findMany();
```

Prisma Migrate 常用命令

```bash
# 开发环境（最常用），创建迁移并更新数据库（会自动调用 prisma generate，确保客户端与 schema 保持同步！）
npx prisma migrate dev

# 重置数据库（drop 所有表 → 重新执行迁移）
npx prisma migrate reset

# 生产环境部署、迁移，部署到生产
npx prisma migrate deploy

# 解决迁移冲突、标记迁移状态
npx prisma migrate resolve

# 强制推送 schema 到 DB（无迁移文件，开发调试用）
npx prisma db push

# 格式化 schema.prisma
npx prisma format
```

**部分映射如下：**

| Prisma 类型 | MySQL                  |
| ----------- | ---------------------- |
| String      | `VARCHAR(n)` or `TEXT` |
| Int         | `INT`                  |
| BigInt      | `BIGINT`               |
| Boolean     | `TINYINT(1)`           |
| DateTime    | `DATETIME(3)`          |
| Float       | `DOUBLE`               |
| Decimal     | `DECIMAL(p, s)`        |

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
