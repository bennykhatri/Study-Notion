const { uploadImageToCloudinary } = require("../utils/imageUploader");
const Profile = require("../models/profile");
const User = require("../models/user");
require("dotenv").config();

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

exports.getAllUserDetails = async(req,res) => {
    try
    {
        const id = req.user.id;
        const userDetails = await User.findById(id).populate("additionalDetails").populate("courses").exec();

        if(!userDetails)
        {
            return res.status(400).json({
                success: false,
                message: "The user doesn't exists"
            })
        }

        return res.status(200).json({
            success: true,
            message: "User data fetched successfully",
            data: userDetails
        })
    }
    catch(error)
    {
        return res.status(500).json({
            success: false,
            message: "Something went wront! User details unavailable"
        })
    }
}

exports.updateDisplayPicture = async(req,res) =>
{
    try
    {
        const displayPicture = req.files.displayPicture;
        const userId = req.user.id;

        const image = await uploadImageToCloudinary(
            displayPicture,
            process.env.FOLDER_NAME,
            1000,
            1000
        )

        console.log(image);
        const updatedProfile = await User.findByIdAndUpdate(
            {_id: userId},
            {image: image.secure_url},
            {returnDocument: "after"}
        )

        return res.status(200).json({
            success: true,
            message: "Image updated successfully",
            data: updatedProfile
        })
    }
    catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message,
        })
      }
}

exports.getEnrolledCourses = async (req,res) =>
{
    try
    {
        const userId = req.user.id;
        const userDetails = await User.findById({_id: userId}.populate("courses").exec());

        if(!userDetails)
        {
            return res.status(400).json({
                success: false,
                message: `Could not find user with id: ${userDetails}`,
              })
        }

        return res.status(200).json({
            success: true,
            message: "Data fetched successully",
            data: userDetails.courses
        })
    }
    catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message,
        })
      }
}