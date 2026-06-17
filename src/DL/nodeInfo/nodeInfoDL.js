const client = require("../../DL/databaseCon");

const getNodeInfoData = async () => {
  try {
        const query = `SELECT distinct n.*, t.type
    FROM node_info n
    JOIN table_config t
    ON n.node_mac = t.node_mac
    ORDER BY n.node_name ASC;
    `;
    const result = await client.query(query);
    if (result.rows.length > 0) {
      return { status: 200, data: result.rows };
    } else {
      return { status: 404, data: [] };
    }
  } catch (error) {
    console.error("Error fetching node_info data from DL:", error.message);
    throw error;
  }
};

const getNodeParameters = async (node_mac) => {
  try {
    const query = `SELECT distinct *
    FROM table_config tc
    JOIN table_config_range tcr 
    ON tc.name_of_table = tcr.name_of_table
    WHERE tc.node_mac = $1 
    ;`;
    const results = await client.query(query, [node_mac]);
    if (results.rows.length > 0) {
      return { status: 200, results: results.rows };
    } else {
      return { status: 404, results: results.rows };
    }
  } catch (error) {
    throw error;
  }
};

const getAllMeters = async () => {
  try {
    const query = `SELECT * FROM table_config t join node_info n ON t.node_mac = n.node_mac`;
    const results = await client.query(query);
    if (results.rows.length > 0) {
      return { status: 200, results: results.rows };
    } else {
      return { status: 404, results: results.rows };
    }
  } catch (error) {
    throw error;
  }
};

const getAllFloors = async () => {
  try {
    const query = `SELECT floor FROM node_info`;
    const results = await client.query(query);
    if (results.rows.length > 0) {
      const floor = [...new Set(results?.rows.map((row) => row.floor))];
      return { status: 200, results: floor };
    } else {
      return { status: 404, results: results.rows };
    }
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getNodeInfoData,
  getNodeParameters,
  getAllMeters,getAllFloors
};
