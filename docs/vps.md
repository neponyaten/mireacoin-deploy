# Деплой MireaCoin на VPS

Нужны Linux-сервер с Docker Engine и Docker Compose V2.24.4 или новее, домен с DNS-записью на адрес VPS и входящие TCP-порты 80 и 443 для Caddy. Compose публикует порты Grafana и Prometheus только на loopback сервера. Для SSH используйте отдельный ключ.

## Первый выпуск

1. Склонируйте репозиторий на VPS. В итогах [успешного запуска GitHub Actions](https://github.com/neponyaten/mireacoin-deploy/actions/workflows/release.yml) найдите полный тег образа. Один тег подходит для AMD64 и ARM64.
2. Создайте `.env.production` из шаблона. Укажите домен без схемы, тег образа и пароль администратора Grafana. Для приватного образа войдите в GHCR на VPS через `docker login ghcr.io` с токеном `read:packages`. Переменные SSO применяйте только после регистрации HTTPS callback в МИРЭА.

```bash
umask 077
cp .env.production.example .env.production
```

3. Скачайте готовые образы, запустите стек и проверьте публичный HTTPS-адрес. Команда `up --wait` дожидается ответа базы на внутренней проверке. В примере замените домен на свой.

```bash
compose=(docker compose --env-file .env.production -f docker-compose.yml -f compose.production.yml)
"${compose[@]}" pull
"${compose[@]}" up -d --no-build --wait --wait-timeout 180
curl --fail --silent --show-error https://mireacoin.example.com/api/health
```

4. Откройте Grafana через SSH-туннель и проверьте обе серии `probe_success`. Значение `1` означает, что проверка прошла успешно. На Windows и Linux проброс можно запустить командой ниже.

```bash
ssh -N -L 3001:127.0.0.1:3001 -L 9090:127.0.0.1:9090 deploy@mireacoin.example.com
```

Дашборд откроется по адресу [localhost:3001/d/mireacoin](http://localhost:3001/d/mireacoin). Grafana и Prometheus проверяют внутренний адрес приложения, а команда `curl` отдельно проверяет путь через Caddy и HTTPS.

## Обновление и откат

Запишите предыдущий тег перед обновлением. Укажите новый тег в `MIREACOIN_IMAGE`, затем повторите команды `pull`, `up` и HTTPS-проверку. Для отката верните прежний тег и выполните те же команды.

При изменении схемы БД заранее снимите резервную копию SQLite. Откат тега меняет только версию контейнера. Если миграция несовместима с прошлым выпуском, понадобится восстановить совместимую копию базы.
