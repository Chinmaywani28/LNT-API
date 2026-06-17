
const { log } = require("winston");
const client = require("../../DL/databaseCon");

const ImageForFloorSpecific = async (floorId) => {
  try {
    const query = 'SELECT image_data FROM image_floor WHERE floor_id = $1';
    
    // Execute the query to get the image data (in base64 format)
    const result = await client.query(query, [floorId]);

    if (result.rows.length > 0) {
      // Return the base64 image data (do not use `res` here)
      return result.rows[0].image_data;
      
    } else {
      return null;  // Return null if no image is found
    }
  } catch (error) {
    console.error('Error fetching image:', error);
    throw new Error('Failed to fetch image');  // Throw error to be caught in the route handler
  }
};

const SaveImageForFloor = async (floorId, imageData) => {
    try {
      // Validate if imageData is provided
      if (!imageData || imageData.trim() === '') {
        throw new Error('Image data is required');
      }
  
      // The query to insert the base64 image data for the given floorId
      const query = 'INSERT INTO image_floor (floor_id, image_data) VALUES ($1, $2) RETURNING *';
      
      // Execute the query to insert the new image data for the specified floor
      const result = await client.query(query, [floorId, imageData]);
  
      if (result.rows.length > 0) {
        // If the insert is successful, return true to indicate success
        return true;
      } else {
        // If the insert fails, return false to indicate failure
        return false;
      }
    } catch (error) {
      console.error('Error saving image:', error);
      throw new Error('Failed to save image in database');
    }
  };
  const UpdateImageForFloor = async (floorId, imageData) => {
    try {
      // Assuming the floor ID and base64 image data are passed as parameters
      const query = 'UPDATE image_floor SET image_data = $1 WHERE floor_id = $2 RETURNING *';
      
      // Execute the query to update the image data for the specified floor
      const result = await client.query(query, [imageData, floorId]);
  
      if (result.rows.length > 0) {
        // If the update is successful and a row is affected
        return true;  // Return true to indicate success
      } else {
        // If no rows are updated, meaning the floor ID does not exist
        return false; // Return false to indicate failure
      }
    } catch (error) {
      console.error('Error saving image:', error);
      throw new Error('Failed to save image in database');
    }
    
  };
  
  const saveOrUpdateImageForFloor = async (floorId, imageData) => {
    try {
        console.log(imageData);
        
      // Validate if imageData is provided
      if (!imageData || imageData.trim() === '') {
        throw new Error('Image data is required');
      }
  
      // Check if the floorId exists in the database
      const checkQuery = 'SELECT * FROM image_floor WHERE floor_id = $1';
      const checkResult = await client.query(checkQuery, [floorId]);
  
      if (checkResult.rows.length > 0) {
        // If the floorId exists, update the image data
        const updateQuery = 'UPDATE image_floor SET image_data = $1 WHERE floor_id = $2 RETURNING *';
        const updateResult = await client.query(updateQuery, [imageData, floorId]);
  
        if (updateResult.rows.length > 0) {
          return true; // Return true if update is successful
        } else {
          return false; // Return false if update fails
        }
      } else {
        // If the floorId does not exist, insert a new image
        const insertQuery = 'INSERT INTO image_floor (floor_id, image_data) VALUES ($1, $2) RETURNING *';
        const insertResult = await client.query(insertQuery, [floorId, imageData]);
  
        if (insertResult.rows.length > 0) {
          return true; // Return true if insert is successful
        } else {
          return false; // Return false if insert fails
        }
      }
    } catch (error) {
      console.error('Error saving or updating image:', error);
      throw new Error('Failed to save or update image in database');
    }
  };
  
  


// Export the function for use in other modules
module.exports = { ImageForFloorSpecific,SaveImageForFloor,UpdateImageForFloor,saveOrUpdateImageForFloor };
