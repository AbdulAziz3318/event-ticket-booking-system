import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import {
  authenticate,
  authorizeAdmin,
  AuthRequest
} from "../../src/middleware/authenticate";

const secret = "test_secret_for_auth";

const createResponse = () => {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis()
  };
  return res as unknown as Response & typeof res;
};

const createRequest = (authorization?: string) =>
  ({
    headers: authorization ? { authorization } : {}
  } as unknown as AuthRequest);

describe("authenticate middleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = secret;
  });

  it("rejects a missing bearer token", () => {
    const req = createRequest();
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an invalid token", () => {
    const req = createRequest("Bearer not-a-jwt");
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an expired token", () => {
    const token = jwt.sign(
      { userId: "user123", role: "USER" },
      secret,
      { expiresIn: -1 }
    );
    const req = createRequest(`Bearer ${token}`);
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it.each([
    [{ role: "USER" }],
    [{ userId: "", role: "USER" }],
    [{ userId: "user123", role: "SUPERADMIN" }]
  ])("rejects a token with an invalid payload: %o", (payload) => {
    const token = jwt.sign(payload, secret);
    const req = createRequest(`Bearer ${token}`);
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it.each(["USER", "ADMIN"] as const)(
    "attaches a valid %s principal and continues",
    (role) => {
      const token = jwt.sign({ userId: "user123", role }, secret);
      const req = createRequest(`Bearer ${token}`);
      const res = createResponse();
      const next = jest.fn() as NextFunction;

      authenticate(req, res, next);

      expect(req.user).toEqual({ userId: "user123", role });
      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    }
  );
});

describe("authorizeAdmin middleware", () => {
  it("allows administrators", () => {
    const req = createRequest();
    req.user = { userId: "admin123", role: "ADMIN" };
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authorizeAdmin(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it.each([
    undefined,
    { userId: "user123", role: "USER" as const }
  ])("denies missing or USER principals: %o", (user) => {
    const req = createRequest();
    req.user = user;
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authorizeAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
