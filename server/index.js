import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import teacherModel from './model/teachers.js';
import userModel from './model/users.js';
import courseModel from './model/courses.js';
import studentModel from './model/students.js';
import sessionModel from './model/sessions.js';


const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb+srv://nguyenminhhoangc:Hahaha23@cluster0.osz6hxu.mongodb.net/?appName=Cluster0',)
    .then(() => console.log('Connected to MongoDB'))

const createCodeTeacher = async (model, prefix) => {
    const latest = await model.findOne().sort({ code: -1 }).select('code');
    const year = new Date().getFullYear().toString().slice(-2);

    if (!latest) {
        return `${prefix}${year}000011`;
    }

    const nextCode = (parseInt(latest.code.slice(-6), 10) + 1)
        .toString()
        .padStart(6, '0');

    return `${prefix}${year}${nextCode}`;
};

const createCodeStudent = async (model, prefix) => {
    const latest = await model.findOne().sort({ code: -1 }).select('code');
    const year = new Date().getFullYear().toString().slice(-2);

    if (!latest) {
        return `${prefix}${year}000101`;
    }

    const nextCode = (parseInt(latest.code.slice(-6), 10) + 1)
        .toString()
        .padStart(6, '0');

    return `${prefix}${year}${nextCode}`;
};

const generateToken = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const getAuthenticatedUser = async (req) => {
    const token = req.headers.authorization?.split(' ')[1] || req.query.token || req.body?.token;

    if (!token) {
        return null;
    }

    const session = await sessionModel.findOne({ token, isActive: true });
    if (!session) {
        return null;
    }

    const user = await userModel.findById(session.userId);
    if (!user) {
        return null;
    }

    await sessionModel.updateOne({ _id: session._id }, { lastActiveAt: new Date() });

    return { token, session, user };
};

//tạo mới giáo viên
app.post("/register/teachers", async (req, res) => {
    try {
        const { name, email, password, phoneNumber, address, identity, dob, role, type, editer } = req.body;
        if (!name || !email || !password || !phoneNumber || !address || !identity || !dob || !role || !type || !editer) {
            return (
                res.status(400).json({
                    message: "Vui lòng điền đầy đủ thông tin"
                })
            )
        }
        const checkEmail = await userModel.findOne({ email });
        if (checkEmail) {
            return (
                res.status(400).json({
                    message: "Email đã tồn tại"
                })
            )
        }
        const checkPhoneNumber = await userModel.findOne({ phoneNumber });
        if (checkPhoneNumber) {
            return (
                res.status(400).json({
                    message: "Số điện thoại đã tồn tại"
                })
            )
        }
        const checkIdentity = await userModel.findOne({ identity });
        if (checkIdentity) {
            return (
                res.status(400).json({
                    message: "Số CCCD đã tồn tại"
                })
            )
        }
        const code = await createCodeTeacher(teacherModel, 'MC');
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            name,
            email,
            password: hashedPassword,
            phoneNumber,
            address,
            identity,
            dob,
            role
        });
        const teacher = await teacherModel.create({
            type,
            code,
            editer,
            userID: user._id
        });
        res.status(201).json({
            message: "Tạo mới thành công"
        });
    }
    catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
})


