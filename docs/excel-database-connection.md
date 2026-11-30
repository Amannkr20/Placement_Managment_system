# Connecting Microsoft Excel Live to MySQL Database

This guide explains how to connect Microsoft Excel directly to your project's MySQL database (`placement_db`) so that whenever data is added, modified, or removed, your Excel sheet reflects the updates.

---

## 📋 Prerequisites
1. **MySQL Database Running**: Ensure your MySQL server is running (default port `3306`).
2. **MySQL Connector/ODBC Driver** (Free from Oracle):
   - **Windows**: Download and install the [MySQL Connector/ODBC](https://dev.mysql.com/downloads/connector/odbc/) (choose 64-bit to match 64-bit Office/Excel).
   - **Mac**: Excel on macOS uses the MySQL ODBC Driver or native Power Query connector (Excel for Microsoft 365).

---

## 🚀 Option 1: Native Power Query (Direct MySQL Connection)

If using modern Microsoft Excel (Excel 2016 / 2019 / 2021 / Microsoft 365):

1. Open **Microsoft Excel** and create a new blank workbook.
2. Go to the top ribbon: **Data** > **Get Data** > **From Database** > **From MySQL Database**.
3. In the dialog:
   - **Server**: `localhost` (or `127.0.0.1:3306`)
   - **Database**: `placement_db`
   - Click **OK**.
4. When prompted for credentials:
   - Select **Database** tab on the left.
   - Enter your MySQL User (e.g., `root`) and Password.
   - Set level to `localhost`. Click **Connect**.
5. In the **Navigator** window:
   - Check **"Select multiple items"**.
   - Select the tables you want:
     - `students`
     - `companies`
     - `jobs`
     - `applications`
     - `placements`
     - *(Optional views: `vw_student_placements`, `vw_company_stats`, etc.)*
   - Click **Load** (or **Load To...** > **Table** in separate worksheets).

---

## 🔄 Setting Auto-Refresh When Data is Added or Removed

To make sure your Excel sheet stays synchronized whenever rows are added, updated, or deleted in the database:

1. In Excel, go to the **Data** tab.
2. Click **Queries & Connections** (opens the side panel showing all loaded tables).
3. Right-click any query (e.g., `students`) and select **Properties**.
4. Under the **Usage** tab:
   - Check **"Refresh every [ X ] minutes"** (e.g. set to `1` or `5` minutes).
   - Check **"Refresh data when opening the file"**.
   - *(Optional)* Check **"Enable background refresh"**.
5. Repeat for each table query or click **Data** > **Refresh All** anytime to immediately pull the latest data.

---

## 🛠️ Option 2: Connecting via ODBC DSN (Universal Method)

If "From MySQL Database" is not directly visible in your Excel build:

1. Open **ODBC Data Sources (64-bit)** on your computer.
2. Under **User DSN** or **System DSN**, click **Add...**.
3. Choose **MySQL ODBC 8.x Unicode Driver** and click **Finish**.
4. Fill in:
   - **Data Source Name (DSN)**: `PlacementDB`
   - **TCP/IP Server**: `localhost` (Port: `3306`)
   - **User**: `root`
   - **Password**: *(your password)*
   - **Database**: `placement_db`
5. Click **Test** to ensure connection succeeds, then click **OK**.
6. In Excel:
   - **Data** > **Get Data** > **From Other Sources** > **From ODBC**.
   - Select `PlacementDB`, choose your tables, and load them into worksheets!
