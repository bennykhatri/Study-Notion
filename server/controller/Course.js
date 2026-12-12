const Course = require("../models/course");
const Category = require("../models/category");
const User = require("../models/user");
const {uploadImageToCloudinary} = require("../utils/imageUploader");
const course = require("../models/course");
require("dotenv").config();

//Create Course
exports.createCourse = async (req, res) => 
{
    try
    {
        //Fetch Data
        let {courseName,
			courseDescription,
			whatYouWillLearn,
			price,
			tag,
			category,
			status,
			instructions,} = req.body;

        //Fetch Thumbnail
        const thumbnail = req.files.thumbnailImage;

        //Validation
        if(!courseName ||
			!courseDescription ||
			!whatYouWillLearn ||
			!price ||
			!tag ||
			!thumbnail ||
			!category)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        if (!status || status === undefined) {
			status = "Draft";
		}

        //Validation - isInstructor
        const userId = req.user.id;

        const instructorDetails = await User.findById(userId, {
                    accountType: "Instructor",
                });

        if(!instructorDetails)
        {
            return res.status(404).json({
                success: false,
                message: "Instructor Details Not Found"
            }
            )
        }

        //Check if given tag is valid
        const categoryDetails = await Category.findById(category);
		if (!categoryDetails) {
			return res.status(404).json({
				success: false,
				message: "Category Details Not Found",
			});
		}

        //Upload Image To Cloudinary
        const thumbnailImage = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME, 1000, 1000);

        //Create entry for new couse
        const newCourse = await Course.create({
            courseName,
			courseDescription,
			instructor: instructorDetails._id,
			whatYouWillLearn: whatYouWillLearn,
			price,
			tag: tag,
			category: categoryDetails._id,
			thumbnail: thumbnailImage.secure_url,
			status: status,
			instructions: instructions,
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
        await Category.findByIdAndUpdate(
			{ _id: category },
			{
				$push: {
					course: newCourse._id,
				},
			},
			{ new: true }
		);
        return res.status(200).json({
            success: true,
            message: "Course created successfully",
            data: newCourse,
        })
    }
    catch(error)
    {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to create course",
            error: error.message,
        })
    }
}

//Fetch All Courses
exports.getAllCourses = async (req, res) => {
	try {
		const allCourses = await Course.find(
			{},
			{
				courseName: true,
				price: true,
				thumbnail: true,
				instructor: true,
				ratingAndReviews: true,
				studentsEnroled: true,
			}
		)
			.populate("instructor")
			.exec();
		return res.status(200).json({
			success: true,
			data: allCourses,
		});
	} catch (error) {
		console.log(error);
		return res.status(404).json({
			success: false,
			message: `Can't Fetch Course Data`,
			error: error.message,
		});
	}
};

exports.getCourseDetails = async (req,res) => {
    try
    {
        const {courseId} = req.body;
        //Find course details
        const courseDetails = await Course.find({_id: courseId})
                                                        .populate
                                                        (
                                                            {
                                                                path:"instructor",
                                                               populate: {
                                                                path: "additionalDetails",
                                                               } 
                                                            }
                                                        )
                                                        .populate("category")
                                                        //.populate("ratingandreviews")
                                                        .populate({
                                                            path: "courseContent",
                                                            populate: {
                                                                path: "subSection",
                                                               } 
                                                        }).exec();
        if(!courseDetails)
        {
            return res.status(400).json({
                success: false,
                message: `Couldn't find the course with ${courseId}`
            })
        }
        
        return res.status(200).json({
            success: true,
            message: `Course details fetched successfully`,
            data: courseDetails,
        })
        
    }
    catch(error)
    {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}