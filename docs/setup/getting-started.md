# Getting started

This guide takes you from nothing to your first batch, with its label printed.

It has two parts. The first part, steps 1 and 2, puts Hortiplanner on a computer. If you aren't used to servers, ask someone who is to do those two steps for you. The rest is for the nursery's owner.

> [!NOTE]
> These guides describe the version after `v0.2.0`. That version isn't out yet. If you install `v0.2.0`, some buttons will be missing or have different names. To try the newer version now, use `:dev` instead of `:v0.2.0` in step 1, but don't keep real records in it.

## What you need

- A computer that stays on, with Docker and Docker Compose on it. A small Linux server or a home storage box (a NAS) is fine. It needs at least 1 GB of memory for Hortiplanner.
- About half an hour.

To use it with phones in the greenhouse, you'll also need a web address, such as `nursery.example.com`. You can sort that out later, in [step 6](#6-get-ready-for-real-use).

## 1. Make the settings file

1. Make a new folder called `hortiplanner`.
2. In that folder, make a file called `compose.yaml`.
3. Copy everything below into it.

```yaml
services:
  db:
    image: postgres:18-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: hortiplanner
      POSTGRES_USER: hortiplanner
      POSTGRES_PASSWORD: change-me
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U hortiplanner -d hortiplanner"]
      interval: 15s
      timeout: 5s
      retries: 10
    logging: &small-logs
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

  app:
    image: ghcr.io/jellman86/hortiplanner:v0.2.0
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      ConnectionStrings__Hortiplanner: Host=db;Database=hortiplanner;Username=hortiplanner;Password=change-me
      Setup__Token: change-me-setup-code
      Passkeys__ServerDomain: localhost
      Passkeys__Origin: http://localhost:8080
      TZ: Europe/London
      Demo__Enabled: "false"
    logging: *small-logs

volumes:
  pgdata:
```

4. Change `change-me` to a password of your own. It's in two places. Use the same one in both, with only letters and numbers.
5. Change `change-me-setup-code` to a word or phrase you'll remember. You'll type it once, in step 3.
6. Save the file.

## 2. Start Hortiplanner

1. Open a terminal in that folder.
2. Type this and press Enter. The first time, it takes a few minutes.

```sh
docker compose up -d
```

3. Check that it's running:

```sh
curl http://localhost:8080/api/health
```

You should see `{"status":"ok"}`. If you don't, wait a minute and try again. If it still isn't there, `docker compose logs app` says what's wrong.

## 3. Create your owner account

1. On the same computer, open a web browser and go to `http://localhost:8080`.
2. You'll see **Set up Hortiplanner**.
3. Under **Setup code**, type the word or phrase you chose in step 1.
4. Type **Your name**.
5. Under **Password (at least 12 characters)**, make up a password.
6. Press **Use this password**.

You'll see "Hello" and your name. You're signed in as the owner.

Write the password down and keep it somewhere safe. If you're the only owner and you lose it, nobody can let you back in.

## 4. Get your nursery ready

The first screen has a card called **Get your nursery ready**, with six steps. Each step opens by itself when you've finished the one before, and shows a tick when it's done. You can stop and come back at any time.

![The Get your nursery ready card, with its six steps. The first is open, with boxes for the nursery's name and address.](../images/get-ready-desktop-light.png)

### Your nursery's name and address

1. Type your **Nursery name**.
2. Type your **Address**.
3. Press **Save name and address**.

### Whether you sell to businesses

1. If you sell to businesses, or online, by phone or by post, press **Yes, one or more of these**. If you only sell face to face, press **No, only face to face to the public**.
2. If you pressed yes, type your **APHA registration number** and press **Save registration number**. APHA is the government's plant health agency. If you don't have a number yet, press **I'll add it later**. That finishes this step. **Where we stand** keeps reminding you until you add the number.
3. If you pressed no, press **Turn off plant passports**. This also hides plant health checks and consignments. You can switch them on again if things change.
4. If your nursery is outside the UK, press **Our nursery isn't in the UK**, then **Turn off UK plant passports**.

### Where you grow

1. Type a **Site name**, such as Main nursery.
2. Choose the **Area type**, such as **Greenhouse**.
3. Under **First growing area**, type its name, such as Greenhouse 1.
4. If it has benches, say how many under **Number of benches inside it (optional)**.
5. Press **Save places**.

### The pots you use

1. Tick each size you use.
2. Press **Add chosen pot sizes**.

### What you've got

Press one of these, whichever is easiest to start with:

- **Add a supplier invoice**, if you have one to hand
- **Add a seed packet by hand**
- **Add plants you're already growing**
- **Bring in from a spreadsheet**

You only need to put in one thing for now. When you've saved it, press **Record** to go back to the first screen. On a computer, it's called **Record work**.

### Your first batch

A batch is a group of the same plant, started at the same time.

1. Press **Start your first batch**.
2. Say what you're starting with. If you've just put in a seed packet, press **Sow from Seed store** and then the packet. For plants already on your benches, press **Plants I'm already growing**.
3. If you're asked **What are you planting?**, type the plant's name and press it in the list.
4. If it isn't in the list, press **Not listed? Add it by hand**. Check the name, then press **Next**.
5. Answer the questions on each step, and press **Next** each time.
6. On the last step, press **Start batch**.
7. Press **Print label**. The label opens as a page you can print.

You'll see "You're ready." and the card goes away.

## 5. Try it with example data

If you'd like to look round first, you can fill Hortiplanner with made-up plants. Do this before you put in anything real, because you'll clear it all out afterwards.

1. In `compose.yaml`, change `Demo__Enabled: "false"` to `Demo__Enabled: "true"`.
2. Run `docker compose up -d` again.
3. In Hortiplanner, open **Settings** and press **Data and backups**.
4. Press **Load example data**.

You'll see a message when it's in. Have a look round and press things. You can't do any harm.

If you've already put a plant or a batch in, there's no **Load example data** button. Clear everything first, as below.

When you're ready to start for real:

1. Open **Settings** and press **Data and backups**.
2. Press **Start afresh** to open that part of the page.
3. Type `clear everything` in the box.
4. Press **Clear all records**, then **OK** when it asks if you're sure.
5. Change `Demo__Enabled` back to `"false"`, and run `docker compose up -d` again. This stops anyone clearing your real records by mistake.

Your account and the nursery's name are kept.

## 6. Get ready for real use

This step is for the person who looks after the server. Do all of it before you rely on Hortiplanner.

1. Give it a web address. Phones only let a website use the camera if its address starts with `https`. See [A web address for phones](configuration.md#a-web-address-for-phones).
2. Set up backups, and test one. See [Backups and updates](backups-and-updates.md). Until you do, Hortiplanner warns the owner that it isn't being backed up.
3. Protect the saved passwords. Follow [Data Protection keys](../../src/Hortiplanner.Api/Accounts/README.md), so that a stolen backup can't be used to read them.

## What next

- [Everyday work](../usage/daily-work.md) is for everyone in the nursery.
- [Running the nursery](../usage/running-the-nursery.md) shows the owner how to add staff, places and jobs.
- [Settings](configuration.md) covers email, printers, sensors and everything else you can change.
