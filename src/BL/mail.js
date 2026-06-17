const dateservice = require("../BL/dateprocess");
const mailDLservice = require("../DL/maill/maildatabaselayer");
const sendMail = require('./sendMail');
const mailOptions = require("./mailConfig");


const criticalPower = async (power) => {
  try {
    console.log(power);
    const result = await mailDLservice.getEmailLog((power?.alertType+'/'+power?.region));
    const lastMailSend = result[0]?.timestamp;
    const timedifference = dateservice.timediff(lastMailSend);
    
    if (timedifference > 30 || !result?.length) {
     sendMail.sendEmail(power)
      mailDLservice.createEmailLog(power.email, power);
    } else {
      console.log("already sent the mail at " + lastMailSend);
    }
  } catch (error) {
    console.error("Error sending email from BL:", error);
  }
};

module.exports = {
  criticalPower,
};
