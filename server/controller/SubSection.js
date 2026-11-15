const SubSection = require("../models/subSection");
const Section = require("../models/section");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
require("dotenv").config();

exports.createSubSection = async(req,res) =>
{
    try
    {
        //Fetch data from req body
        const {sectionId, title, timeDuration, description} = req.body;
        //Extract file/video from files
        const video = req.files.videoFile;
        //Validation
        if(!sectionId || !title || !timeDuration || !description)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }
        //Upload video to cloudindary
        const uploadDetails = await uploadImageToCloudinary(video, process.env.FOLDER_NAME);
        //Create SubSection
        const subSectionDetails = await SubSection.create({
            title: title,
            timeDuration: timeDuration,
            description: description,
            videoUrl: uploadDetails.secure_url
        })
        //Insert subsection object id to section
        const updatedSection = await Section.findByIdAndUpdate({_id: sectionId}, {
            $push: {subSection: subSectionDetails._id}
        },{new: true});

        //Homework : log updated section here, after adding populate query

        //Return Response
        return res.status(200).json({
            success: true,
            message: "Sub Section Created Successfully",
            updatedSection,
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        })
    }
}

//Homework : Update SubSection
//Homework : Delete SubSection