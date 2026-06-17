const express = require("express");
const router = express.Router();
const imageService=require("../DL/image/imageService")

// Define the route for fetching the image based on floorId

router.get("/getImage", async (req, res) => {
  try {
    const { floorId } = req.query;  // Get floorId from the query parameters
    // console.log(floorId, "okokokokokk");

    const result = await imageService.ImageForFloorSpecific(floorId);  // Fetch the base64 image data from the service

    if (result) {
      // If the image is found, send it back as a JSON response
      res.status(200).json({ image: result });
    } else {
      // If no image is found, send a 404 response
      res.status(404).json({ message: 'Image not found for the specified floor' });
    }
  } catch (error) {
    console.error("Error fetching image:", error);
    res.status(500).json({ error: "Failed to fetch image" });  // Send a 500 error response
  }
});


// router.get('/hello',(req, res) => {
//     res.send('Hello World!')
// })
  router.post("/saveOrupdateImage", async (req, res) => {
    try {
      // Get floorId from the URL parameters
      const { imageData ,floorId} = req.body;  // Get base64 image data from the request body
    console.log(imageData);
    
      if (!imageData) {
        return res.status(400).json({ message: 'Image data is required' });
      }
      
      const result = await imageService.saveOrUpdateImageForFloor(floorId, imageData);  // Save the image in the database
      
      if (result) {
        // If the image is saved successfully, send a success response
        res.status(200).json({ message: 'Image saved successfully' });
      } else {
        // If saving the image fails, send a 500 error response
        res.status(500).json({ message: 'Failed to save the image' });
      }
    } catch (error) {
      logger.error("Error saving image:", error);  // Log the error
      res.status(500).json({ error: "Failed to save image" });  // Send a 500 error response
    }
  });
//   router.post("/:floorId", async (req, res) => {
//     try {
//       const { floorId } = req.params;  // Get floorId from the URL parameters
//       const { image } = req.body;  // Get base64 image data from the request body
      
//       if (!image) {
//         return res.status(400).json({ message: 'Image data is required' });
//       }
      
//       const result = await imageService.UpdateImageForFloor(floorId, image);  // Save the image in the database
      
//       if (result) {
//         // If the image is saved successfully, send a success response
//         res.status(200).json({ message: 'Image saved successfully' });
//       } else {
//         // If saving the image fails, send a 500 error response
//         res.status(500).json({ message: 'Failed to save the image' });
//       }
//     } catch (error) {
//       logger.error("Error saving image:", error);  // Log the error
//       res.status(500).json({ error: "Failed to save image" });  // Send a 500 error response
//     }
//   });

module.exports = router;