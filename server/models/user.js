const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true //Removes leading whitespaces before saving
    },
    lastName: {
        type: String,
        required: true,
        trim: true //Removes leading whitespaces before saving
    },
    email: {
        type: String,
        required: true,
        trim: true //Removes leading whitespaces before saving
    },
    password: {
        type: String,
        required: true,
        trim: true //Removes leading whitespaces before saving
    },
    accountType: {
        type: String,
        enum: ["Admin", "Student", "Instructor"], //Built In validator to restrict fields allowed in DB from a predefined list
        required: true
    },
    active: {
        type: Boolean,
        default: true
    },
    approved: {
        type: Boolean,
        default: true
    },
    additionalDetails: {
        type: mongoose.Schema.Types.ObjectId, //Store object id of another object instead of text/number (Foriegn Key)
        required: true,
        ref: "Profile" //Refers to the name of the model
    },
    courses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course"
    }],
    image: {
        type: String,
        required: true
    },
    token : {
        type: String,
    },
    resetPasswordExpires: {
        type: Date
    },
    courseProgress: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "CourseProgress"
    }],
},
{timestamps: true}
)

module.exports = mongoose.model("User", UserSchema);