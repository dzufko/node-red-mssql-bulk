# node-red-contrib-mssql-bulk

A custom Node-RED node for executing bulk SQL queries against a Microsoft SQL Server database. This node is designed to handle large arrays of SQL statements efficiently by batching them into configurable bulk sizes.

## Features

- Connects to a Microsoft SQL Server instance
- Executes single or bulk SQL queries
- Configurable bulk size for optimized performance
- Returns query results in `msg.payload`
- Displays execution progress via node status

## Installation

This node is distributed via GitHub Releases.