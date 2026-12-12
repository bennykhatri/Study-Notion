const Razorpay = require("razorpay");
require("dotenv").config();


exports.instance = new Razorpay({key_id: "rzp_test_U8gK0K82gIkXmr", key_secret: process.env.RAZORPAY_SECRECT});