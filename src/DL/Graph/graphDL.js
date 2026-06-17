const client = require("../../DL/databaseCon");
const logger = require("../../logger");

const getCompleteGraphConfig = async (userId, componentMap, floorKey) => {
  try {
    logger.info(
      `Fetching complete graph config for userId: ${userId}, componentMap: ${componentMap}, floorKey: ${floorKey}`
    );

    let query;
    let queryParams = [];

    if (floorKey === "Custom Flooring") {
      query = `
        SELECT *
        FROM graph_updated g
        JOIN table_config t ON t.node_mac = g.table_config_id
        WHERE g.user_id = $1
          AND g.component = $2;
      `;
      queryParams = [userId, componentMap];
    } else {
      query = `
        SELECT *
        FROM graph_updated g
        JOIN table_config t ON t.node_mac = g.table_config_id
        WHERE g.component = $1;
      `;
      queryParams = [floorKey.trim()];
    }

    const result = await client.query(query, queryParams);
    console.log(floorKey);
    
    if (result.rows.length > 0) {
      return { status: 200, result: result.rows };
    }

    return {
      status: 204,
      message: `No Graphs found: ${componentMap}`,
      result: null
    };

  } catch (error) {
    logger.error(`Error fetching graph config: ${error.message}`);
    return { status: 500, error: "Internal Server Error" };
  }
};

const addGraphConfig = async (configData) => {
  try {
    logger.info(`Inserting graph config: ${JSON.stringify(configData)}`);

    const {
      userId,
      gadgetType,
      chartType,
      meter,
      componentType,
      timePeriod,
    } = configData;

    const query = `
        INSERT INTO graph_updated(chart_type, gadget_type, table_config_id, user_id,component,time_period)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
      `;
    const values = [
      chartType,
      gadgetType,
      meter,
      userId,
      componentType,
      timePeriod,
    ];

    const result = await client.query(query, values);

    if (result.rowCount > 0) {
      logger.info("Graph config insertion success");
      return { status: 200, result: result.rows[0] };
    } else {
      logger.warn("Graph config insertion failed");
      return { status: 409, result: null };
    }
  } catch (error) {
    logger.error(`Error inserting graph config - ${error.message}`);
    return { status: 500, error: "Internal server error" };
  }
};

const deleteGraphConfig = async (graph_id) => {
  try {
    logger.info(`Deleting graph config with id: ${graph_id}`);

    const query = `DELETE FROM graph_updated g WHERE g.graph_id = $1`;
    const result = await client.query(query, [graph_id]);

    if (result.rowCount > 0) {
      logger.info(`Graph config deletion success for id: ${graph_id}`);
      return { status: 200, result: result.rows[0] };
    } else {
      logger.warn(`Graph config deletion failed for id: ${graph_id}`);
      return { status: 404, result: null };
    }
  } catch (error) {
    logger.error(
      `Error deleting graph config with id: ${graph_id} - ${error.message}`
    );
    return { status: 500, error: "Internal server error" };
  }
};

module.exports = {
  addGraphConfig,
  getCompleteGraphConfig,
  deleteGraphConfig,
};