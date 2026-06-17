const nodemailer = require("nodemailer");
const mailOptions = require("./mailConfig");
const fs = require("fs");
const path = require("path");
const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(
  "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"
);

const transporter = nodemailer.createTransport({
  host: "webmail.neilsoft.com",
  port: 25,
  auth: {
    user: "ashutosh.cheke@neilsoft.com",
    pass: "Neilsoft#61",
  },
});

const sendEmail = async (jsonData) => {
  
  const { alertType,
    userName,
    region,
    value,
    time,email } = jsonData

  const msg = {
    to: email, // Replace with the recipient's email address
    from: "fjt22670@gmail.com", // Replace with your verified sender email address
    // cc: ['dnyanesh.khairnar@neilsoft.com'],
    subject: `アラート: ${alertType} 偏差`,
    text: "これは、PowerOptimusから送信されるシステム生成メールです。",
    html: `
     <div style="font-family: Arial, sans-serif; color: #333;">
  <table width="100%" style="max-width: 600px; margin: 0 auto; border-collapse: collapse; background-color: #f9f9f9; border-radius: 8px; overflow: hidden;">
    <tr>
      <td style="background-color: #ff5733; padding: 20px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0;">アラート: ${alertType} 偏差</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 20px;">
        <p style="font-size: 16px; line-height: 1.6;">
          こんにちは ${userName}, <br><br>
          にはご注意ください ${alertType} レベル ${region} のレベルが設定されたしきい値を超えたか、または下回ったことをお知らせください。
        </p>
        <p style="font-size: 16px; line-height: 1.6;">
          <strong>現在の状況:</strong><br>
          記録時間: ${time} <br>
          ${alertType}: ${value} <br>
        </p>
         <p style="font-size: 16px; line-height: 1.6;">
          必要に応じ、適切な対応をお願いします。</p>
           <p style="font-size: 16px;">
        最適な利用環境維持にご配慮いただきありがとうございます。</p>
         <p style="font-size: 16px;">
        以上、よろしくお願いします。
        </p>
        <p style="font-size: 16px; line-height: 1.6;">
          よろしく,<br>
          PowerOptimus
        </p>
      </td>
    </tr>
    <tr>
      <td style="background-color: #eeeeee; padding: 10px; text-align: center; font-size: 12px; color: #777;">
        <p style="margin: 0;">&copy; 2025 PowerOptimus, Inc. All rights reserved.</p>
      </td>
    </tr>
  </table>
</div>

    `,
  };

  try {
    // Send the email
    await sgMail.send(msg);
    console.log("Email sent successfully");
  } catch (error) {
    // Handle errors if any
    console.error("Error sending email:", error);
    if (error.response) {
      console.error("Response error:", error.response.body);
    }
  }
};

module.exports = { sendEmail };