//tạo mới học sinh
app.post("/register/students", async (req, res) => {
    try {
        const { name, email, password, phoneNumber, address, identity, dob, role, type, teacherId } = req.body;
        if (!name || !email || !password || !phoneNumber || !address || !identity || !dob || !role || !type || !teacherId) {
            return res.status(400).json({
                message: "Vui lòng điền đầy đủ thông tin"
            });
        }

        const checkEmail = await userModel.findOne({ email });
        if (checkEmail) {
            return res.status(400).json({
                message: "Email đã tồn tại"
            });
        }

        const checkPhoneNumber = await userModel.findOne({ phoneNumber });
        if (checkPhoneNumber) {
            return res.status(400).json({
                message: "Số điện thoại đã tồn tại"
            });
        }

        const checkIdentity = await userModel.findOne({ identity });
        if (checkIdentity) {
            return res.status(400).json({
                message: "Số CCCD đã tồn tại"
            });
        }

        const code = await createCodeStudent(studentModel, 'MC');
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            name,
            email,
            password: hashedPassword,
            phoneNumber,
            address,
            identity,
            dob,
            role
        });

        await studentModel.create({
            type,
            code,
            teacherId,
            userID: user._id
        });

        return res.status(201).json({
            message: "Đăng ký thành công"
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});
//tạo mới khóa học
app.post("/courses", async (req, res) => {
    try {
        const { name, code, title, content, teacherId } = req.body;
        if (!name || !code || !title || !content || !teacherId) {
            return res.status(400).json({
                message: "Thiếu thông tin bắt buộc"
            });
        }
        const course = await courseModel.create({
            name,
            code,
            title,
            content,
            teacherId
        });
        return res.status(201).json({
            message: "Tạo mới thành công",
            data: course
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// lấy danh sách tất cả khóa học
app.get("/courses", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = (req.query.search || '').trim();
        
        if (page < 1 || limit < 1) {
            return res.status(400).json({
                message: "Page và limit phải lớn hơn 0"
            });
        }
        
        const skip = (page - 1) * limit;
        const searchFilter = search
            ? { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
            : {};
        
        const courses = await courseModel
            .find({ isDeleted: false, ...searchFilter })
            .populate({
                path: 'teacherId',
                select: 'userID',
                populate: {
                    path: 'userID',
                    select: 'name'
                }
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        const totalCourses = await courseModel.countDocuments({ isDeleted: false, ...searchFilter });
        const totalPages = Math.ceil(totalCourses / limit);
        
        return res.status(200).json({
            message: "thành công",
            data: courses,
            pagination: {
                currentPage: page,
                limit,
                totalPages,
                totalCourses
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// xóa khóa học theo code
app.delete("/courses/:code", async (req, res) => {
    try {
        const { code } = req.params;

        const course = await courseModel.findOne({ code });
        if (!course) {
            return res.status(404).json({
                message: "Khóa học không tồn tại"
            });
        }

        if (course.isDeleted) {
            return res.status(400).json({
                message: "Khóa học đã được xóa trước đó"
            });
        }

        await courseModel.findByIdAndUpdate(course._id, { isDeleted: true }, { new: true });

        return res.status(200).json({
            message: "Xóa khóa học thành công"
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// lấy danh sách giáo viên
app.get('/teachers', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const teachers = await teacherModel
            .find({ isDeleted: false })
            .populate({
                path: 'userID',
                select: 'name email phoneNumber address identity dob avatar'
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalTeachers = await teacherModel.countDocuments({ isDeleted: false });
        const totalPages = Math.ceil(totalTeachers / limit);

        return res.status(200).json({
            message: 'Lấy danh sách giáo viên thành công',
            data: {
                teachers: teachers,
                pagination: {
                    currentPage: page,
                    limit: limit,
                    totalPages: totalPages,
                    totalTeachers: totalTeachers
                }
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// cập nhật giáo viên
app.put('/teachers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, phoneNumber, address, identity, dob, editer, type } = req.body;

        const teacher = await teacherModel.findById(id);
        if (!teacher || teacher.isDeleted) {
            return res.status(404).json({ message: 'Giáo viên không tồn tại' });
        }

        const userUpdateData = {
            name,
            email,
            phoneNumber,
            address,
            identity,
            dob
        };

        if (password) {
            userUpdateData.password = await bcrypt.hash(password, 10);
        }

        // Cập nhật user liên quan
        await userModel.findByIdAndUpdate(teacher.userID, userUpdateData, { new: true });

        // Cập nhật teacher
        await teacherModel.findByIdAndUpdate(id, {
            editer,
            type
        }, { new: true });

        return res.status(200).json({ message: 'Cập nhật giáo viên thành công' });
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

// xóa giáo viên
app.delete('/teachers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = await teacherModel.findById(id);
        if (!teacher || teacher.isDeleted) {
            return res.status(404).json({ message: 'Giáo viên không tồn tại' });
        }

        await teacherModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });

        return res.status(200).json({ message: 'Xóa giáo viên thành công' });
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

// cập nhật khóa học theo code
app.put('/courses/:code', async (req, res) => {
    try {
        const { code } = req.params;
        const { name, newCode, title, content, teacherId } = req.body;

        const course = await courseModel.findOne({ code });
        if (!course) {
            return res.status(404).json({
                message: 'Khóa học không tồn tại'
            });
        }

        if (!name || !newCode || !title || !content || !teacherId) {
            return res.status(400).json({
                message: 'Thiếu thông tin bắt buộc'
            });
        }

        const updatedCourse = await courseModel.findByIdAndUpdate(
            course._id,
            {
                name,
                code: newCode,
                title,
                content,
                teacherId
            },
            { new: true }
        );

        return res.status(200).json({
            message: 'Cập nhật khóa học thành công',
            data: updatedCourse
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Đăng nhập
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Vui lòng nhập email và mật khẩu'
            });
        }

        const checkEmail = await userModel.findOne({ email });
        if (!checkEmail) {
            return res.status(401).json({
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        const checkPassword = await bcrypt.compare(password, checkEmail.password);
        if (!checkPassword) {
            return res.status(401).json({
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        const token = generateToken();
        await sessionModel.create({
            userId: checkEmail._id,
            token: token,
            userAgent: req.headers['user-agent'],
            ipAddress: req.ip
        });

        return res.status(200).json({
            message: 'Đăng nhập thành công',
            data: {
                token: token,
                _id: checkEmail._id,
                name: checkEmail.name,
                email: checkEmail.email,
                role: checkEmail.role,
                phoneNumber: checkEmail.phoneNumber,
                address: checkEmail.address,
                identity: checkEmail.identity,
                dob: checkEmail.dob,
                avatar: checkEmail.avatar
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});


app.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || req.query.token;

        if (!token) {
            return res.status(401).json({
                message: 'Không có token'
            });
        }

        const session = await sessionModel.findOne({ token, isActive: true });
        if (!session) {
            return res.status(401).json({
                message: 'Session không hợp lệ hoặc hết hạn'
            });
        }

        const user = await userModel.findById(session.userId);
        if (!user) {
            return res.status(404).json({
                message: 'Người dùng không tồn tại'
            });
        }

        let extraProfile = {};
        if (user.role === 'TEACHER') {
            const teacher = await teacherModel.findOne({ userID: user._id, isDeleted: false });
            extraProfile = {
                editer: teacher?.editer || false,
                teacherId: teacher?._id || null
            };
        }

        if (user.role === 'STUDENT') {
            const student = await studentModel.findOne({ userID: user._id, isDeleted: false });
            extraProfile = {
                studentId: student?._id || null,
                teacherId: student?.teacherId || null
            };
        }

        // Update lastActiveAt
        await sessionModel.updateOne({ _id: session._id }, { lastActiveAt: new Date() });

        return res.status(200).json({
            message: 'Lấy thông tin người dùng thành công',
            data: {
                token: token,
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phoneNumber: user.phoneNumber,
                address: user.address,
                identity: user.identity,
                dob: user.dob,
                avatar: user.avatar,
                ...extraProfile
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Đổi mật khẩu
app.post('/change-password', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const { oldPassword, newPassword } = req.body;

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                message: 'Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới'
            });
        }

        const user = await userModel.findById(auth.user._id);
        if (!user) {
            return res.status(404).json({
                message: 'Người dùng không tồn tại'
            });
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: 'Mật khẩu cũ không đúng'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await userModel.findByIdAndUpdate(user._id, { password: hashedPassword });

        return res.status(200).json({
            message: 'Đổi mật khẩu thành công'
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Logout - mark session as inactive
app.post('/logout', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || req.body.token;

        if (!token) {
            return res.status(400).json({
                message: 'Không có token'
            });
        }

        await sessionModel.updateOne({ token }, { isActive: false });

        return res.status(200).json({
            message: 'Đăng xuất thành công'
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Danh sách khóa học student đang tham gia
app.get('/my-courses', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const search = (req.query.search || '').trim();

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (auth.user.role !== 'STUDENT') {
            return res.status(403).json({
                message: 'Chỉ học sinh mới xem được mục này'
            });
        }

        const student = await studentModel
            .findOne({ userID: auth.user._id, isDeleted: false })
            .populate({
                path: 'courseIds',
                populate: {
                    path: 'teacherId',
                    populate: {
                        path: 'userID',
                        select: 'name email'
                    }
                }
            });

        if (!student) {
            return res.status(404).json({
                message: 'Không tìm thấy hồ sơ học sinh'
            });
        }

        const completedIds = new Set((student.completedCourseIds || []).map((item) => String(item._id || item)));
        const activeCourses = (student.courseIds || []).filter((course) => {
            const isNotCompleted = !completedIds.has(String(course._id));
            const matchesSearch = !search || new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(course.name || '');
            return isNotCompleted && matchesSearch;
        });

        return res.status(200).json({
            message: 'Lấy danh sách khóa học đang học thành công',
            data: {
                courses: activeCourses
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Danh sách khóa học đã hoàn thành
app.get('/completed-courses', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const search = (req.query.search || '').trim();

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (auth.user.role !== 'STUDENT') {
            return res.status(403).json({
                message: 'Chỉ học sinh mới xem được mục này'
            });
        }

        const student = await studentModel
            .findOne({ userID: auth.user._id, isDeleted: false })
            .populate({
                path: 'completedCourseIds',
                populate: {
                    path: 'teacherId',
                    populate: {
                        path: 'userID',
                        select: 'name email'
                    }
                }
            });

        if (!student) {
            return res.status(404).json({
                message: 'Không tìm thấy hồ sơ học sinh'
            });
        }

        const completedCourses = (student.completedCourseIds || []).filter((course) => {
            return !search || new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(course.name || '');
        });

        return res.status(200).json({
            message: 'Lấy danh sách khóa học đã hoàn thành thành công',
            data: {
                courses: completedCourses
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Đánh dấu hoàn thành khóa học
app.post('/courses/:code/complete', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (auth.user.role !== 'STUDENT') {
            return res.status(403).json({
                message: 'Chỉ học sinh mới có thể hoàn thành khóa học'
            });
        }

        const { code } = req.params;
        const course = await courseModel.findOne({ code, isDeleted: false });

        if (!course) {
            return res.status(404).json({
                message: 'Khóa học không tồn tại'
            });
        }

        const student = await studentModel.findOne({ userID: auth.user._id, isDeleted: false });

        if (!student) {
            return res.status(404).json({
                message: 'Không tìm thấy hồ sơ học sinh'
            });
        }

        const courseId = course._id;
        const inCourseList = (student.courseIds || []).some((item) => String(item) === String(courseId));

        if (!inCourseList) {
            return res.status(403).json({
                message: 'Bạn chưa tham gia khóa học này'
            });
        }

        const alreadyCompleted = (student.completedCourseIds || []).some((item) => String(item) === String(courseId));

        if (alreadyCompleted) {
            return res.status(400).json({
                message: 'Khóa học đã được hoàn thành trước đó'
            });
        }

        await studentModel.updateOne(
            { _id: student._id },
            {
                $pull: { courseIds: courseId },
                $addToSet: { completedCourseIds: courseId }
            }
        );

        return res.status(200).json({
            message: 'Xác nhận hoàn thành khóa học thành công'
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Các khóa quản lý đào tạo
app.get('/my-teacher-courses', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const search = (req.query.search || '').trim();

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (auth.user.role !== 'TEACHER') {
            return res.status(403).json({
                message: 'Chỉ giáo viên mới xem được mục này'
            });
        }

        const teacher = await teacherModel.findOne({ userID: auth.user._id, isDeleted: false });

        if (!teacher) {
            return res.status(404).json({
                message: 'Không tìm thấy hồ sơ giáo viên'
            });
        }

        const courses = await courseModel
            .find({ teacherId: teacher._id, isDeleted: false })
            .populate({
                path: 'teacherId',
                populate: {
                    path: 'userID',
                    select: 'name email'
                }
            })
            .sort({ createdAt: -1 });

        const filteredCourses = search
            ? courses.filter((course) => new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(course.name || ''))
            : courses;

        return res.status(200).json({
            message: 'Lấy danh sách khóa học của giáo viên thành công',
            data: {
                courses: filteredCourses,
                editer: teacher.editer
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Danh sách học sinh của giáo viên
app.get('/students', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        const studentFilter = { isDeleted: false };

        if (auth.user.role === 'TEACHER') {
            const teacher = await teacherModel.findOne({ userID: auth.user._id, isDeleted: false });

            if (!teacher) {
                return res.status(404).json({
                    message: 'Không tìm thấy hồ sơ giáo viên'
                });
            }

            studentFilter.teacherId = teacher._id;
        } else if (auth.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Không có quyền truy cập danh sách nhân viên'
            });
        }

        const students = await studentModel
            .find(studentFilter)
            .populate({ path: 'userID', select: 'name email phoneNumber address identity dob' })
            .populate({ path: 'teacherId', select: 'userID', populate: { path: 'userID', select: 'name email' } })
            .populate({ path: 'courseIds', match: { isDeleted: false }, select: 'name code title teacherId' })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalStudents = await studentModel.countDocuments(studentFilter);
        const totalPages = Math.ceil(totalStudents / limit);

        return res.status(200).json({
            message: 'Thành công',
            data: {
                students: students,
                pagination: {
                    currentPage: page,
                    limit: limit,
                    totalPages: totalPages,
                    totalStudents: totalStudents
                }
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Admin/giáo viên thêm khóa học cho nhân viên
app.post('/students/:id/courses', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const { id } = req.params;
        const { courseId } = req.body;

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (auth.user.role !== 'TEACHER' && auth.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Chỉ admin hoặc giáo viên mới có thể thêm khóa học cho nhân viên'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: 'ID không hợp lệ'
            });
        }

        const teacher = auth.user.role === 'TEACHER'
            ? await teacherModel.findOne({ userID: auth.user._id, isDeleted: false })
            : null;

        if (auth.user.role === 'TEACHER' && !teacher) {
            return res.status(404).json({
                message: 'Không tìm thấy hồ sơ giáo viên'
            });
        }

        const student = await studentModel.findOne({ _id: id, isDeleted: false });
        if (!student) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        if (auth.user.role === 'TEACHER' && String(student.teacherId) !== String(teacher._id)) {
            return res.status(403).json({
                message: 'Bạn không có quyền chỉnh sửa nhân viên này'
            });
        }

        const course = await courseModel.findOne({ _id: courseId, isDeleted: false });
        if (!course) {
            return res.status(404).json({
                message: 'Khóa học không tồn tại'
            });
        }

        if (auth.user.role === 'TEACHER' && String(course.teacherId) !== String(teacher._id)) {
            return res.status(403).json({
                message: 'Chỉ được thêm khóa học do bạn phụ trách'
            });
        }

        const isLearningCourse = (student.courseIds || []).some((item) => String(item) === String(course._id));
        if (isLearningCourse) {
            return res.status(400).json({
                message: 'Nhân viên đang học khóa học này'
            });
        }

        const isCompletedCourse = (student.completedCourseIds || []).some((item) => String(item) === String(course._id));
        if (isCompletedCourse) {
            return res.status(400).json({
                message: 'Nhân viên đã hoàn thành khóa học này'
            });
        }

        await studentModel.updateOne(
            { _id: student._id },
            {
                $addToSet: { courseIds: course._id }
            }
        );

        return res.status(200).json({
            message: 'Thêm khóa học cho nhân viên thành công'
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// Admin/giáo viên gỡ khóa học của nhân viên
app.delete('/students/:id/courses/:courseId', async (req, res) => {
    try {
        const auth = await getAuthenticatedUser(req);
        const { id, courseId } = req.params;

        if (!auth) {
            return res.status(401).json({
                message: 'Không có token hoặc session không hợp lệ'
            });
        }

        if (auth.user.role !== 'TEACHER' && auth.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Chỉ admin hoặc giáo viên mới có thể gỡ khóa học của nhân viên'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: 'ID không hợp lệ'
            });
        }

        const teacher = auth.user.role === 'TEACHER'
            ? await teacherModel.findOne({ userID: auth.user._id, isDeleted: false })
            : null;

        if (auth.user.role === 'TEACHER' && !teacher) {
            return res.status(404).json({
                message: 'Không tìm thấy hồ sơ giáo viên'
            });
        }

        const student = await studentModel.findOne({ _id: id, isDeleted: false });
        if (!student) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        if (auth.user.role === 'TEACHER' && String(student.teacherId) !== String(teacher._id)) {
            return res.status(403).json({
                message: 'Bạn không có quyền chỉnh sửa nhân viên này'
            });
        }

        const course = await courseModel.findOne({ _id: courseId, isDeleted: false });
        if (!course) {
            return res.status(404).json({
                message: 'Khóa học không tồn tại'
            });
        }

        if (auth.user.role === 'TEACHER' && String(course.teacherId) !== String(teacher._id)) {
            return res.status(403).json({
                message: 'Chỉ được gỡ khóa học do bạn phụ trách'
            });
        }

        await studentModel.updateOne(
            { _id: student._id },
            {
                $pull: {
                    courseIds: course._id,
                    completedCourseIds: course._id
                }
            }
        );

        return res.status(200).json({
            message: 'Gỡ khóa học của nhân viên thành công'
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

// cập nhật học sinh
app.put('/students/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, phoneNumber, address, identity, dob, type, teacherId } = req.body;

        const student = await studentModel.findById(id);
        if (!student || student.isDeleted) {
            return res.status(404).json({ message: 'Học sinh không tồn tại' });
        }

        const userUpdateData = {
            name,
            email,
            phoneNumber,
            address,
            identity,
            dob
        };

        if (password) {
            userUpdateData.password = await bcrypt.hash(password, 10);
        }

        // Cập nhật user liên quan
        await userModel.findByIdAndUpdate(student.userID, userUpdateData, { new: true });

        // Cập nhật student
        await studentModel.findByIdAndUpdate(id, {
            type,
            teacherId
        }, { new: true });

        return res.status(200).json({ message: 'Cập nhật học sinh thành công' });
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

// xóa học sinh
app.delete('/students/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const student = await studentModel.findById(id);
        if (!student || student.isDeleted) {
            return res.status(404).json({ message: 'Học sinh không tồn tại' });
        }

        await studentModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });

        return res.status(200).json({ message: 'Xóa học sinh thành công' });
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

// Lấy dữ liệu báo cáo
app.get('/statistics', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || req.query.token;

        if (!token) {
            return res.status(401).json({
                message: 'lỗi'
            });
        }

        const session = await sessionModel.findOne({ token, isActive: true });
        if (!session) {
            return res.status(401).json({
                message: 'Session không hợp lệ'
            });
        }

        const user = await userModel.findById(session.userId);
        if (!user) {
            return res.status(404).json({
                message: 'Người dùng không tồn tại'
            });
        }

        if (user.role === 'TEACHER') {
            const teacher = await teacherModel.findOne({ userID: user._id }).populate('userID');
            if (!teacher) {
                return res.status(404).json({
                    message: 'Không tìm thấy hồ sơ giáo viên'
                });
            }

            const assignedStudents = await studentModel.find({ teacherId: teacher?._id, isDeleted: false });
            const studentCount = assignedStudents.length;
            const courseCount = teacher?.courseIds?.length || 0;

            let totalAssignedCourses = 0;
            let totalCompletedCourses = 0;

            assignedStudents.forEach((student) => {
                totalAssignedCourses += (student.courseIds?.length || 0) + (student.completedCourseIds?.length || 0);
                totalCompletedCourses += student.completedCourseIds?.length || 0;
            });

            const completionRate = totalAssignedCourses > 0
                ? Math.round((totalCompletedCourses / totalAssignedCourses) * 100)
                : 0;

            return res.status(200).json({
                message: 'Thành công',
                data: {
                    studentCount: studentCount,
                    courseCount: courseCount,
                    completionRate: completionRate
                }
            });
        }

        if (user.role === 'ADMIN') {
            const totalTeachers = await teacherModel.countDocuments();
            const totalStudents = await studentModel.countDocuments();
            const totalCourses = await courseModel.countDocuments({ isDeleted: false });

            const allStudents = await studentModel.find({ isDeleted: false });
            let totalAssignedCourses = 0;
            let totalCompletedCourses = 0;

            allStudents.forEach((student) => {
                totalAssignedCourses += (student.courseIds?.length || 0) + (student.completedCourseIds?.length || 0);
                totalCompletedCourses += student.completedCourseIds?.length || 0;
            });

            const overallCompletionRate = totalAssignedCourses > 0
                ? Math.round((totalCompletedCourses / totalAssignedCourses) * 100)
                : 0;

            return res.status(200).json({
                message: 'Thành công',
                data: {
                    totalTeachers: totalTeachers,
                    totalStudents: totalStudents,
                    totalCourses: totalCourses,
                    overallCompletionRate: overallCompletionRate,
                    totalCompletedCourses: totalCompletedCourses,
                    totalAssignedCourses: totalAssignedCourses
                }
            });
        }

        return res.status(403).json({
            message: 'Không có quyền truy cập'
        });
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

app.listen(8080, () => {
    console.log('Server is running on port 8080');
});

