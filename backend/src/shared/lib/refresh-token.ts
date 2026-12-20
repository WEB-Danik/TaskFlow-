import {randomBytes, createHash} from "node:crypto";

function generateRefreshToken() {
    return randomBytes(64).toString('hex');
}

function hashRefreshToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
}

export { generateRefreshToken, hashRefreshToken };