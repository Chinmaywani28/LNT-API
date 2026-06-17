const express = require("express");
const router = express.Router();
const graphDataService = require("../DL/Graphdata.Service/graphdata.service");
const logger = require("../logger");
const trigeer_service=require("../DL/energyMeterDL.js/trigger_energy_service");
const db = require("../DL/databaseCon");

// router.use((req, res, next) => {
//   logger.info(`Incoming request: ${req.method} ${req.originalUrl}`);
//   next();
// });

router.get("/getEnergyDataDynamicallSpecificTable", async (req, res) => {
  try {
    const { range, meterConfig } = req.query;
    // logger.info(
    //   `Handling /getEnergyDataDynamicallSpecificTable with params: range=${range}, meterConfig=${JSON.stringify(
    //     meterConfig
    //   )}`
    // );
 
    // console.log('====================================');
    // console.log(meterConfig);
    // console.log('====================================');
    
    const dataRes = await trigeer_service.getenergydatadynamic_trigger(range, meterConfig);
    const rangeRes = await graphDataService.getRangeIndivisualDevice(meterConfig.dbTable);
   console.log(dataRes,'res',rangeRes);
   
    const responseData = {
      range,
      ...dataRes,
      ...rangeRes.data[0],
    };
   
    // console.log('====================================');
    // console.log(responseData);
    // console.log('====================================');

    res.status(200).json({...responseData });

  } catch (error) {

    logger.error(`Error fetching in specific table data: ${error.message}`);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/getDeviceInfoIndivisualDeviceCurrent", async (req, res) => {
  try {
    const { range, meterConfig } = req.query;

    // logger.info(
    //   `Handling /getDeviceInfoIndivisualDeviceCurrent with params: range=${range}, meterConfig=${JSON.stringify(
    //     meterConfig
    //   )}`
    // )
    
    
    const rangeRes = await graphDataService.getRangeIndivisualDevice(
      meterConfig.dbTable
    );
    const dataRes = await graphDataService.getDeviceInfoIndivisualDeviceCurrent(
      range,
      meterConfig
    );
    if (dataRes.status === 200) {
      const responseData = {
        ...dataRes.data,
        ...rangeRes,
      };
      res.status(200).json({ data: responseData });
    } else {
      res.status(404).json({});
    }
  } catch (error) {
    logger.error(
      `Error fetching in specific table humidity info: ${error}`
    );
    res.status(500).json({ error: "Internal Server Error" });
  }
});


router.get("/getDeviceInfoIndivisualDevicelive", async (req, res) => {
  try {
    const { range, meterConfig } = req.query;
    //  console.log(range,meterConfig);
    const rangeRes = await graphDataService.getRangeIndivisualDevice(
      meterConfig.dbTable
    );
    const dataRes = await graphDataService.getDeviceInfoIndivisualDevicelive_noviews(
      range,
      meterConfig
    );

    console.log(rangeRes,dataRes);
    
    
    if (dataRes.status === 200) {
      const responseData = {
        ...dataRes.data,
        ...(rangeRes?.data?.[0] ?? {}),
      };
    
      res.status(200).json({ data: responseData });
    } else {
      res.status(404).json({});
    }
  } catch (error) {
    logger.error(
      `Error fetching in specific table humidity info: ${error.message}`
    );
    res.status(500).json({ error: "Internal Server Error" });
  }
});


router.get("/getCombineInfoIndivisualDeviceCurrent", async (req, res) => {
  try {
    const tableNamesArray = ["floor4_temp", "floor5_temp", "floor6_temp"];

    const responseData =graphDataService.extractDataFromTables(tableNamesArray);
    res.status(200).json({ data: responseData });
  } catch (error) {
    logger.error(
      `Error fetching in specific table humidity info: ${error.message}`
    );
    res.status(500).json({ error: "Internal Server Error" });
  }
});



router.get("/getDeviceCombineIndivisualDeviceCurrent", async (req, res) => {
  try {
    const { range, meterConfig } = req.query;
    logger.info(
      `Handling /getDeviceCombineIndivisualDeviceCurrent with params: range=${range}, meterConfig=${JSON.stringify(
        meterConfig
      )}`
    );

    const dataResponses = await Promise.all(
      meterConfig.map(async ({ meterConfig }) => {
        return await graphDataService.getDeviceInfoIndivisualDeviceCurrent(
          range,
          meterConfig
        );
      })
    );

    const modifiedData = dataResponses.map((item) => {
      const { datarange, ...rest } = item; // Destructure datarange and keep the rest of the object
      return rest; // Return the object without datarange
    });
    let dataReading = [];  // Initialize an empty array for storing sums at each index
    let timestamp = [];    // Initialize an empty array for timestamps if needed

    // Assuming 'modifiedData' is the array of objects
    for (let i = 0; i < modifiedData.length; i++) {
      // Access the 'data' object that contains 'meter_reading' and 'timestamp'
      const { meter_reading, timestamp: currentTimestamps } = modifiedData[i].data;

      // Sum meter_reading values across multiple objects
      for (let j = 0; j < meter_reading.length; j++) {
        // Initialize dataReading[j] if it hasn't been initialized yet
        if (!dataReading[j]) {
          dataReading[j] = 0;
        }
        // Add the current meter_reading value to the running total at index j
        dataReading[j] += meter_reading[j];
      }

      // Store timestamps only if they haven't been stored yet
      for (let j = 0; j < currentTimestamps.length; j++) {
        if (!timestamp[j]) {
          timestamp[j] = currentTimestamps[j];
        }
      }
    }

    console.log(meterConfig);
    
    let meter_reading = dataReading
    // Prepare the final response data
    const responseData = {
      meter_reading,
      timestamp,
      min_power: 1,
      max_power: 50,
      critical_power: 35,
      meter_name : meterConfig.meter_name
    };

    // Log the final data to verify
    // if (dataRes.status === 200) {
    //   const responseData = {
    //     ...dataRes.data,
    //     ...rangeRes.data[0],
    //   };
    res.status(200).json({ data: responseData });

  } catch (error) {
    logger.error(
      `Error fetching in specific table humidity info: ${error.message}`
    );
    res.status(500).json({ error: "Internal Server Error" });
  }
});






//combile from trigger energy_consume
router.get("/getEnergyDataCombineDynamicallSpecificTable", async (req, res) => {
  try {
    const { range, meterConfig } = req.query;
    // logger.info(
    //   `Handling /getEnergyDataCombineDynamicallSpecificTable with params: range=${range}, meterConfig=${JSON.stringify(
    //     meterConfig
    //   )}`
    // );
// console.log('====================================');
// console.log();
// console.log('====================================');
    const dataResponses = await Promise.all(
      meterConfig.map(async ({ meterConfig }) => {
        return await trigeer_service.getenergydatadynamic_trigger(range, meterConfig);
      })
    );

    const modifiedData = dataResponses.map((item) => {
      const { datarange, ...rest } = item;
      return rest;
    });

    let dataReading = [];
    let timestamp = [];

    for (let i = 0; i < modifiedData.length; i++) {
      for (let j = 0; j < modifiedData[i].meter_reading.length; j++) {

        if (!dataReading[j]) {
          dataReading[j] = 0;
        }

        dataReading[j] += modifiedData[i].meter_reading[j];
      }


      for (let j = 0; j < modifiedData[i].timestamp.length; j++) {
        if (!timestamp[j]) {
          timestamp[j] = modifiedData[i].timestamp[j];
        }
      }
    }
    let meter_reading = dataReading
    const responseData = {

      meter_reading,
      timestamp,
      min_energy: 1,
      max_energy: 250,
      critical_energy: 400
    };
    res.status(200).json({ data: responseData });
  } catch (error) {

    res.status(500).json({ error: "Internal Server Error" });
  }
});


//this is for sankey chart method
router.get("/getEnergyDataCombineDynamicallSpecificTable_sankey", async (req, res) => {
  try {
    const { range, meterConfig } = req.query;
  
    // logger.info(
    //   `Handling /getEnergyDataCombineDynamicallSpecificTable_Sankey with params: range=${range}, meterConfig=${JSON.stringify(
    //     meterConfig
    //   )}`
    // );

    const dataResponses = await Promise.all(
      meterConfig.map(async ({ meterConfig }) => {

        return await trigeer_service.combineSankey(range, meterConfig);
      })
    );
     
    let Datasum = 0;
    dataResponses.map((item)=>{
      Datasum+=item.fom
    })

    res.status(200).json({ data: Datasum });
  } catch (error) {

    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ---------------- MONTHLY HEATMAP days wise(DAILY AVG PER SENSOR) ----------------
router.get("/getMonthlyHeatmap", async (req, res) => {
  try {
    let inputMonth = req.query.month;

    // Auto pick latest month if not provided
    if (!inputMonth) {
      const m = await db.query(`
        SELECT to_char(MAX(time), 'YYYY-MM') AS month
        FROM temperature_hourly_ag
      `);
      inputMonth = m.rows[0].month;
    }

    const result = await db.query(
      `
      SELECT *
      FROM public.temperature_hourly_ag
      WHERE to_char(time, 'YYYY-MM') = $1
      `,
      [inputMonth]
    );

    const rows = result.rows;

    if (!rows.length) {
      return res.json({ xAxis: [], yAxis: [], values: [] });
    }

    //  sensors (columns)
    const sensors = Object.keys(rows[0]).filter(c => c !== "time");

    //  group by day
    const dayMap = {};

    rows.forEach(row => {
      const day = new Date(row.time).getDate(); // 1–31

      if (!dayMap[day]) {
        dayMap[day] = {};
        sensors.forEach(s => (dayMap[day][s] = []));
      }

      sensors.forEach(sensor => {
        if (row[sensor] !== null) {
          dayMap[day][sensor].push(Number(row[sensor]));
        }
      });
    });

    const days = Object.keys(dayMap).map(Number).sort((a, b) => a - b);

    const values = [];

    days.forEach((day, xIndex) => {
      sensors.forEach((sensor, yIndex) => {
        const arr = dayMap[day][sensor];

        const avg =
          arr.length > 0
            ? arr.reduce((a, b) => a + b, 0) / arr.length
            : 0;

        values.push([
          xIndex,
          yIndex,
          Number(avg.toFixed(2))
        ]);
      });
    });

    res.json({
      success: true,
      month: inputMonth,
      xAxis: days,
      yAxis: sensors,
      values
    });

  } catch (err) {
    console.error("Monthly AVG Heatmap error:", err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});


module.exports = router;
