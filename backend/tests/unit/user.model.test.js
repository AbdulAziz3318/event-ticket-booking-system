"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const User_1 = __importDefault(require("../../src/models/User"));
describe("User Model", () => {
    it("should create a user with valid details", async () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "abdul@example.com",
            password: "hashedpassword123"
        });
        await expect(user.validate()).resolves.toBeUndefined();
    });
    it("should require a name", async () => {
        const user = new User_1.default({
            email: "abdul@example.com",
            password: "hashedpassword123"
        });
        await expect(user.validate()).rejects.toThrow();
    });
    it("should require an email", async () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            password: "hashedpassword123"
        });
        await expect(user.validate()).rejects.toThrow();
    });
    it("should reject an invalid email", async () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "invalid-email",
            password: "hashedpassword123"
        });
        await expect(user.validate()).rejects.toThrow();
    });
    it("should assign USER as the default role", () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "abdul@example.com",
            password: "hashedpassword123"
        });
        expect(user.role).toBe("USER");
    });
    it("should not accept an unsupported role", async () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "abdul@example.com",
            password: "hashedpassword123",
            role: "SUPERADMIN"
        });
        await expect(user.validate()).rejects.toThrow();
    });
});
