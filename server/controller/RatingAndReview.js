const course = require("../models/course"); 
const { default: mongoose } = require("mongoose");
const ratingandreview = require("../models/ratingandreview");

//Create Rating
exports.createRating = async (req,res) =>
{
    try
    {
    //Get user id
    const userId = req.user.id;

    //Fetch data from req body
    const {rating, review, courseId} = req.body;

    //Check is the user/student is enrolled or not
    const courseDetails = await Course.findOne({
        _id: courseId,
        studentsEnrolled: {$elemMatch: {$eq: userId}},
    })

    if(!courseDetails)
    {
        return res.status(404).json({
            status: false,

        })
    }
    //Check if user is already reviewed or not
    const alreadyReviewed =  await ratingandreviews.findOne({
        user: userId,
        course: courseId,
    })

    if(alreadyReviewed)
    {
        return res.status(403).json({
            success: false,
            message: "Course is already reviewed by the user"
        })
    }
    //Create rating review
    const ratingReview = await ratingandreview.create({
        rating, review, course: courseId, user: userId
    })

    //Update the course with this rating review
    const updatedCourseDetails = await Course.findByIdAndUpdate({_id:courseId},{
        $push: {
            ratingAndReviews: ratingReview._id
        }},
        {new: true}
    )

    console.log(updatedCourseDetails);

    //Return response
    return res.status(200).json({
        success: true,
        message: "Rating and Review created successfully",
        ratingReview
    })
}
catch(error)
{
    console.log(error);
    return res.status(500).json({
        success: false,
        message: error.message 
    })
}
}

//Create Average Rating
exports.getAverageRating = async (req, res) => 
{
    try
    {
        //Get course id
        const courseId = req.body.courseId;

        //calc average rating
        const result = await ratingandreviews.aggregate([
            {
                $match: {
                    course: new mongoose.Types.ObjectId(courseId),
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: {$avg: $rating }
                }
            }
        ])
        //return rating
        if(result.length > 0)
        {
            return res.status(200).json({
                success: true,
                averageRating: result[0].averageRating,
            })
        }

        return res.status(200).json({
            success: true,
            message: "Average Rating is 0, no ratings given till now",
            averageRating:0
        })

    }
    catch(error) 
    {
        console.log(error);
        return res.status(500).json({
        success: false,
        message: error.message 
    })
    }
}

//Get all ratings and review
exports.getAllRating = async (req,res) =>
{
    try
    {
         const allReviews = await ratingandreview.find({})
         .sort({rating: "desc"})
         .populate({path: "user", select: "firstName lastName email image"})
         .populate({path: "course", select: "courseName"})
         .exec();

        return res.status(200).json({
            success: true,
            message: "All review fetched successfully",
            data: allReview
        })
    }
    catch(error) 
    {
        console.log(error);
        return res.status(500).json({
        success: false,
        message: error.message 
    })
    }
}