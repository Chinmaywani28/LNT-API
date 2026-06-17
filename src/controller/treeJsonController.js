const express = require("express");
const router = express.Router();
// const TreeService = require("../DL/treejson/service");
const logger = require("../logger");
const TreeStructureService = require("../DL/treejson/custom.json");
const TreeService = require("../DL/treejson/service");

router.get("/tree_data", async (req, res) => {
  try {
    const { userId } = req.query;
    logger.info(`Fetching custom tree for userId : ${userId}`);
    const result = await TreeService.getLocationsByUserId(userId);
    if (result.status === 200) {
      res
        .status(200)
        .json({
          message: "custom tree fetched successfully",
          result: result.data,
        });
    } else {
      res.status(204).json({ message: "No Data Found", result: result.data });
    }
  } catch (error) {
    logger.error("Error fetching Tree data:", error);
    res.status(500).json({ error: "Failed to fetch Tree data" });
  }
});

router.post("/tree_dataUpdate", async (req, res) => {
  try {
    const updatedTreeData = req.body;
    if (!updatedTreeData || typeof updatedTreeData !== "object") {
      return res
        .status(409)
        .json({ error: "Invalid or missing data in request body" });
    }

    const { location, userId } = updatedTreeData;

    const result = await TreeService.addNewLocation(location, userId);
    console.log(result);
    
    if (result.status === 201) {
      res.status(201).json({
        message: result.message,
      });
    } 
    else {
      res.status(409).json({
        message: "Failed To Add New Tree Location",
      });
    }
  } catch (error) {
    console.error("Error updating tree data:", error);
    res.status(500).json({ error: "Failed to update tree data" });
  }
});

router.post("/tree_dataDelete", async (req, res) => {
  try {
    const deleteTreeData = req.body;

    console.log(deleteTreeData);
    

    if (!deleteTreeData || typeof deleteTreeData !== "object") {
      return res
        .status(400)
        .json({ error: "Invalid or missing data in request body" });
    }

    const { location, userId } = deleteTreeData;

    if (!location || !userId) {
      return res.status(400).json({
        error: "Missing required fields: location, userId",
      });
    }

    const result = await TreeService.deleteLocation(location, userId);

    if (result.status === 200) {
      res.status(200).json({
        message: result.message,
      });
    } 
    else {
      res.status(204).json({
        // message: "Failed To Add New Tree Location",
        message: result.message,
      });
    }
  } catch (error) {
    console.error("Error deleting tree data:", error);
    res.status(500).json({ error: "Failed to delete tree data" });
  }
});

module.exports = router;
