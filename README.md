# node-red-contrib-mssql-bulk

A custom Node-RED node for executing **bulk SQL queries** against a Microsoft SQL Server database. This node is designed to handle large arrays of SQL statements efficiently by batching them into configurable bulk sizes, while also supporting single query execution.

---

## Features

- Connects to a Microsoft SQL Server instance
- Executes **single** or **bulk SQL queries**
- Configurable **bulk size** and **group size** for optimized performance
- Supports **multiple SQL queries** in a single payload
- Accepts payloads as **array** or **string**
- Handles SQL Server 1000-row limit automatically for bulk inserts
- Returns query results in `msg.payload`
- Displays execution progress via node status

---

## Installation

Install the node in your Node-RED environment:

```bash
cd ~/.node-red
npm install path-to-your-node-folder