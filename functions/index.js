const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();
const db = admin.firestore();

// Secure config vars (set in terminal: firebase functions:config:set gmail.email="" gmail.password="")
// The transporter is initialized on deployment. If config is missing, it will fail at runtime.
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: functions.config().gmail.email,
    pass: functions.config().gmail.password,
  },
});

exports.generateAndSendOtp = functions.https.onCall(async (data, context) => {
  const gmailEmail = functions.config().gmail.email;
  const gmailPassword = functions.config().gmail.password;

  // Check if the necessary configuration is available.
  if (!gmailEmail || !gmailPassword) {
    console.error("FATAL: Gmail credentials are not set in Firebase Functions config. Use 'firebase functions:config:set gmail.email=\"...\" gmail.password=\"...\"'");
    // Throw a specific error that the client can understand.
    throw new functions.https.HttpsError('failed-precondition', 'The server configuration for sending emails is incomplete. Please contact support.');
  }

  const email = data.email;
  if (!email) {
    throw new functions.https.HttpsError('invalid-argument', 'The function must be called with an email.');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit

  const expiresAt = admin.firestore.Timestamp.fromDate(
    new Date(Date.now() + 10 * 60 * 1000) // 10 mins
  );

  try {
    // Store in Firestore
    await db.collection("otp_verifications").doc(email).set({
      otp,
      expiresAt,
      verified: false,
    });

    // Send Email
    const mailOptions = {
      from: `"OTP Verification" <${gmailEmail}>`,
      to: email,
      subject: "Your OTP Code",
      html: `<h2>Your OTP Code is: ${otp}</h2><p>This code will expire in 10 minutes.</p>`,
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "OTP sent to email." };

  } catch (error) {
    console.error("Error generating or sending OTP:", error);
    // This will catch other errors, like if Gmail auth fails due to incorrect password.
    throw new functions.https.HttpsError('internal', 'A problem occurred while trying to send the OTP email.', error);
  }
});

exports.verifyOtp = functions.https.onCall(async (data, context) => {
  const { email, otp: enteredOtp } = data;

  if (!email || !enteredOtp) {
    throw new functions.https.HttpsError('invalid-argument', 'The function must be called with an email and OTP.');
  }

  try {
    const doc = await db.collection("otp_verifications").doc(email).get();

    if (!doc.exists) {
      throw new functions.https.HttpsError('not-found', 'OTP not found for this email.');
    }

    const { otp, expiresAt, verified } = doc.data();

    if (verified) {
      throw new functions.https.HttpsError('already-exists', 'OTP already used.');
    }
    if (admin.firestore.Timestamp.now().toMillis() > expiresAt.toMillis()) {
      throw new functions.https.HttpsError('deadline-exceeded', 'OTP expired.');
    }
    if (otp !== enteredOtp) {
      throw new functions.https.HttpsError('unauthenticated', 'Invalid OTP.');
    }
    await db.collection("otp_verifications").doc(email).update({ verified: true });
    return { success: true, message: "OTP verified successfully." };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    // Rethrow HttpsError to maintain specific error codes
    if (error.code && error.details) {
        throw error;
    }
    throw new functions.https.HttpsError('internal', 'Unable to verify OTP.', error);
  }
});
