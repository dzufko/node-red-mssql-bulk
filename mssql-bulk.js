module.exports = function(RED) {
    function MssqlBulk(config) {
        RED.nodes.createNode(this, config);
        this.server = config.server;
        this.serverPort = config.serverPort;
        this.username = config.username;
        this.password = config.password;
        this.database = config.database;
        this.bulksize = config.bulksize;

        const sql = require('mssql');
        const node = this;

        const sqlConfig = {
            user: node.username,
            password: node.password,
            server: node.server,
            port: parseInt(node.serverPort, 10),
            database: node.database,
            options: {
                encrypt: false,
                trustServerCertificate: true
            }
        };

        let pool;

        async function connectToDb() {
            if (!pool) {
                try {
                    pool = await sql.connect(sqlConfig);
                } catch (err) {
                    node.error("Database connection failed: " + err.message);
                }
            }
            return pool;
        }

        node.on('input', async function(msg) {
            try {
                const db = await connectToDb();
                const queries = msg.payload;
                let results = [];
                let executions = 0;
                if (Array.isArray(queries)) {
                    for (let i = 0; i < queries.length; i += node.bulksize) {
                        const chunk = queries.slice(i, i + node.bulksize);
                        const bulkQuery = chunk.join('; '); // Combine queries with semicolon
                        const result = await db.request().query(bulkQuery);
                        results.push(result.recordset);
                        executions = executions + chunk.length;
                        node.status({ shape: "dot", fill: "grey", text: executions.toString() });
                    }
                    msg.payload = results;
                } else {
                    const result = await db.request().query(queries);
                    msg.payload = result.recordset;
                    node.status({ shape: "dot", fill: "grey", text: "1" });
                }

                node.send(msg);
            } catch (err) {
                node.error("Query failed: " + err.message, msg);
            }
        });
    }

    RED.nodes.registerType("mssql-bulk", MssqlBulk);
};
