# AeroBase MRO Portal - Functional Specification

## 1. Overview
The **AeroBase MRO Portal** is a role-based web application designed to facilitate collaboration between an MRO (Maintenance, Repair, and Overhaul) provider and its airline customers. The portal provides real-time visibility into fleet maintenance status, non-routine findings, action items, customer-provided materials, contract cap utilization, and invoicing.

## 2. User Roles & Access
The portal supports two distinct views based on the user's role:
- **MRO Admin:** Internal staff working for AeroBase MRO. They have visibility across all customers but can filter the dashboard to view data for a specific airline (e.g., Global Airways, Nova Airlines, Horizon Air, AeroBase Cargo). MRO Admins are responsible for managing work packages, raising non-routines, providing initial MRO approvals, and responding to invoice challenges.
- **Customer:** Airline representatives (e.g., Global Airways fleet managers). They only have visibility into their own fleet's data. Customers are responsible for reviewing and approving non-routines, tracking their materials, reviewing invoices, and monitoring aircraft maintenance progress.

## 3. Key Modules & Functionalities

### 3.1 Dashboard (Home)
The Dashboard serves as the central hub for operational awareness.
- **KPI Summary Cards:** Quick metrics for Work Packages (WPs) in Maintenance, Delayed WPs, Open Non-Routines, Pending Actions, and Customer Materials (Received vs. Awaiting).
- **Fleet Status Overview:** Lists aircraft currently undergoing maintenance, displaying Tail Number, MSN, current check type, overall progress percentage, estimated completion days, and operational status (ON TRACK vs. DELAYED).
- **Operational Alerts:** A feed of critical and warning alerts (e.g., schedule delays, cap limits reached, passed ETAs). MRO Admins can toggle alerts to be visible to the customer.
- **Pending Review Invoices:** Highlights invoices requiring immediate attention (Overdue or Pending Approval).
- **Operational Notes:** A collaborative, general-purpose scratchpad for high-level updates. Both MRO and Customers can add notes.

### 3.2 Work Packages
Detailed tracking of scheduled maintenance events.
- **List View:** Displays all active work packages with progress bars, status, location, and key dates.
- **Detail View:** Provides a deep dive into a specific WP, including:
  - **Schedule & Progress:** Start date, scheduled end date, delay impact.
  - **Contract Caps:** Real-time utilization of negotiated material and labor caps (e.g., "Airframe Structural Work"). Visual indicators (progress bars) show when caps are nearing limits or exceeded.
  - **Non-Routines Summary:** A breakdown of NRs associated with the WP.

### 3.3 Non-Routines (NRs)
Management of unexpected findings during scheduled maintenance.
- **NR Discovery & Details:** Tracks what was found, during which task, estimated cost (labor + parts), and schedule impact.
- **Dual Approval Workflow:** 
  - NRs often require both MRO internal approval and subsequent Customer approval.
  - **Action Buttons (Approve/Reject):** Available exclusively for NRs in "Open" or "In Work" execution states.
  - **Auto-Approval:** NRs that do not exceed contract caps are automatically marked as Approved.
- **Cost Breakdown:** Detailed itemization of parts required and labor hours/rates. MRO Admins can adjust labor hour estimates before finalizing their approval.

### 3.4 Customer Materials
Tracking of parts and components that the airline is responsible for providing to the MRO.
- **Status Tracking:** Tracks items as "Awaiting" or "Received".
- **Date Management:** Compares Expected Time of Arrival (ETA) against the Required Date to highlight potential schedule risks.
- **Fulfillment Methods:** Indicates how the part is being supplied (e.g., Drop Ship, On Aircraft).

### 3.5 Action Center
A consolidated inbox for tasks requiring user input.
- **Dynamic Task List:** Aggregates pending NR approvals, invoice reviews, and material restock alerts into a single actionable list.
- **Prioritization:** Tasks are color-coded by priority (Critical, High, Medium, Low) and sorted by due date.

### 3.6 Invoices & Financials
Streamlined billing workflow for maintenance events.
- **Invoice Statuses:** Draft, Pending Approval, Challenged, Approved, Paid.
- **Challenge Workflow:** Customers can "Challenge" an invoice if they spot discrepancies (e.g., pricing issues on specific lines). MRO Admins can then review the challenge, add notes, and "Respond to Challenge".
- **Currency:** All financial figures are displayed in Japanese Yen (¥).

## 4. Technical Constraints (Prototype Scope)
- **Frontend Only:** This is a UI/UX prototype built with React and Tailwind CSS.
- **Mock Data:** All data (aircraft, NRs, invoices) is generated locally in the browser memory (`mockData.ts`) to simulate a live database environment. No backend database is connected.
- **Data Persistence:** Changes (like approvals or notes) are stored in memory and will reset if the application is fully reloaded.