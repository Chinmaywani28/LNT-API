const express = require("express");
const cluster = require("cluster");
const bodyParser = require("body-parser");
const os = require("os");

const EmailService = require("./src/controller/emailController.js");
const authService = require("./src/controller/authController.js");
const authMiddleware = require("./src/Middlewares/authorization.js");
const nodeGateway = require("./src/controller/nodeGatewayController.js");
const graphController = require("./src/controller/graphController.js");
const graphDataController = require("./src/controller/graphDataController.js");
const ImageForFloorSpecific = require("./src/controller/image_controller.js");
const treeCustomController = require("./src/controller/treeJsonController.js");

require("dotenv").config();

const cors = require("cors");
const numCPUs = os.cpus().length;

console.log(numCPUs);

const getLocalIP = () => {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        return net.address;
      }
    }
  }
  return "127.0.0.1";
};

const localIP = getLocalIP();

if (cluster.isMaster) {
  console.log(`Master process ${process.pid} is running`);
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
    console.log("Forking a new worker...");
    cluster.fork();
  });
} else {
  const app = express();
  app.use(bodyParser.json({ limit: "10mb" })); // Adjust this value as per your needs
  app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(
    cors({
      origin: "*",
    })
  );

  // app.use(authMiddleware.verifyToken);

  const port = 3010;

  // app.use("/auth", authService);
  //  app.use("/emailService", EmailService);
  // app.use("/configuration", nodeGateway);
  // app.use("/graphservice", graphController);
  // app.use("/graphDataservice", graphDataController);
  // app.use("/image",ImageForFloorSpecific)



  //.....With Token---------
  app.use("/auth", authService); // Public, no authentication
  app.use("/emailService", EmailService);
  app.use("/configuration", authMiddleware.verifyToken, nodeGateway);
  app.use("/graphservice", authMiddleware.verifyToken, graphController);
  app.use("/graphDataservice", authMiddleware.verifyToken, graphDataController);
  app.use("/image", authMiddleware.verifyToken, ImageForFloorSpecific);
  app.use("/treeJson", authMiddleware.verifyToken,treeCustomController);
  

  app.listen(port, () => {
    console.log(
      `Worker process ${process.pid} is running on http://${localIP}:${port}`
    );
  });
}
