# HIGHGRIPSOCKS ERP

Responsive React frontend prototype for a socks manufacturing ERP. It brings customer, purchasing, inventory, production, workforce, finance, and dispatch workflows into one workspace.

## Features

- Register and sign in to the prototype UI.
- Main factory dashboard with workspace cards, order and production summaries, yarn stock, and dispatch readiness.
- Module dashboards with quick links to their forms, status summaries, and recent records.
- Responsive sidebar navigation with expandable module submenus, desktop collapse, and a mobile menu.
- Responsive forms and dashboard cards. Form fields stack on smaller screens; wide tables can scroll horizontally.
- In-session create, edit, and delete flows for supported records. Dashboard metrics update from these records.

## Modules

| Module | Main screens |
| --- | --- |
| Customer Management | Customer details and sample images |
| Yarn Purchase | Vendor, yarn, and purchase information |
| Designer | Client/order details, sample and design uploads, design status |
| Store Management | Yarn stock updates and incoming quantity checks |
| Manager | Customer-wise yarn assignment, daily yarn issue, yarn return |
| Production Management | Production count, yarn requirement, yarn return, production update |
| Order Management | Machine allocation, work tracking, order status |
| Linking Manager | Order quantity, quality check, linking process, status update |
| Printing Manager | Print paste quantity, printing status, size-wise allocation (XXS–5XL) |
| Packing Manager | Quality check, packing details, packing status |
| Dispatch Manager | Customer, product, and courier/dispatch details |
| Accountant | Expenses, customers, invoices, purchases, products, yarn, journey entries, employees, attendance, salary, reports |
| Part Time Management | Employee details, working time, attendance, salary calculation |
| Daily Work Management | Work planning and task allocation |

## Tech stack

- React 18
- Vite 6
- lucide-react icons
- CSS (module-specific stylesheets and responsive breakpoints)

## Project layout

```text
HighGripSocks/
├── README.md
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── main.jsx
        ├── styles.css
        └── pages/
            ├── LoginPage.jsx
            ├── Dashboard.jsx
            ├── *Management.jsx
            └── *management.css
```

`main.jsx` starts the app at `LoginPage`. After prototype sign-in, `Dashboard.jsx` owns the main navigation and in-memory records, and renders the selected module. Each module component contains its own dashboard/forms and uses its companion CSS file.

## Requirements

- Node.js and npm installed.
- Run commands from the `frontend` folder.

## Commands

Install dependencies:

```powershell
cd frontend
npm install
```

Start the Vite development server:

```powershell
npm run dev
```

Create a production build:

```powershell
npm run build
```

Preview the production build locally (run after `npm run build`):

```powershell
npm run preview
```

## Prototype scope and next steps

This repository currently contains the frontend prototype. Registration, authentication, and operational records are held in React memory for the current page session; refreshing or reopening the app clears them. There is no backend/API or database configured yet. The UI does not provide production-grade authentication or server-side role permissions. Invoice PDF generation, actual WhatsApp delivery, and durable file upload also need service integrations before real operational use.

For a production ERP, the next step is to connect an API and database, persist users and records, enforce role-based access on the server, and add durable document storage and invoice/messaging integrations.
