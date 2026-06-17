const { Timestamp } = require("typeorm");
const client = require("../databaseCon");
const { format, parse } = require("date-fns");
const { log } = require("winston");

const trigger_table = "energy_consume";

const getenergydatadynamic_trigger = async (range, table) => {
  try {
    const day_query = `SELECT 
                           ${table.dbTable}_abs as readings,    
                            timestamp::date AS date
                        FROM ${trigger_table}
                        WHERE timestamp >= NOW() - INTERVAL '6 DAY';`;

    const week_query = `SELECT 
                        EXTRACT(YEAR FROM timestamp) AS year,
                        EXTRACT(WEEK FROM timestamp) AS week_number,
                        DATE_TRUNC('week', timestamp) AS date,
                        SUM(${table.dbTable}_abs) AS readings 
                    FROM ${trigger_table}
                    WHERE timestamp >= NOW() - INTERVAL '4 weeks'
                    GROUP BY year, week_number, week_start_date
                    ORDER BY year DESC, week_number DESC;`;

    const combine_query = `select ${table.energy} fom from ${table.dbTable} order by timestamp desc limit 1`;

    let data;
    let result;

    switch (range) {
      case "day":
        result = await client.query(day_query);

        data = {
          range: "day",
          datadg: result.rows,
        };
        break;

      case "week":
        result = await client.query(week_query);

        data = {
          range: "week",
          datadg: result.rows,
        };
        break;

      case "combine":
        result = await client.query(combine_query);
        data = {
          range: "combine",
          datadg: result.rows[0],
        };
        // console.log(data,"in combine");

        break;

      default:
        throw new Error("Invalid range provided.");
    }

    if (range === "combine") {
      // { range: 'combine', datadg: { fom: 2230.16157 } }

      const meterReading=data.datadg.fom
// console.log('====================================');
// console.log(meterReading);
// console.log('====================================');
      return {
        meter_reading:meterReading,
      };
    } else {
      let resultEnergy;
      const formattedData = data.datadg.map((item) => ({
        meter_reading: item.readings,
        timestamp: format(new Date(item.date), "d MMM"), // Directly use the Date object
      }));

      resultEnergy = formattedData.reduce(
        (acc, { meter_reading, timestamp }, index) => {
          acc.meter_reading.push(meter_reading);
          acc.timestamp.push(timestamp);

          return acc;
        },
        { meter_reading: [], timestamp: [] }
      );
      //  console.log(resultEnergy, "resultEnergy");

      return {
        range,
        ...resultEnergy,
      };
    }
  } catch (error) {
    console.error(
      `Error fetching dynamic data from table ${table.dbTable}: `,
      error.message
    );
    throw error;
  }
};



const combineSankey = async (range, table) => {
  try {
    const query = `select ${table.energy} fom from ${table.dbTable} order by timestamp desc limit 1`;

    const result = await client.query(query);
    if (result.rows.length > 0) {
      return result.rows[0]; // Return the first row
    } else {
      return { fom: 0 }; // Return a fallback object if no rows exist
    }
  } catch (error) {
   
      console.error(`Error querying table ${table.dbTable}:`, error.message);
      return { fom: 0 }; // Return a fallback object for other errors
    
  }
};

module.exports = { getenergydatadynamic_trigger, combineSankey };
