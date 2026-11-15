const Profile = require("../models/profile");
const User = require("../models/user");

exports.updateProfile = async (req, res) => 
{
    try
    {
        //Get Data
        const {dateOfBirth="", about="", contactNumber, gender} = req.body;

        //Get User Id
        const id = req.user.id;

        //Validation
        if(!contactNumber || !gender || !id)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        //Find Profile
        const userDetails = await User.findById(id);
        const profileId = userDetails.additionalDetails;
        const profileDetails = await Profile.findById(profileId);

        //Update Profile
        profileDetails.dateOfBirth = dateOfBirth;
        profileDetails.about = about;
        profileDetails.gender = gender;
        profileDetails.contactNumber = contactNumber;

        await profileDetails.save();

        //Return Response
        return res.status(200).json({
            success: true,
            message: "Profile Updated Successfully",
            profileDetails
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            error: error.message
        })
    }
}

exports.deleteAccount = async (req, res) =>
{
    try
    {
        //Get Id
        const id = req.user.id;

        //Validation
        const userDetails = await User.findById(id);

        if(!userDetails)
        {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }
        //Delete Profile
        await Profile.findByIdAndDelete({_id: userDetails.additionalDetails});

        //Delete User
        await User.findByIdAndDelete({_id: id});

        //Homework - unenroll user from all enrolled courses
        //What is a CRON job

        //Return Response
        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: "User cannot be deleted"
        })
    }
}