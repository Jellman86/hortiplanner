# Settings

The first half of this guide is for the owner. It covers the settings you can change inside Hortiplanner. The second half, from [Settings on the server](#settings-on-the-server), is for the person who looks after the server.

To open any of these, press **Settings**, then the name of the page.

## Personal preferences

Everyone can change these for themselves, under **My account**:

- Under **Appearance**, press **Light**, **Dark** or **Match device**.
- Press **Choose a picture** to add a photo of yourself. It's shown beside your name.
- Change your password, or press **Add a passkey on this device**. A passkey lets you sign in with your fingerprint, your face or the code for your phone.
- Set a PIN for a shared phone or tablet, and press **Save PIN**.
- If you've lost a phone, press **Sign out everywhere**.

**Your data and privacy** lists what Hortiplanner keeps about you, who can see it and how long it stays. It also says what happens to it when you leave.

## How people sign in

1. Open **Settings** and press **Signing in**.
2. Choose one:
   - **No signing in**: anyone who opens Hortiplanner can record work. You won't see who did what.
   - **Tap your name**: people tap their name, with no password.
   - **Each person's own way**: you choose for each person under **Staff**. This is how it starts out.
   - **Strict**: everyone needs a password or passkey, and a PIN on a shared device.

The first two are only safe if nobody outside the nursery can reach Hortiplanner. Your own account always needs a password or passkey.

You may be asked for your password again when you change something important, such as adding staff or changing someone to sign in by name only. That happens if you signed in more than ten minutes ago. Type it, and Hortiplanner carries on with what you were doing.

## Turn parts on or off

1. Open **Settings** and press **Features**.
2. Press a switch. It says **On** or **Off**.

Switching something off hides it for everyone. Nothing you've recorded is lost, and it comes back when you switch it on again.

| Switch | What's hidden when it's off |
| --- | --- |
| **Mother plants** | **Mother plants** under **Plants**, and choosing a mother for cuttings. Batches still show the mother they came from. |
| **Jobs** | The jobs list, jobs due on **Record work**, and the reminder about late jobs. |
| **Batch photos** | Photos of batches on trays, on the plant's page, in a new batch, in **Edit batch** and on the trace report. You can still add a picture of the plant itself. |
| **UK plant passports** | Passports, the **Plant passports** pages, plant health checks, consignments, _Xylella_ checks, suppliers' passport numbers and the reminder to renew your authorisation. Your spray records move to **Treatments list**, under **Plants**. |
| **Sales from trays** | **Sold** on a tray. Sales you've already recorded still show in the tray's history. |
| **Trade invoices** | **Trade invoices**, what customers owe you, the reminder about overdue invoices, and invoiced plants in **Consignments**. **Customers** goes too if **UK plant passports** is also off. |
| **Supplier invoices** | **Supplier invoices**, and what you've spent and what you owe suppliers under **Money**. |
| **Costs** | Costs on trays, on seed, in a new batch and on the trace report. **Costs to fill in**, and the reminder about batches with no cost. The cost of potting in **Pot sizes**, and what plants cost and made under **Figures**. |
| **Places map** | The map on each place's page, the map step when you add a place, and **Map** in **Settings**. |
| **Sensors and climate** | **Climate** under **Places**, **Sensors** in **Settings**, and warnings about frost, heat and sensors that have gone quiet. New readings from your sensors aren't kept. |
| **Shared devices** | **Shared devices** in **Settings**, and the PINs for them. Devices already set up as shared ask for an ordinary sign-in. |
| **Ask Hortiplanner (AI)** | **Ask Hortiplanner** everywhere, reading seed packets and invoices with AI, and **AI assistant** in **Settings**. |

If someone recorded a sale or a cost on a phone with no signal, it's still saved when the phone sends it, even if you've since switched that part off.

**UK plant passports** holds everything that follows the rules in England and Wales. If your nursery is somewhere else, switch it off. You can use the rest, but money is always in pounds, and you'll need to follow your own country's rules yourself. You can't switch it off while any plants are on a plant health hold.

## Email & alerts

Hortiplanner can email you a list of what needs doing, and send your plant health checklist to other people. To do that, it needs an email account to send from. Your email company's help pages will have the settings, usually called SMTP.

1. Open **Settings** and press **Email & alerts**.
2. Fill in the **SMTP host**, **Username (optional)** and **Password**. Leave the port and security as they are, unless your email company says something different.
3. Type the **From address**. That's the address the emails come from.
4. Press **Save email settings**.
5. Type your own address into **Test recipient** and press **Send test email**.

When the test arrives, you can turn on the regular email:

1. Tick **Email automatic alerts and inspection summaries**.
2. Press **Weekly** or **Daily**.
3. Type who should get it into **Digest recipients**.
4. Press **Save digest settings**.

**Recent emails sent** shows what has gone out in the last 90 days.

## Connect sensors

If you have temperature and humidity sensors that can send readings over the network:

1. Open **Settings** and press **Sensors**.
2. Type a name, choose the place, and press **Add this sensor**.
3. Copy the key you're shown. It isn't shown again.
4. Set your sensor, or Home Assistant, to send its readings to `/api/sensor-readings` with that key.

You'll see the readings under **Climate**. The bell warns you if it's 2 °C or colder, 38 °C or hotter, or if a sensor has gone quiet for six hours.

## Set up the map

Without any setting up, you can draw your greenhouses on a street map. To use a picture from above instead:

1. Open **Settings** and press **Map**.
2. Paste a free **Esri API key** and press **Save key**, or press **Upload a picture** to use one of your own.

## Ask Hortiplanner and other AI help

You don't need any of this. Hortiplanner sends nothing to an AI company unless you set it up.

Ask Hortiplanner answers questions about your records. It can also read seed packets and invoices from photos. It uses a company called OpenRouter, and you pay them for what you use.

1. Make an account at openrouter.ai, and create a key. Set a spending limit on it.
2. Open **Settings** and press **AI assistant**.
3. Paste the key into **Key**.
4. Choose a model. The list starts with a few, so type part of a name under **Find** to look for another. To read photos, tick **Only ones that read photos** and choose from those.
5. Press **Save**.

- To let staff use it as well, tick **Staff can ask too, not only you**.
- It can't see money, invoices or customers. To let it answer your own questions about them, tick **Allow Ask Hortiplanner to read nursery finances and buying records (owner only)**. Staff still can't ask about them.
- When you read an invoice or packet with AI, only that file is sent. Hortiplanner asks for it not to be kept or used for training.

You can see what each person has spent under **Spent by each person**.

## Settings on the server

The rest of this guide is for the person who looks after the server.

These settings go under `environment` in `compose.yaml`. Run `docker compose up -d` after changing one.

### Settings you need

| Setting | What it's for |
| --- | --- |
| `ConnectionStrings__Hortiplanner` | How to reach the PostgreSQL database. |
| `Passkeys__ServerDomain` | The web address people use, without `https://`, such as `nursery.example.com`. |
| `Setup__Token` | The setup code for making the first owner account. It does nothing once there's an owner. |
| `TZ` | The time zone, such as `Europe/London`. Without it, dates can be wrong around midnight. |

### Settings you can add

| Setting | Usually | What it's for |
| --- | --- | --- |
| `Passkeys__Origin` | `https://` and the address above | The full web address. Set it for testing without HTTPS, such as `http://localhost:8080`. |
| `Proxy__TrustedProxies` | None | The addresses of your reverse proxy, separated by commas. Ranges such as `172.16.0.0/12` work too. Set this whenever there's a proxy, so that sign-in limits count real visitors. |
| `Proxy__ForwardLimit` | `1` | How many proxies there are, one behind another. |
| `DataProtection__CertificatePath` | None | A certificate file that encrypts the keys kept in the database. See [Data Protection keys](../../src/Hortiplanner.Api/Accounts/README.md). |
| `DataProtection__CertificatePassword` | None | The password for that file. |
| `InvoiceOcr__Url` | None | The address of the invoice reader. See [Read scanned invoices](#read-scanned-invoices-and-photos). |
| `Demo__Enabled` | `false` | Lets the owner load example data and clear every record. Keep it `false` once there are real records. |
| `Email__Disabled` | `false` | Stops every email. Use it on a practice copy. |
| `Email__DigestWorker` | `true` | Set it to `false` to stop only the regular emails. |
| `Email__SmtpHost`, `Email__SmtpPort`, `Email__SmtpSecurity`, `Email__SmtpUsername`, `Email__SmtpPassword`, `Email__FromAddress`, `Email__FromName` | None, port `587`, `StartTls` | Email settings to use when none are saved inside Hortiplanner. The security can be `StartTls`, `SslOnConnect` or `None`. |
| `Oidc__Authority`, `Oidc__ClientId`, `Oidc__ClientSecret`, `Oidc__DisplayName`, `Oidc__OwnerGroup` | None | One shared login from a provider such as Authentik. You can also set this under **Signing in**. The address to give the provider is your web address followed by `/signin-oidc`. |
| `Species__Online` | `true` | Set it to `false` to stop looking plants up on the internet. |
| `Species__MatchPlants` | `true` | Matches your plants to species in the background. |
| `Species__LineageBackfill` | `true` | Fills in family trees for plants already matched to a species, in the background. |
| `Retention__Worker` | `true` | Once a day, deletes AI conversations over a year old and email logs over 90 days old. |
| `Source__Url` | The Hortiplanner project | If you've changed the program, its licence asks you to offer your version of the code to the people who use it. Put its web address here, and **About Hortiplanner** links to it. |
| `Logging__LogLevel__Microsoft.AspNetCore` | `Warning` | Set it to `Information` for more detail while you look into a problem. |

### Settings for building it yourself

You don't need these if you use the published images.

| Setting | Usually | What it's for |
| --- | --- | --- |
| `Build__Version`, `Build__Commit`, `Build__Date` | Set when the image is built | Shown under **About Hortiplanner**. |
| `Typst__Path` | `typst` | Where to find Typst, the program that draws labels. |
| `OCR_PORT` | `8081` | The port the invoice reader listens on. This one goes on the invoice reader, not on Hortiplanner. |
| `Printing__AllowLocal` | `false` | For automatic tests only. It lets labels be sent to a printer on the same computer. Never turn it on for real use. |

## A web address for phones

Phones only allow the camera and passkeys on an address that starts with `https`. You need a web address that points to your server, and something in front of Hortiplanner to handle HTTPS. That's called a reverse proxy. If you don't have one, Caddy is the simplest, because it gets its own certificates.

1. Point your web address at your server, and let ports 80 and 443 through to it.
2. Add this to `compose.yaml`, under `services`. Change the address to your own:

```yaml
  caddy:
    image: caddy:2-alpine
    restart: unless-stopped
    command: caddy reverse-proxy --from nursery.example.com --to app:8080
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - caddy-data:/data
```

3. Add `caddy-data:` under `volumes` at the bottom of the file, below `pgdata:`.
4. In the `app` part, change `Passkeys__ServerDomain` to your address.
5. Delete the `Passkeys__Origin` line.
6. Add `Proxy__TrustedProxies: 172.16.0.0/12`. That covers the addresses Docker normally uses.
7. Run `docker compose up -d`, then open `https://` and your address on a phone.

Passkeys belong to one web address, so any you made on `localhost` stop working. Sign in with your password and add a new one.

If you use a different proxy, it needs to pass on the `X-Forwarded-For` and `X-Forwarded-Proto` headers. Leave `Content-Encoding` and `Cache-Control` as they are.

## Read scanned invoices and photos

Hortiplanner reads ordinary PDF invoices by itself. To read scans and photos as well, add the invoice reader. It needs about 2 GB more memory. Nothing is sent outside your server.

1. Add this to `compose.yaml`, under `services`. Use the same version as Hortiplanner itself:

```yaml
  ocr:
    image: ghcr.io/jellman86/hortiplanner-ocr:v0.3.0
    restart: unless-stopped
```

2. In the `app` part, add `InvoiceOcr__Url: http://ocr:8081` under `environment`.
3. Run `docker compose up -d`.

## API access and MCP server

Other programs can read and change records through Hortiplanner's API. AI programs can connect through its MCP server, at `/mcp`.

1. Open **Settings** and press **API access**.
2. Type a name, and choose **Read only** or **Read and write**.
3. Press **Create API token**.
4. Copy the token. It isn't shown again.
5. Send it with each request, as `Authorization: Bearer` followed by the token.

> [!IMPORTANT]
> Even a read-only token can see customers, invoices and money. Only give one to a program you trust.

A token can never see or change passwords, staff, nursery settings, or keys for AI, sensors and the map. To stop one working, press **Revoke token** on the same page. Everything it changed is in the change history.

These MCP tools read records: `list_suppliers`, `get_supplier`, `list_plants`, `get_plant`, `list_locations`, `list_purchases`, `get_purchase`, `list_seed_stock`, `get_seed_stock`, `list_lifecycles` and `get_lifecycle`.

These change them, and need **Read and write**:

- `upsert_supplier`, `upload_supplier_logo` and `upsert_plant` add or change suppliers and plants.
- `upload_purchase_receipt` adds the file to a supplier's invoice.
- `set_purchase_line_not_for_nursery` marks something on an invoice as not for the nursery, or puts it back.
- `link_seed_stock_purchase` links a seed packet to the invoice it came on.
- `link_batch_source` links a batch to its seed packet or invoice.
- `update_seed_stock` changes a seed packet. With `syncPurchaseLineQuantity`, it changes the number of packets on the linked invoice too.
- `confirm_seed_balance` records how much seed is left.

## Sign-in limits and security

- Owners need a password of at least 12 characters, and staff at least 8. Common passwords, and ones that contain the person's or nursery's name, are refused.
- Several wrong passwords in a row pause password sign-in for a while. Passkeys and shared-device PINs still work.
- People's names and pictures are only listed on the sign-in screen on devices someone has signed in on before, and on shared devices.
- Changing the mail server, its username or turning off encryption asks for the saved email password again. Changing the shared login's address asks for its secret again.
- Every page is sent with `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN` and `X-Content-Type-Options: nosniff`. With HTTPS, `Strict-Transport-Security` is sent as well. A `Content-Security-Policy-Report-Only` header reports problems without blocking anything.
