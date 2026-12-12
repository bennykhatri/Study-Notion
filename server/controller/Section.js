const Section = require("../models/section");
const Course = require("../models/course");

exports.createSection = async (req, res) =>
{
    try
    {
        //Fetch Data
        const {sectionName, courseId} = req.body;
        //Data Validation
        if(!sectionName || !courseId)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }
        //Create Section
        const newSection = await Section.create({sectionName});

        //Update Course with Obj Id of this section
        const updatedCourseDetails = await Course.findByIdAndUpdate(
            courseId,
            {
                $push:{courseContent: newSection._id,}
            },
            {returnDocument:"after"}
        )
        //How to populate value of section and subsection both in the updateCourse details
        //Return response
        return res.status(200).json({
            success: true,
            message: "Section created successfully",
            updatedCourseDetails
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: "Unbale to create section, please try again",
            error: error.message
        })
    }
}

exports.updateSection = async(req,res) =>
{
    try
    {
        //Fetch Data
        const {sectionName, sectionId} = req.body;
        
        //Data Validation
        if(!sectionName || !sectionId)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        //Update Data
        const section = await Section.findByIdAndUpdate(sectionId, {sectionName},{new:true});
        //Return Response
        return res.status(200).json({
            success: true,
            message: "Section Updated Successfully"
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: "Unbale to update section, please try again",
            error: error.message
        })
    }
}

exports.deleteSection = async(req,res) => 
{
    try
    {
        //Fetch Section Id - assuming we are sending the id in params
        const {sectionId} = req.body;
        //Delete Section using findbyIdAndDelete
        await Section.findByIdAndDelete(sectionId);

        //Return Response
        return res.status(200).json({
            success: "true",
            message: "Section deleted successfully"
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: "Unbale to delete section, please try again",
            error: error.message
        })
    }
}