import jwt, { SignOptions } from "jsonwebtoken";
import config from "../config";
import { IAuthUser } from "../types/express";

const generateToken = (payload: IAuthUser): string => {
  return jwt.sign(payload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in as SignOptions["expiresIn"],
  });
};

const verifyToken = (token: string): IAuthUser => {
  return jwt.verify(token, config.jwt_secret) as IAuthUser;
};

export const jwtHelpers = { generateToken, verifyToken };
