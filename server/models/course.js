const mongoose = require("mongoose");
const category = require("./category");

const courseSchema = new mongoose.Schema({
   courseName: {
    type: String,
   },
   courseDescription: {
    type: String
   },
   instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
   },
   whatYouWillLearn: {
    type: String
   },
   courseContent: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Section"
   }],
   ratingAndReviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "RatingaAndReview"
   }],
   price: {
    type: Number
   },
   thumbnail: {
    type: String,
   },
   tag: {
    type: [String],
    required: true,
   },
   category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
   },
   studentsEnrolled: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
   },
   instructions: {
      type: [String]
   },
   status: {
      type: String,
      enum: ["Draft", "Published"]
   }
})

module.exports = mongoose.model("Course", courseSchema);