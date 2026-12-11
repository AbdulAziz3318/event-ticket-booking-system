"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const User_1 = __importDefault(require("../../src/models/User"));
describe("User Model", () => {
    it("should create a valid user", () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "abdul@example.com",
            password: "password123",
        });
        const error = user.validateSync();
        expect(error).toBeUndefined();
        expect(user.name).toBe("Abdul Aziz");
        expect(user.email).toBe("abdul@example.com");
        expect(user.role).toBe("USER");
    });
    it("should reject a user without a name", () => {
        const user = new User_1.default({
            email: "abdul@example.com",
            password: "password123",
        });
        const error = user.validateSync();
        expect(error?.errors.name).toBeDefined();
    });
    it("should reject an invalid email", () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "invalid-email",
            password: "password123",
        });
        const error = user.validateSync();
        expect(error?.errors.email).toBeDefined();
    });
    it("should reject a password shorter than 8 characters", () => {
        const user = new User_1.default({
            name: "Abdul Aziz",
            email: "abdul@example.com",
            password: "123",
        });
        const error = user.validateSync();
        expect(error?.errors.password).toBeDefined();
    });
});
