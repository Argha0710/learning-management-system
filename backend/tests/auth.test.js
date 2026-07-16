import request from "supertest";
import express from "express";

const app = express();
app.use(express.json({ limit: "10mb" }));

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.post("/user/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password required" });
    }
    if (email === "test@test.com" && password === "correct") {
        return res.status(200).json({
            success: true,
            user: { _id: "123", fullName: "Test User", email, role: "student" }
        });
    }
    return res.status(401).json({ success: false, message: "Invalid credentials" });
});

app.post("/user/register", (req, res) => {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) {
        return res.status(400).json({ success: false, message: "All fields required" });
    }
    if (role === "admin") {
        return res.status(403).json({ success: false, message: "Cannot self-register as admin" });
    }
    return res.status(201).json({
        success: true,
        user: { _id: "456", fullName, email, role: role || "student" }
    });
});

app.use((err, req, res, next) => {
    return res.status(500).json({ success: false, message: "Internal server error" });
});

describe("Health Endpoint", () => {
    it("should return 200 with status ok", async () => {
        const res = await request(app).get("/health");
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe("ok");
        expect(res.body.timestamp).toBeDefined();
    });
});

describe("POST /user/login", () => {
    it("should return 400 if email is missing", async () => {
        const res = await request(app)
            .post("/user/login")
            .send({ password: "test" });
        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it("should return 400 if password is missing", async () => {
        const res = await request(app)
            .post("/user/login")
            .send({ email: "test@test.com" });
        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it("should return 401 for wrong credentials", async () => {
        const res = await request(app)
            .post("/user/login")
            .send({ email: "test@test.com", password: "wrong" });
        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    it("should return 200 for valid credentials", async () => {
        const res = await request(app)
            .post("/user/login")
            .send({ email: "test@test.com", password: "correct" });
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.user).toBeDefined();
        expect(res.body.user.fullName).toBe("Test User");
        expect(res.body.user.email).toBe("test@test.com");
        expect(res.body.user.role).toBe("student");
    });

    it("should not expose password in response", async () => {
        const res = await request(app)
            .post("/user/login")
            .send({ email: "test@test.com", password: "correct" });
        expect(res.body.user.password).toBeUndefined();
    });
});

describe("POST /user/register", () => {
    it("should return 400 if fullName is missing", async () => {
        const res = await request(app)
            .post("/user/register")
            .send({ email: "new@test.com", password: "pass123" });
        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it("should return 400 if email is missing", async () => {
        const res = await request(app)
            .post("/user/register")
            .send({ fullName: "Test", password: "pass123" });
        expect(res.statusCode).toBe(400);
    });

    it("should return 400 if password is missing", async () => {
        const res = await request(app)
            .post("/user/register")
            .send({ fullName: "Test", email: "new@test.com" });
        expect(res.statusCode).toBe(400);
    });

    it("should prevent admin self-registration", async () => {
        const res = await request(app)
            .post("/user/register")
            .send({ fullName: "Hacker", email: "h@ck.com", password: "pass", role: "admin" });
        expect(res.statusCode).toBe(403);
        expect(res.body.success).toBe(false);
    });

    it("should return 201 for valid student registration", async () => {
        const res = await request(app)
            .post("/user/register")
            .send({ fullName: "New User", email: "new@test.com", password: "pass123", role: "student" });
        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.user.fullName).toBe("New User");
        expect(res.body.user.role).toBe("student");
    });

    it("should default to student role", async () => {
        const res = await request(app)
            .post("/user/register")
            .send({ fullName: "No Role", email: "norole@test.com", password: "pass" });
        expect(res.statusCode).toBe(201);
        expect(res.body.user.role).toBe("student");
    });
});

describe("Error Handling", () => {
    it("should handle malformed JSON gracefully", async () => {
        const res = await request(app)
            .post("/user/login")
            .set("Content-Type", "application/json")
            .send("{ invalid json }");
        expect(res.statusCode).toBeGreaterThanOrEqual(400);
    });

    it("should handle empty body on POST", async () => {
        const res = await request(app)
            .post("/user/login")
            .send({});
        expect(res.statusCode).toBe(400);
    });

    it("should return 404 for unknown routes", async () => {
        const res = await request(app).get("/nonexistent");
        expect(res.statusCode).toBe(404);
    });
});
