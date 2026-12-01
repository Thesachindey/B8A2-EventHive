import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

const hashPassword = async (plainPassword: string): Promise<string> => {
  return await bcrypt.hash(plainPassword, SALT_ROUNDS);
};

const compareHash = async (
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

export const passwordHelpers = {
  hashPassword,
  compareHash,
};
