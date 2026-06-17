const { log } = require("console");
const fs = require("fs");
const path = require("path");
const client = require("../databaseCon");
const lockfile = require("lockfile");
const logger = require("../../logger");

const filePath = path.join(__dirname, "custom.json");
const lockPath = path.join(__dirname, "custom.json.lock");

const acquireLock = async () => {
  return new Promise((resolve, reject) => {
    lockfile.lock(lockPath, { wait: 3000 }, (err) => {
      if (err) {
        reject("Could not acquire lock");
      } else {
        resolve();
      }
    });
  });
};

const releaseLock = () => {
  return new Promise((resolve, reject) => {
    lockfile.unlock(lockPath, (err) => {
      if (err) {
        reject("Could not release lock");
      } else {
        resolve();
      }
    });
  });
};

// Function to read the JSON file
const readJSONFile = () => {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading the JSON file:", error);
    throw error;
  }
};

// Function to write to the JSON file
const writeJSONFile = (jsonData) => {
  try {
    const updatedData = JSON.stringify(jsonData, null, 4);
    fs.writeFileSync(filePath, updatedData, "utf-8");
    console.log("File updated successfully");
  } catch (error) {
    console.error("Error writing to the JSON file:", error);
    throw error;
  }
};

const updateJSONData = async (facilityName, floorNumber, newLocations) => {
  try {
    await acquireLock(); // Acquire lock before modifying the file

    const jsonData = readJSONFile();

    const facility = jsonData.Site.Facilities.find(
      (f) => f.Name === facilityName
    );
    if (!facility) {
      console.log(`Facility "${facilityName}" not found.`);
      await releaseLock();
      return;
    }

    const floor = facility.Floors.find((f) => f.Floor_Number === floorNumber);
    if (!floor) {
      console.log(`Floor number "${floorNumber}" not found.`);
      await releaseLock();
      return;
    }

    const existingLocationNames = new Set(
      floor.Location.map((location) => location.Name)
    );

    newLocations.forEach((location) => {
      if (!existingLocationNames.has(location.Name)) {
        floor.Location.push(location);
      }
    });

    writeJSONFile(jsonData); // Save the changes back to the file
    await releaseLock(); // Release the lock after operation
  } catch (error) {
    console.error("Error updating the JSON file:", error);
    await releaseLock();
  }
};

// Function to delete all locations for a given facility and floor
const deleteAllLocations = async (facilityName, floorNumber) => {
  try {
    await acquireLock(); // Acquire lock before modifying the file

    const jsonData = readJSONFile();

    const facility = jsonData.Site.Facilities.find(
      (f) => f.Name === facilityName
    );
    if (!facility) {
      console.log(`Facility "${facilityName}" not found.`);
      await releaseLock();
      return;
    }

    const floor = facility.Floors.find((f) => f.Floor_Number === floorNumber);
    if (!floor) {
      console.log(`Floor number "${floorNumber}" not found.`);
      await releaseLock();
      return;
    }

    const deletedCount = floor.Location.length;
    floor.Location = []; // Clear all locations

    writeJSONFile(jsonData); // Save the changes back to the file
    console.log(`All ${deletedCount} locations deleted successfully.`);
    await releaseLock(); // Release the lock after operation
  } catch (error) {
    console.error("Error updating the JSON file:", error);
    await releaseLock();
  }
};

// Function to delete specific locations for a given facility and floor
const deleteJSONData = async (
  facilityName,
  floorNumber,
  locationNamesToDelete
) => {
  try {
    await acquireLock(); // Acquire lock before modifying the file

    const jsonData = readJSONFile();

    const facility = jsonData.Site.Facilities.find(
      (f) => f.Name === facilityName
    );
    if (!facility) {
      console.log(`Facility "${facilityName}" not found.`);
      await releaseLock();
      return;
    }

    const floor = facility.Floors.find((f) => f.Floor_Number === floorNumber);
    if (!floor) {
      console.log(`Floor number "${floorNumber}" not found.`);
      await releaseLock();
      return;
    }

    floor.Location = floor.Location.filter((location) => {
      const isToDelete = locationNamesToDelete.some((nameToDelete) => {
        const deleteName =
          typeof nameToDelete === "object" && nameToDelete.Name
            ? nameToDelete.Name
            : nameToDelete;

        return (
          location.Name.trim().toLowerCase() === deleteName.trim().toLowerCase()
        );
      });

      return !isToDelete;
    });

    writeJSONFile(jsonData); // Save the changes back to the file
    console.log(`Locations deleted successfully.`);
    await releaseLock(); // Release the lock after operation
  } catch (error) {
    console.error("Error updating the JSON file:", error);
    await releaseLock();
  }
};

const getLocationsByUserId = async (userId) => {
  try {
    const query = `SELECT location FROM custom_tree WHERE user_id = $1`;
    const result = await client.query(query, [userId]);
    if (result.rows.length > 0) {
        const locations = result.rows.map((row) => row.location)
      return { status: 200, data: locations };
    } else {
      return { status: 204, data: result.rows };
    }
  } catch (error) {
    console.log(error);
  }
};

// const getLocationsByUserId = async (userId) => {
//   try {
//     console.log(userId);
//     const query = `SELECT location FROM custom_tree WHERE user_id = $1`;
//     const result = await client.query(query, [userId]);
//     const facilityName = "カスタム設備";
//     const floorNumber = "カスタム・フロア";
//     if (result.rows.length > 0) {
//         const newLocations = result?.rows.map((row) => ({
//             ["Name"]: row.location,
//           }));
//       console.log(result.rows);
//       await deleteAllLocations(facilityName, floorNumber);
//       await updateJSONData(facilityName, floorNumber, newLocations);
//     } else {
//         await deleteAllLocations(facilityName, floorNumber);
//     }
//   } catch (error) {
//     console.log(error);
//   }
// };

