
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
    // Provide a more specific error message if possible
    const nodemailerError = error;
    if (nodemailerError.code === 'EAUTH' || nodemailerError.responseCode === 535) {
      throw new functions.https.HttpsError('unauthenticated', 'Email server authentication failed. Please verify the configured credentials.');
    }
    // Generic but informative error
    throw new functions.https.HttpsError('internal', 'A problem occurred while trying to send the OTP email. Please check server logs for details.');
  }
});

exports.verifyOtp = functions.https.onCall(async (data, context) => {
  const { email, otp: enteredOtp } = data;

  if (!email || !enteredOtp) {
    throw new functions.https.HttpsError('invalid-argument', 'The function must be called with an email and OTP.');
  }

  try {
    const docRef = db.collection("otp_verifications").doc(email);
    const doc = await docRef.get();

    if (!doc.exists) {
      throw new functions.https.HttpsError('not-found', 'OTP not found for this email. Please request a new one.');
    }

    const otpData = doc.data();

    // Check for data integrity
    if (!otpData || typeof otpData.otp === 'undefined' || typeof otpData.expiresAt === 'undefined') {
      console.error(`Corrupt OTP data for ${email}:`, otpData);
      throw new functions.https.HttpsError('internal', 'Your OTP verification record is incomplete. Please request a new one.');
    }

    const { otp, expiresAt, verified } = otpData;

    if (verified) {
      throw new functions.https.HttpsError('already-exists', 'This OTP has already been used. Please request a new one if needed.');
    }

    // Defensive check to ensure expiresAt is a valid Timestamp object before using its methods
    if (!(expiresAt instanceof admin.firestore.Timestamp)) {
      console.error(`Invalid 'expiresAt' field for ${email}: not a Timestamp object.`, otpData);
      // Delete the corrupt record to prevent repeated errors
      await docRef.delete();
      throw new functions.https.HttpsError('internal', 'Your OTP record is invalid. Please request a new OTP.');
    }
    
    if (admin.firestore.Timestamp.now().toMillis() > expiresAt.toMillis()) {
      // For cleanup, we can delete expired OTPs.
      await docRef.delete();
      throw new functions.https.HttpsError('deadline-exceeded', 'This OTP has expired. Please request a new one.');
    }
    
    if (otp !== enteredOtp) {
      throw new functions.https.HttpsError('unauthenticated', 'The OTP you entered is incorrect. Please try again.');
    }
    
    // If we reach here, the OTP is valid. Mark it as verified.
    await docRef.update({ verified: true });
    
    return { success: true, message: "OTP verified successfully." };

  } catch (error) {
    console.error("Error during OTP verification:", error);
    // Re-throw HttpsError instances to propagate specific error codes to the client.
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    // For any other type of error, log it and throw a generic internal error.
    throw new functions.https.HttpsError('internal', 'An unexpected server error occurred during OTP verification. Please try again.');
  }
});
