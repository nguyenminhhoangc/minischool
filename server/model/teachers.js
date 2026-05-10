import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['full-time']
    },
    code:{
        type: String,
        required: true,
        unique: true
    },
    editer: {
        type: Boolean,
        required: true
    },
    isDeleted: {
        type: Boolean,
        default: false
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
    studentIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'school-students'
        }
    ]

}, { timestamps: true });

const teacherModel = mongoose.model('school-teachers', teacherSchema);
export default teacherModel;