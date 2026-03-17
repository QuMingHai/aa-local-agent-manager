# AA Local Agent Manager Git 发布和部署教程

这份教程是给你自己和以后帮别人部署时用的。

## 一句话结论

推荐路线：

1. 只把这个插件目录上传到 Git
2. 别人用 `git clone` 拉下来
3. 在对方的 WSL / Ubuntu 里运行安装脚本
4. 以后更新就 `git pull` + 更新脚本

---

## 一、哪些文件要上传到 Git

只上传这个插件目录里的内容：

- `index.js`
- `openclaw.plugin.json`
- `package.json`
- `README.md`
- `Git-发布和部署教程.md`
- `scripts/backup.sh`
- `scripts/restore.sh`
- `scripts/install-plugin.sh`
- `scripts/update-plugin.sh`
- `.gitignore`

也就是这个目录：

- `C:\Users\Administrator\Desktop\APP软件项目初\aa-local-agent-manager-plugin`

---

## 二、哪些文件不要上传

这些不要传：

- `~/.openclaw/`
- `auth-profiles.json`
- 任何账号 token / cookie / session
- 备份目录
- `node_modules`
- 日志文件
- 你桌面上的截图、原型图、实验文件
- 整个 `APP软件项目初` 工作区

简单说：

`只传插件目录，不传运行状态，不传账号数据。`

---

## 三、你自己怎么上传到 GitHub

下面默认你要发到 GitHub。

### 方案 A：用 Git 命令上传

先打开终端，进入插件目录：

```bash
cd "/mnt/c/Users/Administrator/Desktop/APP软件项目初/aa-local-agent-manager-plugin"
```

第一次初始化仓库：

```bash
git init
git add .
git commit -m "Initial release: aa-local-agent-manager"
git branch -M main
```

然后去 GitHub 新建一个空仓库，比如：

- 仓库名：`aa-local-agent-manager`

创建好以后，把仓库地址填到下面：

```bash
git remote add origin https://github.com/你的用户名/aa-local-agent-manager.git
git push -u origin main
```

### 方案 B：先手动建 GitHub 仓库，再推送

流程一样，只是顺序是：

1. GitHub 上先建空仓库
2. 本地 `git init`
3. `git add .`
4. `git commit`
5. `git remote add origin ...`
6. `git push -u origin main`

---

## 四、别人怎么安装

对方机器必须已经有：

- OpenClaw
- OpenClaw CLI
- Git
- WSL / Ubuntu（如果他也是按 WSL2 跑 OpenClaw）

### 推荐安装方法

在对方的 WSL / Ubuntu 里执行：

```bash
git clone https://github.com/你的用户名/aa-local-agent-manager.git ~/openclaw-plugins/aa-local-agent-manager
cd ~/openclaw-plugins/aa-local-agent-manager
bash scripts/install-plugin.sh
```

装完以后访问：

```text
/plugins/aa-local-agent-manager
```

如果本地 Gateway 默认端口没改，一般就是：

```text
http://127.0.0.1:18789/plugins/aa-local-agent-manager
```

---

## 五、别人怎么更新

以后你更新 GitHub 仓库后，对方只要执行：

```bash
cd ~/openclaw-plugins/aa-local-agent-manager
bash scripts/update-plugin.sh
```

这个脚本会做几件事：

1. 先备份
2. 再 `git pull`
3. 重新 link 插件
4. 重启 Gateway

---

## 六、你自己以后怎么更新版本

你后面改完插件后：

```bash
cd "/mnt/c/Users/Administrator/Desktop/APP软件项目初/aa-local-agent-manager-plugin"
git add .
git commit -m "Update plugin UI and diagnostics"
git push
```

别人那边再跑一次：

```bash
bash scripts/update-plugin.sh
```

就能同步到最新版。

---

## 七、如果对方不用 Git，也可以怎么发

你也可以直接把 zip 发给别人：

- `C:\Users\Administrator\Desktop\AA-Local-Agent-Manager-Plugin.zip`

对方解压后放到：

```bash
~/openclaw-plugins/aa-local-agent-manager
```

然后执行：

```bash
cd ~/openclaw-plugins/aa-local-agent-manager
bash scripts/install-plugin.sh
```

但这种方式不如 Git 好维护。

---

## 八、最推荐的最终方案

你的最佳实践就是：

- 用 GitHub 存插件代码
- 用 `git clone` 安装
- 用 `git pull` 更新
- 用 zip 作为备用发包方式

这样你后面给别人搭建或者自己升级，都会最省事。
