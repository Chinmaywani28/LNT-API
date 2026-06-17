const client = require("../databaseCon");
const dateservice = require("../../BL/dateprocess");

const getEmailLog = async (parameter) => {
  try {
    const query =
      "SELECT * FROM public.email_log WHERE parameter = $1 ORDER BY timestamp DESC LIMIT 1";
    const result = await client.query(query,[parameter]);
    const data = result.rows;
    const formattedData = data.map((item) => ({
      email: item.email,
      timestamp: item.timestamp,
      msebPower: item.mseb_power,
      parameter : item.parameter
    }));
    return formattedData;
  } catch (error) {
    console.error("Error fetching data from DL :", error.message);
    throw error;
  }
};

const createEmailLog = async (email, msebPower) => {
  try {
    const currentTimeUTC = dateservice.formatDateTime(new Date());
    if (msebPower?.alertType) {
      const query =
        "INSERT INTO public.email_log(email,timestamp, mseb_power, parameter) VALUES ($1, $2, $3, $4)";
      const result = await client.query(query, [
        email,
        currentTimeUTC,
        msebPower?.criticalPower,
        msebPower?.alertType+'/'+msebPower?.region,
      ]);
      if (result.rowCount > 0) {
        return "Log Created Successfully";
      } else {
        return "Log Creation Failed";
      }
    }
 
    const power = parseInt(msebPower);
    const query =
      "INSERT INTO public.email_log(email, timestamp, mseb_power) VALUES ($1, $2, $3)";

    const result = await client.query(query, [email, currentTimeUTC, power]);

    if (result.rowCount > 0) {
      return "Log Created Successfully";
    } else {
      return "Log Creation Failed";
    }
  } catch (error) {
    console.error("Error creating email log from DL :", error.message);
    throw error;
  }
};

module.exports = {
  createEmailLog,
  getEmailLog,
};
