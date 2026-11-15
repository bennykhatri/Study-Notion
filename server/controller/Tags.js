const Tag = require("../models/tags");

//Create tag handler function

exports.createTag = async(req,res) => 
{
    try
    {
        //Fetch name and description from request body
        const {name, description} = req.body;

        //Validation of values
        if(!name || !description)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        //Create entry in DB
        const tagDetails = await Tag.create({
            name: name,
            decription: description
        })
        console.log(tagDetails);

        return res.status(200).json({
            success: true,
            message: "Tag created successfully"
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

exports.showAllTags = async(req, res) => 
{
    try
    {
        const allTags = await Tag.find({}, {name:true, desciption:true});

        return res.status(200).json({
            success: true,
            message: "All tags returned successfully",
            allTags
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

