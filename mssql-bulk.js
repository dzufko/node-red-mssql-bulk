module.exports = function(RED) {
    function MssqlBulk(config) {
        RED.nodes.createNode(this, config);
        this.server = config.server;
        this.serverPort = config.serverPort;
        this.username = config.username;
        this.password = config.password;
        this.database = config.database;
        this.bulksize = parseInt(config.bulksize, 10) || 100;
        this.groupsize = parseInt(config.groupsize, 10) || 1;
        this.separator = config.separator || ";";
        this.gprefix = config.gprefix || "";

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

        let pool = null;

        async function connectToDb() {
            if (!pool) {
                try {
                    pool = await sql.connect(sqlConfig);
                } catch (err) {
                    node.error("Database connection failed: " + err.message);
                    throw err;
                }
            }
            return pool;
        }

        node.on('input', async function(msg) {
            try {
                const db = await connectToDb();

                
                let queries = [];
                
                if (Array.isArray(msg.payload)) {
                    queries = msg.payload;
                }else{
                    queries.push(msg.payload);
                }

                // Build bulk queries with rowCount
                let bulkQueries = [];
                let currentBatch = [];

                if (!Array.isArray(queries) || queries.length === 0) {
                    msg.payload = [];
                    msg.payload.push(queries);
                }

                for (let i = 0; i < queries.length; i++) {
                    currentBatch.push(queries[i]);

                    if (currentBatch.length >= node.bulksize || currentBatch.length >= 1000) {
                        bulkQueries.push({
                            query: node.gprefix + currentBatch.join(node.separator),
                            rowCount: currentBatch.length
                        });
                        currentBatch = [];
                    }
                }

                if (currentBatch.length > 0) {
                    bulkQueries.push({
                        query: node.gprefix + currentBatch.join(node.separator),
                        rowCount: currentBatch.length
                    });
                }

                // Execute in groups of 100 bulk inserts joined with ";"
                const groupSize = node.groupsize;
                let results = [];
                let executions = 0;

                for (let i = 0; i < bulkQueries.length; i += groupSize) {
                    const group = bulkQueries.slice(i, i + groupSize);
                    const finalQuery = group.map(b => b.query).join(";") + ";";

                    const result = await db.request().query(finalQuery);
                    results.push(result.recordset);

                    // Correct execution count
                    executions += group.reduce((sum, b) => sum + b.rowCount, 0);
                    node.status({ shape: "dot", fill: "grey", text: "" + executions });
                }

                msg.payload = results;

                if (pool) {
                    await pool.close();
                    pool = null;
                }

                node.send(msg);

            } catch (err) {
                node.error("Query failed: " + err.message, msg);
                if (pool) {
                    await pool.close();
                    pool = null;
                }
            }
        });
    }

    RED.nodes.registerType("mssql-bulk", MssqlBulk);
};