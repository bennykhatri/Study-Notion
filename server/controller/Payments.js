const {instance} = require("../config/razorpay");
const Course = require("../models/course");
const User = require("../models/user");
const mailSender = require("../utils/mailSender");
const {courseEnrollmentEmail} = require("../mail/templates/courseEnrollmentEmail");


//Capture the payment and initiate the Razorpay order

exports.capturePayment = async (req,res) => {
    //Get courseId and userId
    const {courseId} = req.body;
    const {userId} = req.user.id;

    //Validation
    //Valid courseId
    if(!courseId)
    {
        return res.json({
            success: false,
            message: "Please provide a valid course id"
        })
    }
    //Valid courseDetails
    let course;
    try
    {
        course = await Course.findById(courseId);
        if(!course)
        {
            return res.json({
                success: false,
                message: "Couldn't find the course"
            })
        }

        //If user already paid for the same course
        const uid = new mongoose.Types.ObjectId(userId);
        if(course.studentsEnrolled.includes(uid))
        {
            return res.status(400).json({
                success : false,
                message: "Student is already enrolled"
            });
        }
    }
    catch(error)
    {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
    //Order Create
    const amount = course.price;
    const currency = "INR";

    const options = {
        amount : amount * 100,
        currency,
        reciept: Math.random(Date.now().toString()),
        notes: {
            courseId,
            userId
        }
    }

    try
    {
        //Initiate payment using razorpay
        const paymentResponse = await instance.orders.create(options);
        console.log(paymentResponse);

        return res.status(200).json({
            success: true,
            courseName: course.courseName,
            courseDescription: course.courseDescription,
            thumbnail: course.thumbnail,
            orderId: paymentResponse.id,
            currency: paymentResponse.currency,
            amount: paymentResponse.amount,

        })
    }
    catch(error)
    {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: "Coulnd't initiate the order"
        })
    }

}

//Verify the signature of Razorpay & Server

exports.verifySignature = async(req,res) => 
{
    const webhookSecret = "123456";
    const signature = req.headers["x-razorpay-signature"];

    const shasum = crypto.createHmac("sha256", webhookSecret);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest("hex");

    if(signature === digest)
    {
        console.log("Payment is authorized");

        const {courseId, userId} = req.body.payload.payment.entity.notes;

        try
        {
            //Fulfill the action
            //Find the course and enroll the student in it
            const enrolledCourse = await Course.findOneAndUpdate({_id: courseId, $push:{studentsEnrolled: userId}, new:true});
            
            if(!enrolledCourse)
            {
                return res.status(500).json({
                    success: false,
                    message: "Course Not Found"
                })
            }

            console.log(enrolledCourse);

            //Find the student and update the list of enrolled course array
            const enrolledStudent = await User.findOneAndUpdate({_id: userId,$push:{courses: courseId},new:true});

            //Send confirmation email
            const emailResponse = await mailSender(
                enrolledStudent.email,
                "Congratulation! from Benny",
                "Congratulation! You have enrolled into new course"
            )
            console.log(emailResponse);

            return res.status(200).json({
                success: true,
                message: "Signature verified and course added"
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
    else
    {
       return res.status(400).json({
                success: false,
                message: "Invalid Request "
            })
    }
}