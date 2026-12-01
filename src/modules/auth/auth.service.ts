import { AppError } from "../../utils/AppError";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelpers";
import { ILoginPayload, ISignupPayload } from "./auth.interface";
import { authRepository } from "./auth.repository";

const signup = async (payload: ISignupPayload) => {
  const existingUser = await authRepository.findUserByEmail(payload.email);
  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await passwordHelpers.hashPassword(payload.password);
  const role = payload.role ?? "attendee";

  const newUser = await authRepository.createUser({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role,
  });

  return newUser;
};

const login = async (payload: ILoginPayload) => {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await passwordHelpers.compareHash(
    payload.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwtHelpers.generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
