# CRM PRO

A modular, browser-based CRM built with HTML5, CSS3 and Vanilla JavaScript.

## Run
Because the app uses JavaScript modules and fetches JSON locale files, run it through a local HTTP server (not by opening `index.html` directly).

**Python**
```bash
python -m http.server 5500
```
Open `http://localhost:5500`.

**VS Code**: install/use Live Server, right-click `index.html`, then choose **Open with Live Server**.

## Included
- Persian, English and Arabic interface with runtime RTL/LTR switching
- Light and dark themes
- Dashboard KPIs and Chart.js charts computed from saved records
- CRUD forms for customers, deals, tasks, activities and products
- Search, status filtering, sorting-ready table structure and pagination
- Duplicate email/phone checks for customers
- CSV export, JSON backup and restore support
- Responsive sidebar and layouts
- Seed records for testing

## Data
The initial version stores data in browser `localStorage` under `crmpro_db_v1`. Data is local to the browser profile and device. Clearing browser storage removes it, so export backups regularly. This client-side version is not a secure multi-user production system; connect a backend and database before using real customer information.

## External assets
Chart.js, Font Awesome and web fonts are loaded from CDNs; an internet connection is needed for those assets. Core data management runs locally.
