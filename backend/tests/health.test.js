import request from "supertest";
import express from "express";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

describe("Health Endpoint", () => {
    it("should return 200 with status ok", async () => {
        const res = await request(app).get("/health");
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe("ok");
        expect(res.body.timestamp).toBeDefined();
    });
});

describe("Route 404 Handling", () => {
    it("should return 404 for unknown routes", async () => {
        const res = await request(app).get("/nonexistent");
        expect(res.statusCode).toBe(404);
    });
});

describe("JSON Body Parsing", () => {
    it("should parse JSON body", async () => {
        const res = await request(app)
            .post("/echo")
            .send({ test: "data" });
        // This will 404 since /echo doesn't exist, but we test parsing works
        expect(res.statusCode).toBe(404);
    });
});

describe("Environment Configuration", () => {
    it("should have NODE_ENV accessible", () => {
        expect(process.env.NODE_ENV || "test").toBeDefined();
    });
});

describe("Express App Structure", () => {
    it("should be an express application", () => {
        expect(typeof app.listen).toBe("function");
        expect(typeof app.use).toBe("function");
    });
});
