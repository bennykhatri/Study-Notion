const Course = require("../models/course");
const Tag = require("../models/tags");
const User = require("../models/user");
const uploadImageToCloudinary = require("../utils/imageUploader");
require("dotenv").config();

//Create Course
exports.createCourse = async (req, res) => 
{
    try
    {
        //Fetch Data
        const {courseName, courseDescription, whatYouWillLearn, price, tag} = req.body;

        //Fetch Thumbnail
        const thumbnail = req.files.thumbnailImage;

        //Validation
        if(!courseName || !courseDescription || !whatYouWillLearn || !price || !tag || !thumbnail)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        //Validation - isInstructor
        const userId = req.user.id;
        const instructorDetails = await User.findById(userId);
        console.log("Instructor Details", instructorDetails);

        if(!instructorDetails)
        {
            return res.status(404).json({
                success: false,
                message: "Instructor Details Not Found"
            }
            )
        }

        //Check if given is valid
        const tagDetails = await Tag.findById(tag);
        if(!tagDetails)
        {
            return res.status(404).json({
                success: false,
                message: "Tag Details Not Found"
            })
        }

        //Upload Image To Cloudinary
        const thumbnailImage = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME);

        //Create entry for new couse
        const newCourse = await Course.create({
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn: whatYouWillLearn,
            price,
            tag: tagDetails._id,
            thumbnail: thumbnailImage.secure_url,
        })


        //Add the new course to user schema of Instructor 

        await User.findByIdAndUpdate(
            {_id: instructorDetails._id},
            {
                $push: {
                    courses: newCourse._id
                }
            },
            {new:true}
        ) 

        //Update the tag schema
        await Tag.findByIdAndUpdate(
            {}
        )           

        return res.status(200).json({
            success: true,
            message: "Course created successfully",
            data: newCourse,
        })
    }
    catch(error)
    {
        console.log(error);
        return res.status(500),json({
            success: false,
            message: "Failed to create course",
            error: error.message,
        })
    }
}

//Fetch All Courses
exports.showAllCourse = async (req,res) => 
{
    try
    {
        const allCourses = await Course.find({}, {courseName: true, price: true, thumbnail: true, instructor: true, ratingAndReviews: true, studentsEnrolled: true}).populate("instructor");

        return res.status(200).json({
            success: true,
            message: "Data for all courses feched successfully",
            data: allCourses
        })
    }   
    catch(error)
    {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Can't fetch course data",
            error: error.message,
        })
    }
}