// const updateJSONData = async (facilityName, floorNumber, newLocations) => {
//   try {
//     const data = fs.readFileSync(filePath, "utf-8");

//     const jsonData = JSON.parse(data);

//     const facility = jsonData.Site.Facilities.find(
//       (f) => f.Name === facilityName
//     );
//     if (!facility) {
//       console.log(`Facility "${facilityName}" not found.`);
//       return;
//     }

//     const floor = facility.Floors.find((f) => f.Floor_Number === floorNumber);
//     if (!floor) {
//       console.log(`Floor number "${floorNumber}" not found.`);
//       return;
//     }

//     const existingLocationNames = new Set(
//       floor.Location.map((location) => location.Name)
//     );
//     console.log(newLocations, "new");

//     newLocations.forEach((location) => {
//       if (!existingLocationNames.has(location.Name)) {
//         floor.Location.push(location);
//       }
//     });

//     const updatedData = JSON.stringify(jsonData, null, 4);

//     fs.writeFileSync(filePath, updatedData, "utf-8");
//     console.log(
//       `Facility "${facilityName}", Floor "${floorNumber}" updated successfully with appended locations.`
//     );
//   } catch (error) {
//     console.error("Error updating the JSON file:", error);
//   }
// };

// const deleteJSONData = async (
//   facilityName,
//   floorNumber,
//   locationNamesToDelete
// ) => {
//   try {
//     const data = fs.readFileSync(filePath, "utf-8");

//     const jsonData = JSON.parse(data);

//     const facility = jsonData.Site.Facilities.find(
//       (f) => f.Name === facilityName
//     );
//     if (!facility) {
//       console.log(`Facility "${facilityName}" not found.`);
//       return;
//     }

//     const floor = facility.Floors.find((f) => f.Floor_Number === floorNumber);
//     if (!floor) {
//       console.log(`Floor number "${floorNumber}" not found.`);
//       return;
//     }

//     floor.Location = floor.Location.filter((location) => {
//       const isToDelete = locationNamesToDelete.some((nameToDelete) => {
//         const deleteName =
//           typeof nameToDelete === "object" && nameToDelete.Name
//             ? nameToDelete.Name
//             : nameToDelete;

//         if (typeof deleteName !== "string") {
//           console.log(
//             `Skipping non-string value in locationNamesToDelete: ${JSON.stringify(
//               nameToDelete
//             )}`
//           );
//           return false;
//         }

//         return (
//           location.Name.trim().toLowerCase() === deleteName.trim().toLowerCase()
//         );
//       });

//       console.log(
//         `Checking "${location.Name}": ${isToDelete ? "To be deleted" : "Kept"}`
//       );
//       return !isToDelete;
//     });
//     console.log(`Floor location "${JSON.stringify(floor.Location)}" deleted.`);

//     const updatedData = JSON.stringify(jsonData, null, 4);
//     fs.writeFileSync(filePath, updatedData, "utf-8");
//     console.log(
//       `Locations deleted successfully from Facility "${facilityName}", Floor "${floorNumber}".`
//     );
//   } catch (error) {
//     console.error("Error updating the JSON file:", error);
//   }
// };

// const deleteAllLocations = async (facilityName, floorNumber) => {
//   try {
//     const data = fs.readFileSync(filePath, "utf-8");
//     const jsonData = JSON.parse(data);

//     const facility = jsonData.Site.Facilities.find(
//       (f) => f.Name === facilityName
//     );
//     if (!facility) {
//       console.log(`Facility "${facilityName}" not found.`);
//       return;
//     }

//     const floor = facility.Floors.find((f) => f.Floor_Number === floorNumber);
//     if (!floor) {
//       console.log(`Floor number "${floorNumber}" not found.`);
//       return;
//     }

//     // Delete all locations
//     const deletedCount = floor.Location.length;
//     floor.Location = [];

//     const updatedData = JSON.stringify(jsonData, null, 4);
//     fs.writeFileSync(filePath, updatedData, "utf-8");

//     console.log(
//       `All ${deletedCount} locations deleted successfully from Facility "${facilityName}", Floor "${floorNumber}".`
//     );
//   } catch (error) {
//     console.error("Error updating the JSON file:", error);
//   }
// };

const addNewLocation = async (location, userId) => {
  try {
    const query = `INSERT INTO custom_tree(location,user_id) VALUES ($1, $2);`;
    const result = await client.query(query, [location, userId]);
    console.log(result.rows);
    
    if (result.rowCount > 0) {
      return { status: 201, message: "New Tree Location Added Successfully"};
    } else {
      return { status: 409, message: "Failed To Add New Tree Location"};
    }
  } catch (error) {
    logger.error(`Error inserting Tree location - ${error.message}`);
    return { status: 500, error: "Internal server error" };
  }
};

const deleteLocation = async (location, userId) => {
    try {
      const query = `DELETE FROM custom_tree WHERE location = $1 AND user_id = $2`;
      const result = await client.query(query, [location, userId]);
      if (result.rowCount > 0) {
        return { status: 200, message : "Tree location deleted successfully" };
      } else {
        return { status: 204, message : "Failed To Delete Tree location" };
      }
    } catch (error) {
      logger.error(`Error deleting Tree location - ${error.message}`);
      return { status: 500, error: "Internal server error" };
    }
  };

module.exports = {
  updateJSONData,
  deleteJSONData,
  getLocationsByUserId,
  addNewLocation,deleteLocation
};
