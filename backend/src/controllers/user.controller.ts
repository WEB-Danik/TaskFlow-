import type {Context} from "hono";
import {updateProfileSchema} from "../schemas/user.schema.js";
import {changePasswordService, deleteAccountService, updateProfileService} from "../services/user.service.js";
import {changePasswordSchema} from "../schemas/password.schema.js";
import {deleteAccountSchema} from "../schemas/delete-accaunt.schema.js";

export const changeUserController = async (c: Context) => {
  const userId = c.get('userId');
  const body = await c.req.json()
  const validatedData = updateProfileSchema.parse(body);

  const updatedUser = await updateProfileService(userId, validatedData);

  return c.json({
    success: true,
    message: "Profile updated successfully",
    data: updatedUser,
  }, 200);
};
export const changePasswordController = async (c: Context) => {
  const userId = c.get('userId');
  const body = await c.req.json();
  const validatedData = changePasswordSchema.parse(body);

  await changePasswordService(userId, validatedData);

  return c.json({
    success: true,
    message: "Password changed successfully",
  }, 200);
}

export const deleteAccountController = async (c: Context) => {
  const userId = c.get("userId");

  const body = await c.req.json();
  const data = deleteAccountSchema.parse(body);

  await deleteAccountService(userId, data);

  return c.body(null, 204);
};