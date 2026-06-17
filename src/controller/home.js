// home.js
const express = require("express");
const router = express.Router();
const dataService = require("../DL/databseServices");

router.get("/", (req, res) => {
  res.send("Hello, we are in the home router!");
  dataService.getdata();
});

module.exports = router;
