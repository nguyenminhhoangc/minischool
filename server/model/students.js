import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['part-time', 'full-time']
    },
    code:{
        type: String,
        required: true,
        unique: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    teacherId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'school-teachers',
        required: true
    },
    userID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'school-users',
        required: true
    },
    courseIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'school-courses'
        }
    ],
    completedCourseIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'school-courses'
        }
    ]

}, { timestamps: true });

const studentModel = mongoose.model('school-students', studentSchema);

export default studentModel;