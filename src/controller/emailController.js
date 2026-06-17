const express = require("express");
const router = express.Router();
const mailservice = require("../BL/mail");
const logger = require("../logger");

router.post("/criticalPower", async (req, res) => {
  try {
    const criticalObj  = req.body;
    logger.info(
      `Handling /criticalPower with params: ${criticalObj}}`
    );
    
    if (criticalObj) {
      const response = await mailservice.criticalPower(criticalObj); 
    }
    res.send("Hello, we are in the criticalPower router!");
  } catch (error) {
    console.error("Error fetching critical power data", error);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
