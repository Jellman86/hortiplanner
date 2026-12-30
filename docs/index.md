# Hortiplanner guides

Hortiplanner keeps the records for a small plant nursery: what you sow, where it is, what it cost and who bought it. It's made for nurseries in England and Wales. If yours is somewhere else, you can [switch off the UK plant passport parts](setup/configuration.md#turn-parts-on-or-off) and use the rest.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/record-work-desktop-dark.png">
    <img src="images/record-work-desktop-light.png" alt="The first screen in Hortiplanner, with a box for scanning a tray label and buttons for starting new work" width="100%">
  </picture>
</p>

## Which guide do you need?

| If you want to | Read |
| --- | --- |
| Install Hortiplanner and start your first batch | [Getting started](setup/getting-started.md) |
| Record what you do in the nursery each day | [Everyday work](usage/daily-work.md) |
| Add places, staff and jobs, and sort out what the bell shows you | [Running the nursery](usage/running-the-nursery.md) |
| Put in invoices from suppliers, and look after seed, pots and compost | [Buying and the Seed store](usage/purchases-and-seed-stock.md) |
| Make plant passports, or get ready for an inspector | [Plant passports and plant health](usage/plant-passports.md) |
| Print labels, set up a label printer, or see what plants cost | [Printing labels, and what plants cost](usage/printing-and-costs.md) |
| Write invoices for customers, and see how the money is going | [Selling and money](usage/selling-and-money.md) |
| Use Hortiplanner in another language | [Choosing a language](usage/choosing-a-language.md) |
| Change how people sign in, or set up email, sensors or AI help | [Settings](setup/configuration.md) |
| Back up the server, or update to a new version | [Backups and updates](setup/backups-and-updates.md) |

If you're new and somebody else has set Hortiplanner up for you, start with [Everyday work](usage/daily-work.md).

## Where to find things

On a phone, the bar at the bottom has **Record**, **New**, **Production**, **More** and **Settings**. Press **More** to see everything else.

On a computer, everything is in the list down the left side, and **New** is at the top right. Some parts have more than one page. Those pages are in a row under the title.

At the top there's **Search**, and a bell called **Needs a look**. If it's been set up, **Ask Hortiplanner** is there too.

| Part | What's in it | Who sees it |
| --- | --- | --- |
| **Record work** | Scan a tray, start new work, and see what needs doing today. On a phone, it's **Record**. | Everyone |
| **Jobs** | Repeating nursery jobs and yearly reminders, shown on **Record work** when due. | Owner |
| **Production** | Everything you're growing, with **Trays & bulk work** for doing one job on several trays. **Trace a batch** is for the owner. | Everyone |
| **Seed store** | Your seed packets. **Consumables** and **Pot sizes** are for the owner. | Everyone |
| **Plants** | The plants you grow, with photos and notes. **Mother plants** is for the owner. | Everyone |
| **Places** | Greenhouses, tunnels and benches, and what's in them. **Climate** shows the sensors. | Everyone |
| **Selling** | **Trade invoices** and **Customers** | Owner |
| **Buying** | **Supplier invoices** and **Suppliers** | Owner |
| **Plant passports** | **Where we stand**, **Plant health register**, **Treatments list** and **Consignments** | Owner |
| **Money and figures** | **Money**, **Figures** and **Costs to fill in** | Owner |
| **Settings** | **My account**, **Your data and privacy** and **About Hortiplanner** | Everyone |

The owner has more pages in **Settings**:

- For the nursery: **Nursery details**, **Email & alerts**, **Features**, **Map**, **AI assistant**, **Sensors**, **API access** and **Data and backups**.
- For printing: **Printers**, **Label rolls** and **Labels**.
- For people: **Staff**, **Signing in** and **Shared devices**.

If something is missing, the owner may have switched it off under **Features**.

## For people who work on Hortiplanner

- [Product specification](spec.md): every rule and how each part behaves.
- [Change log](../CHANGELOG.md): what's new in each version.
- [Contributing](../CONTRIBUTING.md): how to change the program.
- [Data Protection keys](../src/Hortiplanner.Api/Accounts/README.md): encrypting the keys kept in the database.
- [Licence](../LICENSE): the GNU Affero General Public License, version 3 or later.
