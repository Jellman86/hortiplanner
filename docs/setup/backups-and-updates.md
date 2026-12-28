# Backups and updates

This guide is for the person who looks after the server.

Everything is in one PostgreSQL database, photos and invoices included. If you have a good copy of the database, you have everything except the settings file and the Data Protection certificate.

## Back up every hour

Hortiplanner shows the owner when the last backup was made, and warns them if one is late. It expects two things: a backup in the last two and a half hours, and a copy of it on another computer in the same time.

1. In the folder with `compose.yaml`, make a file called `backup.sh`.
2. Copy this into it, and change the `rsync` line to your own second computer.

```sh
#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p backups
name="backups/hortiplanner-$(date +%Y-%m-%d-%H%M).dump"

# Make the backup.
docker compose exec -T db pg_dump -U hortiplanner --format=custom hortiplanner > "$name.part"
mv "$name.part" "$name"

# Copy it to another computer.
rsync -a backups/ you@another-computer:hortiplanner-backups/

# Tell Hortiplanner, so it can show the owner.
docker compose exec -T db psql -q -U hortiplanner -d hortiplanner -c \
  "INSERT INTO backup_status (id, last_dump_at, last_transfer_at) VALUES (1, now(), now())
   ON CONFLICT (id) DO UPDATE SET last_dump_at = now(), last_transfer_at = now();"

# Keep two weeks of backups here.
find backups -name '*.dump' -mtime +14 -delete
```

3. Run `sh backup.sh` once by hand.
4. In Hortiplanner, open **Settings** and press **Data and backups**. You should see "Backups are running."
5. Run it every hour. With `crontab -e`, add this line, using your own folder:

```text
5 * * * * /bin/sh /home/you/hortiplanner/backup.sh
```

Keep these somewhere else as well, because the backup doesn't include them:

- `compose.yaml`
- the Data Protection certificate and its password, if you use one

The backups hold customers' details and the nursery's accounts. Keep them somewhere only the right people can open.

## Test a backup

A backup you've never tested might not work. Do this once now, and again a few times a year. It uses a separate database, so the real one isn't touched.

```sh
docker compose exec -T db createdb -U hortiplanner restore_test
docker compose exec -T db pg_restore -U hortiplanner -d restore_test --no-owner < backups/YOUR-BACKUP.dump
docker compose exec -T db psql -U hortiplanner -d restore_test -c "SELECT count(*) FROM batches;"
docker compose exec -T db dropdb -U hortiplanner restore_test
```

The third command should show how many batches the nursery has.

## Put a backup back

This replaces everything in Hortiplanner with what's in the backup. Anything recorded since then is lost.

```sh
docker compose stop app
docker compose exec -T db dropdb -U hortiplanner --force hortiplanner
docker compose exec -T db createdb -U hortiplanner hortiplanner
docker compose exec -T db pg_restore -U hortiplanner -d hortiplanner --no-owner < backups/YOUR-BACKUP.dump
docker compose start app
```

If you use a Data Protection certificate, the same one has to be in place. Otherwise everyone has to sign in again, and saved keys such as the email password have to be typed in again.

If this is a practice copy on another server, set `Email__Disabled` to `true` first, so it doesn't send emails to anyone.

## Update to a new version

1. Read the [change log](../../CHANGELOG.md) for the new version.
2. Run `sh backup.sh`.
3. In `compose.yaml`, change the version at the end of the `image` line. Do the same for the invoice reader, if you use it.
4. Run these:

```sh
docker compose pull
docker compose up -d
```

5. Check it's running with `curl http://localhost:8080/api/health`.
6. In Hortiplanner, open **Settings** and press **About Hortiplanner** to see the version.

The database is updated by itself when the new version starts. You can't go back to an older version just by changing the number. You'd have to put back the backup you made in step 2.

People who have Hortiplanner open see a message asking them to reload when it suits them.
