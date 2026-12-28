
const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret_key";

const verifyToken = require("../src/middleware/authMiddleware");
const studentModel = require("../src/model/studentModel");

const {
    registerStudent,
    loginStudent,
    getStudentProfile
} = require("../src/controller/studentController");

function createMockRes() {
    const res = {
        statusCode: 200,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(payload) {
            this.body = payload;
            return this;
        }
    };

    return res;
}

function createMockFile() {
    return {
        filename: "test-profile.jpg",
        path: "test-profile.jpg"
    };
}

describe("authMiddleware (verifyToken)", () => {
    it("returns 401 when Authorization header is missing", () => {
        const req = { headers: {} };
        const res = createMockRes();
        let nextCalled = false;

        verifyToken(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 401);
        assert.equal(res.body.success, false);
    });

    it("returns 401 when Authorization header does not start with Bearer", () => {
        const req = {
            headers: { authorization: "Basic abc123" }
        };

        const res = createMockRes();
        let nextCalled = false;

        verifyToken(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 401);
        assert.equal(res.body.success, false);
    });

    it("returns 403 when token is invalid", () => {
        const req = {
            headers: { authorization: "Bearer invalid.jwt.token" }
        };

        const res = createMockRes();
        let nextCalled = false;

        verifyToken(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 403);
        assert.equal(res.body.success, false);
    });

    it("calls next and sets req.student when token is valid", () => {
        const token = jwt.sign(
            { student_id: 42 },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        const req = {
            headers: { authorization: `Bearer ${token}` }
        };

        const res = createMockRes();
        let nextCalled = false;

        verifyToken(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, true);
        assert.equal(req.student.student_id, 42);
    });
});

describe("studentController", () => {
    let origCreateStudent;
    let origGetStudentByEmail;
    let origGetStudentById;

    beforeEach(() => {
        origCreateStudent = studentModel.createStudent;
        origGetStudentByEmail = studentModel.getStudentByEmail;
        origGetStudentById = studentModel.getStudentById;
    });

    afterEach(() => {
        studentModel.createStudent = origCreateStudent;
        studentModel.getStudentByEmail = origGetStudentByEmail;
        studentModel.getStudentById = origGetStudentById;
    });

    it("registerStudent rejects missing required fields with 400", () => {
        const req = {
            body: { name: "Alice", email: "" }
        };

        const res = createMockRes();

        registerStudent(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(res.body.success, false);
        assert.equal(res.body.message, "Please fill all fields");
    });

    it("registerStudent rejects invalid email format with 400", () => {
        const req = {
            body: {
                name: "Alice",
                email: "not-an-email",
                password: "password123"
            },
            file: createMockFile()
        };

        const res = createMockRes();

        registerStudent(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(
            res.body.message,
            "Please enter a valid email address"
        );
    });

    it("registerStudent rejects short password with 400", () => {
        const req = {
            body: {
                name: "Alice",
                email: "alice@example.com",
                password: "short"
            },
            file: createMockFile()
        };

        const res = createMockRes();

        registerStudent(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(
            res.body.message,
            "Password must be at least 8 characters"
        );
    });

    it("registerStudent returns 409 on duplicate email", (_, done) => {
        studentModel.createStudent = (
            _name,
            _email,
            _hash,
            _profilePicture,
            cb
        ) => {
            cb({ code: "23505" });
        };

        const req = {
            body: {
                name: "Alice",
                email: "alice@example.com",
                password: "password123"
            },
            file: createMockFile()
        };

        const res = createMockRes();
        const originalJson = res.json.bind(res);

        res.json = (payload) => {
            originalJson(payload);

            try {
                assert.equal(res.statusCode, 409);
                assert.equal(
                    res.body.message,
                    "Email is already registered"
                );
                done();
            } catch (error) {
                done(error);
            }

            return res;
        };

        registerStudent(req, res);
    });

    it("registerStudent returns 201 on valid input", (_, done) => {
        studentModel.createStudent = (
            _name,
            _email,
            _hash,
            _profilePicture,
            cb
        ) => {
            cb(null);
        };

        const req = {
            body: {
                name: "Alice",
                email: "alice@example.com",
                password: "password123"
            },
            file: createMockFile()
        };

        const res = createMockRes();
        const originalJson = res.json.bind(res);

        res.json = (payload) => {
            originalJson(payload);

            try {
                assert.equal(res.statusCode, 201);
                assert.equal(res.body.success, true);
                assert.equal(
                    res.body.profile_picture,
                    "/uploads/test-profile.jpg"
                );
                done();
            } catch (error) {
                done(error);
            }

            return res;
        };

        registerStudent(req, res);
    });

    it("loginStudent rejects missing email or password with 400", () => {
        const req = {
            body: { email: "alice@example.com" }
        };

        const res = createMockRes();

        loginStudent(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(res.body.success, false);
    });

    it("loginStudent returns 401 when email is not found", () => {
        studentModel.getStudentByEmail = (_email, cb) => {
            cb(null, []);
        };

        const req = {
            body: {
                email: "missing@example.com",
                password: "password123"
            }
        };

        const res = createMockRes();

        loginStudent(req, res);

        assert.equal(res.statusCode, 401);
        assert.equal(
            res.body.message,
            "Invalid email or password"
        );
    });

    it("loginStudent returns 401 when password is incorrect", (_, done) => {
        const hash = bcrypt.hashSync("correct_password", 4);

        studentModel.getStudentByEmail = (_email, cb) => {
            cb(null, [{
                student_id: 1,
                name: "Alice",
                email: "alice@example.com",
                password_hash: hash
            }]);
        };

        const req = {
            body: {
                email: "alice@example.com",
                password: "wrong_password"
            }
        };

        const res = createMockRes();
        const originalJson = res.json.bind(res);

        res.json = (payload) => {
            originalJson(payload);

            try {
                assert.equal(res.statusCode, 401);
                assert.equal(
                    res.body.message,
                    "Invalid email or password"
                );
                done();
            } catch (error) {
                done(error);
            }

            return res;
        };

        loginStudent(req, res);
    });

    it("loginStudent returns 200 and JWT token on valid credentials", (_, done) => {
        const hash = bcrypt.hashSync("password123", 4);

        studentModel.getStudentByEmail = (_email, cb) => {
            cb(null, [{
                student_id: 7,
                name: "Alice",
                email: "alice@example.com",
                password_hash: hash,
                role: "Student",
                profile_picture: "/uploads/alice.jpg"
            }]);
        };

        const req = {
            body: {
                email: "alice@example.com",
                password: "password123"
            }
        };

        const res = createMockRes();
        const originalJson = res.json.bind(res);

        res.json = (payload) => {
            originalJson(payload);

            try {
                assert.equal(res.statusCode, 200);
                assert.equal(res.body.success, true);
                assert.ok(res.body.token);
                assert.equal(res.body.student.student_id, 7);
                done();
            } catch (error) {
                done(error);
            }

            return res;
        };

        loginStudent(req, res);
    });

    it("getStudentProfile returns 404 when student is not found", () => {
        studentModel.getStudentById = (_id, cb) => {
            cb(null, []);
        };

        const req = {
            student: { student_id: 999 }
        };

        const res = createMockRes();

        getStudentProfile(req, res);

        assert.equal(res.statusCode, 404);
        assert.equal(res.body.success, false);
    });

    it("getStudentProfile returns 200 with student data when found", () => {
        studentModel.getStudentById = (id, cb) => {
            cb(null, [{
                student_id: id,
                name: "Alice",
                email: "alice@example.com"
            }]);
        };

        const req = {
            student: { student_id: 7 }
        };

        const res = createMockRes();

        getStudentProfile(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.success, true);
        assert.equal(res.body.student.student_id, 7);
    });
});
