
import { SignJWT, jwtVerify } from "jose";

const secret = process.env.JWT_SECRET;

if (!secret) {
    throw new Error("JWT_SECRET is not defined");
}

const secretKey = new TextEncoder().encode(secret);

export const signAccessToken = async (userId: string): Promise<string> => {
    return new SignJWT({ userId })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("15m")
        .sign(secretKey);
};

export const verifyToken = async (token: string) => {
    const { payload } = await jwtVerify(token, secretKey);

    return payload;
};
