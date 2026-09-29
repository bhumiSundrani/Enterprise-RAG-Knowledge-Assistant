import { RegisterInput } from "../validators/register.schema";
import Company from "../schemas/company.schema";
import { ApiError } from "../utils/ApiError";
import { hashPassword, verifyPassword } from "./hashPassword.service";
import UserModel from "../schemas/user.schema";
import { User } from "../types/user.type";
import { LoginInput } from "../validators/login.schema";

export const registerUser = async(
    data: RegisterInput
) => {
    const {companyName, email, name, password} = data;
    const existingCompany = await Company.findOne({ name: companyName });
    if (existingCompany) {
        throw new ApiError(409, "Company already exists");
    }
    const hashedPassword = await hashPassword(password);
    const company = await Company.create({ name: companyName });
    const user = await UserModel.create({
        companyId: company._id,
        name,
        email,
        password: hashedPassword,
        role: "ADMIN",
    })
    
    return {
        id: user._id.toString(),
        companyId: user.companyId.toString(),
        companyName: companyName,
        name: user.name,
        role: user.role,
        tokenVersion: user.tokenVersion,
        email: user.email
    };
}

export const loginUser = async(
    data: LoginInput
)=> {
    const {email, password} = data;
    const user = await UserModel.findOne({ email }).select("+password");
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }
    const isPasswordValid = await verifyPassword(user.password, password);
    if (!isPasswordValid) {
        console.log("Password not valid");
        throw new ApiError(401, "Invalid email or password");
    }
    const company = await Company.findById(user.companyId);
    return {
        id: user._id.toString(),
        companyId: user.companyId.toString(),
        companyName: company?.name!,
        name: user.name,
        role: user.role,
        tokenVersion: user.tokenVersion,
        email: user.email
    };
}