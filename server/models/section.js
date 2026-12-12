const mongoose = require("mongoose");

const section = new mongoose.Schema({
    sectionName: {
        type: String,
    },
    subSection: [{
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "SubSection"
    }]
   
})

// Automatically runs after Section.findByIdAndDelete() or Section.findOneAndDelete()
section.post("findOneAndDelete", async function (deletedSection) {
    if (!deletedSection) return;

    // 1. Auto-update parent Course by removing this Section's ObjectId from courseContent
    await mongoose.model("Course").updateMany(
        { courseContent: deletedSection._id },
        { $pull: { courseContent: deletedSection._id } }
    );

    // 2. Cascade delete all nested SubSections (video lectures) inside this Section
    if (deletedSection.subSection && deletedSection.subSection.length > 0) {
        await mongoose.model("SubSection").deleteMany({
            _id: { $in: deletedSection.subSection }
        });
    }
});


module.exports = mongoose.model("Section", section);